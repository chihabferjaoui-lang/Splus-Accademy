import express from 'express';
import crypto from 'crypto';
import { promises as dns } from 'dns';
import fs, { promises as fsp } from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use(express.json({ limit: '512kb' }));
app.use((_req, res, next) => {
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), display-capture=(self)');
  next();
});

// Prevent serving server/config/backend migration/private data files over HTTP
const BLOCKED_PREFIXES = [
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/supabase',
  '/docs',
  '/data',
  '/.env',
  '/.env.example',
  '/AGENTS.md',
  '/LAUNCH-CHECKLIST.md',
];

app.use((req, res, next) => {
  const reqPath = req.path.toLowerCase();
  if (
    BLOCKED_PREFIXES.some(
      (prefix) => reqPath === prefix.toLowerCase() || reqPath.startsWith(`${prefix.toLowerCase()}/`),
    )
  ) {
    return res.status(404).send('Not found');
  }
  next();
});

// ============================================================
// Live Classroom Authoritative State Store (Built-In Video Service)
// ============================================================
const MAX_ROOM_PARTICIPANTS = 100;
const LARGE_ROOM_THRESHOLD = 10;
const LARGE_ROOM_EXIT_THRESHOLD = 6;
const MAX_WS_BUFFERED_BYTES = 1536 * 1024;
const liveRooms = new Map();

function normalizeRoomCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 24);
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `SPLUS-${suffix}`;
}

function getOrCreateRoom(rawCode, seed = {}) {
  const code = normalizeRoomCode(rawCode) || generateRoomCode();
  let room = liveRooms.get(code);
  if (!room) {
    room = {
      code,
      title: String(seed.title || `S+ Live Class · ${code}`).slice(0, 120),
      program: String(seed.program || 'Live English Class').slice(0, 80),
      hostName: String(seed.hostName || 'S+ Teacher').slice(0, 60),
      hostEmail: String(seed.hostEmail || '').trim().toLowerCase().slice(0, 120),
      hostRole: seed.hostRole === 'teacher' ? 'teacher' : 'admin',
      createdAt: Date.now(),
      startedAt: null,
      locked: false,
      waitingRoomEnabled: Boolean(seed.waitingRoomEnabled),
      recording: false,
      relayMode: false,
      stageMode: seed.lesson ? 'lesson' : 'video', // 'video' | 'lesson'
      spotlightPeerId: null,
      sharedLesson: seed.lesson || null,
      activePoll: null,
      chat: [],
      peers: new Map(),            // peerId -> { info, ws, subscriptions: Set, videoNeeded: boolean }
      waiting: new Map(),          // peerId -> { info, ws }
      videoSubscribers: new Map(), // targetPeerId -> Set<subscriberPeerId>
    };
    liveRooms.set(code, room);
  } else {
    if (seed.title) room.title = String(seed.title).slice(0, 120);
    if (seed.program) room.program = String(seed.program).slice(0, 80);
    if (seed.hostName) room.hostName = String(seed.hostName).slice(0, 60);
    if (seed.lesson) {
      room.sharedLesson = seed.lesson;
      room.stageMode = 'lesson';
    }
    if (typeof seed.waitingRoomEnabled === 'boolean') {
      room.waitingRoomEnabled = seed.waitingRoomEnabled;
    }
  }
  return room;
}

function serializeRoomSummary(room) {
  return {
    code: room.code,
    title: room.title,
    program: room.program,
    hostName: room.hostName,
    createdAt: room.createdAt,
    startedAt: room.startedAt,
    locked: room.locked,
    waitingRoomEnabled: room.waitingRoomEnabled,
    recording: room.recording,
    stageMode: room.stageMode,
    participantCount: room.peers.size,
    maxParticipants: MAX_ROOM_PARTICIPANTS,
    isFull: room.peers.size >= MAX_ROOM_PARTICIPANTS,
    relayMode: Boolean(room.relayMode),
    waitingCount: room.waiting.size,
    hasLesson: Boolean(room.sharedLesson),
    lessonTitle: room.sharedLesson?.title || '',
    status: room.peers.size > 0 ? 'live' : 'scheduled',
  };
}

function serializeRoomFull(room) {
  return {
    ...serializeRoomSummary(room),
    spotlightPeerId: room.spotlightPeerId,
    sharedLesson: room.sharedLesson,
    activePoll: room.activePoll,
    chat: room.chat.slice(-100),
    peers: Array.from(room.peers.values()).map((entry) => entry.info),
    waiting: Array.from(room.waiting.values()).map((entry) => entry.info),
  };
}

function sendJson(ws, payload) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function sendBinarySafe(ws, data) {
  if (ws && ws.readyState === 1 && ws.bufferedAmount < MAX_WS_BUFFERED_BYTES) {
    ws.send(data, { binary: true });
  }
}

function broadcastRoom(room, payload, excludePeerId = null) {
  const encoded = JSON.stringify(payload);
  for (const [peerId, entry] of room.peers.entries()) {
    if (peerId !== excludePeerId && entry.ws.readyState === 1) {
      entry.ws.send(encoded);
    }
  }
}

function broadcastHosts(room, payload) {
  const encoded = JSON.stringify(payload);
  for (const entry of room.peers.values()) {
    if (entry.info.role === 'host' && entry.ws.readyState === 1) {
      entry.ws.send(encoded);
    }
  }
}

function notifyDemandChange(room, targetPeerId) {
  const targetEntry = room.peers.get(targetPeerId);
  if (!targetEntry) return;
  const subs = room.videoSubscribers.get(targetPeerId);
  const needed = Boolean(subs && subs.size > 0);
  if (targetEntry.videoNeeded !== needed) {
    targetEntry.videoNeeded = needed;
    sendJson(targetEntry.ws, { type: 'relay:demand', videoNeeded: needed });
  }
}

function updatePeerSubscriptions(room, subscriberPeerId, nextTargetIds) {
  const subscriberEntry = room.peers.get(subscriberPeerId);
  if (!subscriberEntry) return;
  const prevSubs = subscriberEntry.subscriptions || new Set();
  const nextSet = new Set();

  if (Array.isArray(nextTargetIds)) {
    for (const rawId of nextTargetIds) {
      const targetId = String(rawId || '');
      if (targetId && targetId !== subscriberPeerId && room.peers.has(targetId) && nextSet.size < 20) {
        nextSet.add(targetId);
      }
    }
  }

  for (const oldTargetId of prevSubs) {
    if (!nextSet.has(oldTargetId)) {
      const set = room.videoSubscribers.get(oldTargetId);
      if (set) {
        set.delete(subscriberPeerId);
        if (set.size === 0) room.videoSubscribers.delete(oldTargetId);
        notifyDemandChange(room, oldTargetId);
      }
    }
  }

  for (const newTargetId of nextSet) {
    if (!prevSubs.has(newTargetId)) {
      let set = room.videoSubscribers.get(newTargetId);
      if (!set) {
        set = new Set();
        room.videoSubscribers.set(newTargetId, set);
      }
      set.add(subscriberPeerId);
      notifyDemandChange(room, newTargetId);
    }
  }

  subscriberEntry.subscriptions = nextSet;
}

function removePeerSubscriptions(room, gonePeerId) {
  const goneEntry = room.peers.get(gonePeerId);
  const prevSubs = goneEntry?.subscriptions;
  if (prevSubs) {
    for (const targetId of prevSubs) {
      const set = room.videoSubscribers.get(targetId);
      if (set) {
        set.delete(gonePeerId);
        if (set.size === 0) room.videoSubscribers.delete(targetId);
        notifyDemandChange(room, targetId);
      }
    }
    prevSubs.clear();
  }
  room.videoSubscribers.delete(gonePeerId);
}

function recomputeRoomRelayMode(room) {
  const count = room.peers.size;
  if (!room.relayMode && count > LARGE_ROOM_THRESHOLD) {
    room.relayMode = true;
    return true;
  }
  if (room.relayMode && count <= LARGE_ROOM_EXIT_THRESHOLD) {
    room.relayMode = false;
    // Clear subscriptions when leaving relay mode
    room.videoSubscribers.clear();
    for (const entry of room.peers.values()) {
      if (entry.subscriptions) entry.subscriptions.clear();
      entry.videoNeeded = false;
    }
    return true;
  }
  return false;
}

function admitPeerToRoom(room, peerEntry) {
  room.waiting.delete(peerEntry.info.peerId);
  if (room.peers.size >= MAX_ROOM_PARTICIPANTS && !room.peers.has(peerEntry.info.peerId)) {
    sendJson(peerEntry.ws, {
      type: 'room:rejected',
      code: 'ROOM_FULL',
      reason: `Room is full (maximum ${MAX_ROOM_PARTICIPANTS} participants allowed).`,
    });
    broadcastHosts(room, {
      type: 'waiting:update',
      waiting: Array.from(room.waiting.values()).map((w) => w.info),
    });
    return false;
  }

  peerEntry.subscriptions = peerEntry.subscriptions || new Set();
  peerEntry.videoNeeded = false;
  room.peers.set(peerEntry.info.peerId, peerEntry);
  if (!room.startedAt) {
    room.startedAt = Date.now();
  }

  const modeChanged = recomputeRoomRelayMode(room);
  if (modeChanged) {
    broadcastRoom(
      room,
      {
        type: 'room:mode',
        relayMode: room.relayMode,
        participantCount: room.peers.size,
        maxParticipants: MAX_ROOM_PARTICIPANTS,
      },
      peerEntry.info.peerId,
    );
  }

  sendJson(peerEntry.ws, {
    type: 'room:init',
    selfPeerId: peerEntry.info.peerId,
    room: serializeRoomFull(room),
  });

  broadcastRoom(
    room,
    {
      type: 'peer:joined',
      peer: peerEntry.info,
    },
    peerEntry.info.peerId,
  );

  broadcastHosts(room, {
    type: 'waiting:update',
    waiting: Array.from(room.waiting.values()).map((w) => w.info),
  });
  return true;
}

// REST Endpoints for scheduling/listing/closing rooms
app.get('/api/live-rooms', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth = await resolveStaffRequestAuth(req).catch(() => null);
  const isStaff = Boolean(auth && (auth.role === 'admin' || auth.role === 'teacher'));
  let list = Array.from(liveRooms.values());
  if (auth?.role === 'teacher') {
    const tEmail = String(auth.user?.email || '').trim().toLowerCase();
    list = list.filter((r) => !r.hostEmail || r.hostEmail === tEmail);
  }
  const rooms = list
    .sort((a, b) => (b.peers.size - a.peers.size) || (b.createdAt - a.createdAt))
    .map((r) => {
      const summary = serializeRoomSummary(r);
      if (isStaff) {
        return {
          ...summary,
          hostEmail: r.hostEmail || '',
        };
      }
      const { code: _hiddenCode, ...publicSummary } = summary;
      return publicSummary;
    });
  res.json({ rooms });
});

app.get('/api/live-rooms/:code', (req, res) => {
  const code = normalizeRoomCode(req.params.code);
  const room = liveRooms.get(code);
  if (!room) {
    return res.json({ exists: false, room: null });
  }
  res.json({ exists: true, room: serializeRoomSummary(room) });
});

app.post('/api/live-rooms', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) {
    return res.status(401).json({ error: 'Staff sign-in required to create or generate a room code.' });
  }
  if (auth.role !== 'admin' && auth.role !== 'teacher') {
    return res.status(403).json({ error: 'Only the owner and teacher accounts can create room codes.' });
  }
  const body = req.body || {};
  const code = normalizeRoomCode(body.code) || generateRoomCode();
  const room = getOrCreateRoom(code, {
    title: body.title,
    program: body.program,
    hostName: body.hostName || auth.user?.fullName || 'S+ Teacher',
    hostEmail: auth.user?.email || '',
    hostRole: auth.role,
    lesson: body.lesson || null,
    waitingRoomEnabled: Boolean(body.waitingRoomEnabled),
  });
  res.status(201).json({
    room: { ...serializeRoomSummary(room), hostEmail: room.hostEmail || '' },
    joinUrl: `/live-classroom.html?room=${encodeURIComponent(room.code)}`,
  });
});

app.delete('/api/live-rooms/:code', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) {
    return res.status(401).json({ error: 'Staff sign-in required.' });
  }
  if (auth.role !== 'admin' && auth.role !== 'teacher') {
    return res.status(403).json({ error: 'Only the owner and teacher accounts can end a classroom.' });
  }
  const code = normalizeRoomCode(req.params.code);
  const room = liveRooms.get(code);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  if (auth.role === 'teacher' && room.hostEmail && room.hostEmail !== String(auth.user?.email || '').toLowerCase()) {
    return res.status(403).json({ error: 'You can only end your own classroom sessions.' });
  }
  broadcastRoom(room, { type: 'room:ended', reason: 'Ended by academy staff.' });
  for (const w of room.waiting.values()) {
    sendJson(w.ws, { type: 'room:ended', reason: 'Ended by academy staff.' });
  }
  liveRooms.delete(code);
  res.json({ ok: true });
});

// ============================================================
// Teacher Application Hardware & Network Readiness Endpoints
// ============================================================
const TECH_CHECK_DOWNLOAD_SIZE = 4 * 1024 * 1024; // 4 MB
const TECH_CHECK_DOWNLOAD_BUF = crypto.randomBytes(TECH_CHECK_DOWNLOAD_SIZE);

app.get('/api/tech-check/ping', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, no-transform');
  res.setHeader('Pragma', 'no-cache');
  res.status(204).end();
});

app.get('/api/tech-check/download', (req, res) => {
  const requested = Number(req.query.bytes) || TECH_CHECK_DOWNLOAD_SIZE;
  const size = Math.max(65536, Math.min(TECH_CHECK_DOWNLOAD_SIZE, Math.floor(requested)));
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, no-transform');
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Length', String(size));
  res.send(size === TECH_CHECK_DOWNLOAD_SIZE ? TECH_CHECK_DOWNLOAD_BUF : TECH_CHECK_DOWNLOAD_BUF.subarray(0, size));
});

app.post(
  '/api/tech-check/upload',
  express.raw({ type: 'application/octet-stream', limit: '8mb' }),
  (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, no-transform');
    const receivedBytes = Buffer.isBuffer(req.body) ? req.body.length : 0;
    res.json({ ok: true, receivedBytes });
  },
);

// ============================================================
// Real-Email Registration Validation (Format, Disposable & MX)
// ============================================================
const BLOCKED_EMAIL_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'test.org',
  'test.net',
  'fake.com',
  'fakeinbox.com',
  'invalid.com',
  'localhost',
  'mailinator.com',
  'guerrillamail.com',
  'guerrillamail.org',
  'guerrillamail.net',
  'sharklasers.com',
  'tempmail.com',
  'temp-mail.org',
  'temp-mail.io',
  '10minutemail.com',
  '10minutemail.net',
  'yopmail.com',
  'yopmail.fr',
  'trashmail.com',
  'throwawaymail.com',
  'getnada.com',
  'dispostable.com',
  'maildrop.cc',
  'mintemail.com',
  'mytemp.email',
  'mohmal.com',
  'emailondeck.com',
  'burnermail.io',
]);

async function checkEmailDomainHasMx(domain) {
  const timeoutMs = 4500;
  const mxPromise = dns.resolveMx(domain);
  const timeoutPromise = new Promise((resolve) => {
    setTimeout(() => resolve({ timedOut: true }), timeoutMs);
  });
  try {
    const result = await Promise.race([mxPromise, timeoutPromise]);
    if (result && result.timedOut) {
      return { verified: true, reason: 'timeout' };
    }
    return { verified: Array.isArray(result) && result.length > 0, reason: 'mx' };
  } catch (err) {
    if (err && (err.code === 'ENOTFOUND' || err.code === 'ENODATA' || err.code === 'ENOTIMP')) {
      return { verified: false, reason: err.code };
    }
    return { verified: true, reason: 'lookup_skipped' };
  }
}

const EMAIL_VALIDATION_WINDOW_MS = 60 * 1000;
const EMAIL_VALIDATION_MAX_REQUESTS = 20;
const emailValidationRateMap = new Map();

function isEmailValidationRateLimited(ip) {
  const now = Date.now();
  const key = String(ip || 'unknown');
  const entry = emailValidationRateMap.get(key);
  if (!entry || now - entry.windowStart > EMAIL_VALIDATION_WINDOW_MS) {
    emailValidationRateMap.set(key, { windowStart: now, count: 1 });
    if (emailValidationRateMap.size > 1000) {
      for (const [k, v] of emailValidationRateMap.entries()) {
        if (now - v.windowStart > EMAIL_VALIDATION_WINDOW_MS) emailValidationRateMap.delete(k);
      }
    }
    return false;
  }
  entry.count += 1;
  return entry.count > EMAIL_VALIDATION_MAX_REQUESTS;
}

app.post('/api/auth/validate-email', async (req, res) => {
  if (isEmailValidationRateLimited(req.ip)) {
    return res.status(429).json({
      valid: false,
      error: 'Too many email verification checks. Please wait a minute and try again.',
    });
  }
  const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!rawEmail || rawEmail.length > 254) {
    return res.status(400).json({ valid: false, error: 'Please enter a valid email address.' });
  }
  const emailRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
  if (!emailRegex.test(rawEmail)) {
    return res.status(400).json({ valid: false, error: 'Please enter a valid email address.' });
  }

  const domain = rawEmail.split('@')[1] || '';
  const tld = domain.split('.').pop() || '';
  if (
    !domain ||
    BLOCKED_EMAIL_DOMAINS.has(domain) ||
    tld === 'local' ||
    tld === 'internal' ||
    tld === 'invalid' ||
    tld === 'test' ||
    tld === 'localhost' ||
    tld.length < 2
  ) {
    return res.status(400).json({
      valid: false,
      error: 'Temporary, test, or disposable email addresses are not allowed. Please use your real personal email.',
    });
  }

  const mxCheck = await checkEmailDomainHasMx(domain);
  if (!mxCheck.verified) {
    return res.status(400).json({
      valid: false,
      error: 'No active mail server was found for this email domain. Please enter a real email address.',
    });
  }

  return res.json({ valid: true, email: rawEmail });
});

// ============================================================
// Backend Staff & Teacher Accounts + Scoped Schedule Endpoints
// ============================================================
const DATA_DIR = path.resolve(__dirname, 'data');
const STAFF_ACCOUNTS_FILE = resolveDataFile('staff-accounts.json');
const SCHEDULE_STATE_FILE = resolveDataFile('schedule-state.json');
const STAFF_SESSION_COOKIE = 'splus_staff_session';
const STAFF_SESSION_TTL_SEC = 12 * 60 * 60;
const STAFF_SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DEFAULT_SCHEDULE_BUCKETS = {
  mon: [
    { id: 'sess-1', time: '09:00', student: 'Sara B.', program: 'Business English', teacher: 'Chihab', status: 'Confirmed' },
    { id: 'sess-2', time: '14:00', student: 'Omar K.', program: 'Exam Preparation', teacher: 'Chihab', status: 'Confirmed' },
  ],
  tue: [
    { id: 'sess-3', time: '09:00', student: 'Sara B.', program: 'Business English', teacher: 'Chihab', status: 'Confirmed' },
    { id: 'sess-4', time: '11:30', student: 'Exam Prep group', program: 'Exam Preparation', teacher: 'Chihab', status: 'Confirmed' },
    { id: 'sess-5', time: '14:00', student: 'Omar K.', program: 'Private Tutoring', teacher: 'Chihab', status: 'Pending' },
    { id: 'sess-6', time: '17:00', student: 'Lina M.', program: 'Day-to-Day English', teacher: 'Chihab', status: 'Confirmed' },
  ],
  wed: [
    { id: 'sess-7', time: '09:00', student: 'Sara B.', program: 'Business English', teacher: 'Chihab', status: 'Confirmed' },
    { id: 'sess-8', time: '15:00', student: 'Youssef A.', program: 'Private Tutoring', teacher: 'Chihab', status: 'Confirmed' },
  ],
  thu: [
    { id: 'sess-9', time: '11:30', student: 'Exam Prep group', program: 'Exam Preparation', teacher: 'Chihab', status: 'Confirmed' },
    { id: 'sess-10', time: '17:00', student: 'Lina M.', program: 'Day-to-Day English', teacher: 'Chihab', status: 'Confirmed' },
  ],
  fri: [
    { id: 'sess-11', time: '10:00', student: 'Hana R.', program: 'Business English', teacher: 'Chihab', status: 'Confirmed' },
    { id: 'sess-12', time: '16:00', student: 'Adam A.', program: 'Exam Preparation', teacher: 'Chihab', status: 'Confirmed' },
  ],
};

function resolveDataFile(filename) {
  const safeName = path.basename(String(filename || ''));
  const resolved = path.resolve(DATA_DIR, safeName);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid data file path');
  }
  return resolved;
}

function readPublicSupabaseConfig() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'js', 'supabase-config.js'), 'utf8');
    const urlMatch = raw.match(/url:\s*"([^"]+)"/);
    const keyMatch = raw.match(/publishableKey:\s*"([^"]+)"/);
    return {
      url: (process.env.SUPABASE_URL || urlMatch?.[1] || '').replace(/\/$/, ''),
      publishableKey: process.env.SUPABASE_ANON_KEY || keyMatch?.[1] || '',
    };
  } catch {
    return {
      url: (process.env.SUPABASE_URL || '').replace(/\/$/, ''),
      publishableKey: process.env.SUPABASE_ANON_KEY || '',
    };
  }
}

async function readJsonFile(filePath, fallback) {
  try {
    const raw = await fsp.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

async function writeJsonFileAtomic(filePath, data) {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  await fsp.writeFile(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  await fsp.rename(tmpPath, filePath);
}

async function loadStaffStore() {
  const store = await readJsonFile(STAFF_ACCOUNTS_FILE, { admin: null, teachers: [] });
  return {
    admin: store.admin && typeof store.admin === 'object' ? store.admin : null,
    teachers: Array.isArray(store.teachers) ? store.teachers : [],
  };
}

async function saveStaffStore(store) {
  await writeJsonFileAtomic(STAFF_ACCOUNTS_FILE, {
    admin: store.admin || null,
    teachers: Array.isArray(store.teachers) ? store.teachers : [],
  });
}

function sanitizeSessionRecord(raw, fallbackDate = '') {
  if (!raw || typeof raw !== 'object') return null;
  const teacher = String(raw.teacher || 'Chihab').trim().slice(0, 120) || 'Chihab';
  const teacherEmail = String(raw.teacherEmail || '').trim().toLowerCase().slice(0, 254);
  return {
    id: String(raw.id || `sess-${crypto.randomUUID()}`).slice(0, 80),
    time: String(raw.time || '09:00').trim().slice(0, 32),
    student: String(raw.student || 'Student').trim().slice(0, 120),
    program: String(raw.program || 'English Class').trim().slice(0, 120),
    teacher,
    teacherEmail,
    status: String(raw.status || 'Confirmed').trim().slice(0, 32),
    date: String(raw.date || fallbackDate || '').trim().slice(0, 20),
    reference: raw.reference ? String(raw.reference).trim().slice(0, 60) : '',
  };
}

function sanitizeKronosWeek(rawWeek) {
  const out = {};
  if (!rawWeek || typeof rawWeek !== 'object' || Array.isArray(rawWeek)) return out;
  for (const [bucket, list] of Object.entries(rawWeek)) {
    const cleanBucket = String(bucket || '').trim().slice(0, 20);
    if (!/^(mon|tue|wed|thu|fri|sat|sun|\d{4}-\d{2}-\d{2})$/.test(cleanBucket)) continue;
    if (!Array.isArray(list)) continue;
    out[cleanBucket] = list
      .slice(0, 200)
      .map((item) => sanitizeSessionRecord(item, /^\d{4}-\d{2}-\d{2}$/.test(cleanBucket) ? cleanBucket : ''))
      .filter(Boolean);
  }
  return out;
}

async function loadScheduleStore() {
  const saved = await readJsonFile(SCHEDULE_STATE_FILE, null);
  if (saved && saved.kronos_week && typeof saved.kronos_week === 'object') {
    return { kronos_week: sanitizeKronosWeek(saved.kronos_week), updatedAt: saved.updatedAt || null };
  }
  return { kronos_week: JSON.parse(JSON.stringify(DEFAULT_SCHEDULE_BUCKETS)), updatedAt: null };
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.includes(':')) return false;
  const [salt, hexHash] = storedHash.split(':');
  if (!salt || !hexHash) return false;
  try {
    const expected = Buffer.from(hexHash, 'hex');
    const actual = crypto.scryptSync(String(password), salt, 64);
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function timingSafeTextEqual(a, b) {
  const left = Buffer.from(String(a || ''), 'utf8');
  const right = Buffer.from(String(b || ''), 'utf8');
  if (left.length !== right.length || left.length === 0) return false;
  return crypto.timingSafeEqual(left, right);
}

function signStaffToken(payload) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', STAFF_SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyStaffToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', STAFF_SESSION_SECRET).update(body).digest('base64url');
  if (!timingSafeTextEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.type === 'student') return null;
    if (typeof parsed.exp !== 'number' || Date.now() > parsed.exp) return null;
    if (parsed.role !== 'admin' && parsed.role !== 'teacher') return null;
    return parsed;
  } catch {
    return null;
  }
}

const STUDENT_ACCOUNTS_FILE = resolveDataFile('student-accounts.json');
const STUDENT_SESSION_COOKIE = 'splus_student_session';
const STUDENT_SESSION_TTL_SEC = 7 * 24 * 60 * 60;

async function loadStudentStore() {
  const store = await readJsonFile(STUDENT_ACCOUNTS_FILE, { students: [] });
  return {
    students: Array.isArray(store.students) ? store.students : [],
  };
}

async function saveStudentStore(store) {
  await writeJsonFileAtomic(STUDENT_ACCOUNTS_FILE, {
    students: Array.isArray(store.students) ? store.students : [],
  });
}

function verifyStudentToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', STAFF_SESSION_SECRET).update(body).digest('base64url');
  if (!timingSafeTextEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.type !== 'student' || parsed.role !== 'student') return null;
    if (typeof parsed.exp !== 'number' || Date.now() > parsed.exp) return null;
    if (!parsed.sub || !parsed.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

function setStaffSessionCookie(res, user) {
  const now = Date.now();
  const token = signStaffToken({
    sub: user.id,
    role: user.role,
    email: user.email,
    fullName: user.fullName,
    specialization: user.specialization || '',
    iat: now,
    exp: now + STAFF_SESSION_TTL_SEC * 1000,
  });
  res.setHeader(
    'Set-Cookie',
    `${STAFF_SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${STAFF_SESSION_TTL_SEC}`,
  );
  return token;
}

function clearStaffSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${STAFF_SESSION_COOKIE}=; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=0`,
  );
}

function setStudentSessionCookie(res, student) {
  const now = Date.now();
  const token = signStaffToken({
    type: 'student',
    role: 'student',
    sub: student.id,
    email: student.email,
    fullName: student.fullName,
    iat: now,
    exp: now + STUDENT_SESSION_TTL_SEC * 1000,
  });
  res.setHeader(
    'Set-Cookie',
    `${STUDENT_SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${STUDENT_SESSION_TTL_SEC}`,
  );
  return token;
}

function clearStudentSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${STUDENT_SESSION_COOKIE}=; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=0`,
  );
}

function isValidCsrfRequest(req) {
  const reqHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.trim()) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (reqHost && originHost === reqHost) return true;
      return false;
    } catch {
      return false;
    }
  }
  if (req.headers['x-requested-with']) {
    return true;
  }
  return false;
}

async function verifySupabaseBearerRole(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const jwt = auth.slice('Bearer '.length).trim();
  if (!jwt) return null;

  const { url, publishableKey } = readPublicSupabaseConfig();
  if (!url || !publishableKey) return null;

  try {
    const userRes = await fetch(`${url}/auth/v1/user`, {
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${jwt}`,
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!userRes.ok) return null;
    const user = await userRes.json();
    if (!user || !user.id) return null;

    const rolesRes = await fetch(
      `${url}/rest/v1/user_roles?user_id=eq.${encodeURIComponent(user.id)}&select=role`,
      {
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${jwt}`,
        },
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!rolesRes.ok) return null;
    const roles = await rolesRes.json();
    if (!Array.isArray(roles)) return null;

    const roleSet = new Set(roles.map((r) => r.role));
    const role = roleSet.has('admin') ? 'admin' : roleSet.has('teacher') ? 'teacher' : null;
    if (!role) return null;

    return {
      authType: 'supabase',
      role,
      user: {
        id: user.id,
        email: String(user.email || '').toLowerCase(),
        fullName: String(user.user_metadata?.full_name || user.email || (role === 'admin' ? 'Administrator' : 'Teacher')),
        specialization: String(user.user_metadata?.specialization || ''),
      },
    };
  } catch {
    return null;
  }
}

async function resolveStaffRequestAuth(req) {
  const bearerSession = await verifySupabaseBearerRole(req);
  if (bearerSession) return bearerSession;

  const cookies = parseCookies(req);
  const rawCookie = cookies[STAFF_SESSION_COOKIE];
  if (!rawCookie) return null;
  const claims = verifyStaffToken(rawCookie);
  if (!claims) return null;

  if (claims.role === 'teacher') {
    const store = await loadStaffStore();
    const teacher = store.teachers.find(
      (t) => t.id === claims.sub && t.email.toLowerCase() === String(claims.email || '').toLowerCase() && t.status !== 'Revoked',
    );
    if (!teacher) return null;
    return {
      authType: 'cookie',
      role: 'teacher',
      user: {
        id: teacher.id,
        email: teacher.email,
        fullName: teacher.fullName,
        specialization: teacher.specialization || '',
      },
    };
  }

  return {
    authType: 'cookie',
    role: 'admin',
    user: {
      id: claims.sub,
      email: claims.email,
      fullName: claims.fullName,
      specialization: '',
    },
  };
}

async function validateRealStaffEmail(rawEmail) {
  const normalized = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
  const emailRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
  if (!normalized || normalized.length > 254 || !emailRegex.test(normalized)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  const domain = normalized.split('@')[1] || '';
  const tld = domain.split('.').pop() || '';
  if (
    !domain ||
    BLOCKED_EMAIL_DOMAINS.has(domain) ||
    tld === 'local' ||
    tld === 'internal' ||
    tld === 'invalid' ||
    tld === 'test' ||
    tld === 'localhost' ||
    tld.length < 2
  ) {
    return { ok: false, error: 'Temporary, test, or disposable email addresses are not allowed.' };
  }
  const mxCheck = await checkEmailDomainHasMx(domain);
  if (!mxCheck.verified) {
    return { ok: false, error: 'No active mail server was found for this email domain.' };
  }
  return { ok: true, email: normalized };
}

const STAFF_LOGIN_WINDOW_MS = 10 * 60 * 1000;
const STAFF_LOGIN_MAX_ATTEMPTS = 25;
const staffLoginRateMap = new Map();

function isStaffLoginRateLimited(ip) {
  const now = Date.now();
  const key = String(ip || 'unknown');
  const entry = staffLoginRateMap.get(key);
  if (!entry || now - entry.windowStart > STAFF_LOGIN_WINDOW_MS) {
    staffLoginRateMap.set(key, { windowStart: now, count: 1 });
    if (staffLoginRateMap.size > 1000) {
      for (const [k, v] of staffLoginRateMap.entries()) {
        if (now - v.windowStart > STAFF_LOGIN_WINDOW_MS) staffLoginRateMap.delete(k);
      }
    }
    return false;
  }
  entry.count += 1;
  return entry.count > STAFF_LOGIN_MAX_ATTEMPTS;
}

function sessionMatchesTeacher(session, teacherUser) {
  if (!session || !teacherUser) return false;
  const tEmail = String(teacherUser.email || '').trim().toLowerCase();
  const tName = String(teacherUser.fullName || '').trim().toLowerCase();
  const sEmail = String(session.teacherEmail || '').trim().toLowerCase();
  const sName = String(session.teacher || '').trim().toLowerCase();
  if (sEmail) {
    return tEmail !== '' && sEmail === tEmail;
  }
  return tName !== '' && sName === tName;
}

function filterKronosForTeacher(kronosWeek, teacherUser) {
  const filtered = {};
  for (const [bucket, list] of Object.entries(kronosWeek || {})) {
    if (!Array.isArray(list)) continue;
    const matched = list.filter((sess) => sessionMatchesTeacher(sess, teacherUser));
    if (matched.length > 0) {
      filtered[bucket] = matched;
    }
  }
  return filtered;
}

app.get('/api/auth/staff-bootstrap', async (_req, res) => {
  const store = await loadStaffStore();
  const hasEnvPasscode = Boolean((process.env.ADMIN_PASSCODE || '').trim());
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    claimRequired: !hasEnvPasscode && !store.admin,
    hasEnvAdmin: hasEnvPasscode,
  });
});

app.post('/api/auth/admin-claim', async (req, res) => {
  if (isStaffLoginRateLimited(req.ip)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
  }
  if (!isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }
  const hasEnvPasscode = Boolean((process.env.ADMIN_PASSCODE || '').trim());
  const store = await loadStaffStore();
  if (hasEnvPasscode || store.admin) {
    return res.status(409).json({ error: 'An administrator account has already been configured.' });
  }

  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 120) : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Enter your full name (at least 2 characters).' });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
  }

  const emailCheck = await validateRealStaffEmail(req.body?.email);
  if (!emailCheck.ok) {
    return res.status(400).json({ error: emailCheck.error });
  }

  const adminUser = {
    id: `adm-${crypto.randomUUID()}`,
    role: 'admin',
    email: emailCheck.email,
    fullName,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  store.admin = adminUser;
  await saveStaffStore(store);

  setStaffSessionCookie(res, adminUser);
  return res.status(201).json({
    ok: true,
    role: 'admin',
    user: { id: adminUser.id, email: adminUser.email, fullName: adminUser.fullName },
  });
});

async function handleStaffLogin(req, res, { teacherOnly = false } = {}) {
  if (isStaffLoginRateLimited(req.ip)) {
    return res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes and try again.' });
  }
  if (!isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const store = await loadStaffStore();

  if (!teacherOnly) {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode && timingSafeTextEqual(password, envPasscode)) {
      const adminUser = {
        id: 'adm-env',
        role: 'admin',
        email,
        fullName: 'Academy Administrator',
      };
      setStaffSessionCookie(res, adminUser);
      return res.json({ ok: true, role: 'admin', user: adminUser });
    }
    if (store.admin && store.admin.email.toLowerCase() === email && verifyPassword(password, store.admin.passwordHash)) {
      const adminUser = {
        id: store.admin.id,
        role: 'admin',
        email: store.admin.email,
        fullName: store.admin.fullName,
      };
      setStaffSessionCookie(res, adminUser);
      return res.json({ ok: true, role: 'admin', user: adminUser });
    }
  }

  const teacher = store.teachers.find(
    (t) => t.email.toLowerCase() === email && t.status !== 'Revoked',
  );
  if (teacher && verifyPassword(password, teacher.passwordHash)) {
    const teacherUser = {
      id: teacher.id,
      role: 'teacher',
      email: teacher.email,
      fullName: teacher.fullName,
      specialization: teacher.specialization || '',
    };
    setStaffSessionCookie(res, teacherUser);
    return res.json({ ok: true, role: 'teacher', user: teacherUser });
  }

  return res.status(401).json({ error: 'Invalid email or password.' });
}

app.post('/api/auth/staff-login', (req, res) => handleStaffLogin(req, res, { teacherOnly: false }));
app.post('/api/auth/teacher-login', (req, res) => handleStaffLogin(req, res, { teacherOnly: true }));

app.get('/api/auth/session', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) {
    const store = await loadStaffStore();
    const hasEnvPasscode = Boolean((process.env.ADMIN_PASSCODE || '').trim());
    return res.json({
      authenticated: false,
      claimRequired: !hasEnvPasscode && !store.admin,
    });
  }
  return res.json({
    authenticated: true,
    role: auth.role,
    user: auth.user,
  });
});

app.post('/api/auth/logout', (req, res) => {
  if (!isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }
  clearStaffSessionCookie(res);
  res.json({ ok: true });
});

app.get('/api/admin/teachers', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Sign in required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Administrator access is required.' });

  const store = await loadStaffStore();
  const safeList = store.teachers.map((t) => ({
    id: t.id,
    email: t.email,
    fullName: t.fullName,
    specialization: t.specialization || '',
    status: t.status || 'Active',
    createdAt: t.createdAt,
  }));
  return res.json({ teachers: safeList });
});

app.post('/api/admin/teachers', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Administrator sign-in is required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Only administrators can create teacher accounts.' });
  if (auth.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 120) : '';
  const specialization = typeof req.body?.specialization === 'string' ? req.body.specialization.trim().slice(0, 120) : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Please enter the teacher’s full name (at least 2 characters).' });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Teacher password must be between 8 and 128 characters.' });
  }

  const emailCheck = await validateRealStaffEmail(req.body?.email);
  if (!emailCheck.ok) {
    return res.status(400).json({ error: emailCheck.error });
  }

  const store = await loadStaffStore();
  if (
    (store.admin && store.admin.email.toLowerCase() === emailCheck.email) ||
    store.teachers.some((t) => t.email.toLowerCase() === emailCheck.email)
  ) {
    return res.status(409).json({ error: 'A staff or teacher account with this email already exists.' });
  }

  const teacherRecord = {
    id: `tch-${crypto.randomUUID()}`,
    email: emailCheck.email,
    fullName,
    specialization,
    passwordHash: hashPassword(password),
    status: 'Active',
    createdAt: new Date().toISOString(),
    createdBy: auth.user.email,
  };
  store.teachers.unshift(teacherRecord);
  await saveStaffStore(store);

  return res.status(201).json({
    ok: true,
    teacher: {
      id: teacherRecord.id,
      email: teacherRecord.email,
      fullName: teacherRecord.fullName,
      specialization: teacherRecord.specialization,
      status: teacherRecord.status,
      createdAt: teacherRecord.createdAt,
    },
  });
});

app.delete('/api/admin/teachers/:id', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Administrator sign-in is required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Only administrators can remove teacher accounts.' });
  if (auth.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const targetId = String(req.params.id || '').trim();
  if (!targetId) return res.status(400).json({ error: 'Missing teacher ID.' });

  const store = await loadStaffStore();
  const nextTeachers = store.teachers.filter((t) => t.id !== targetId);
  if (nextTeachers.length === store.teachers.length) {
    return res.status(404).json({ error: 'Teacher account not found.' });
  }
  store.teachers = nextTeachers;
  await saveStaffStore(store);
  return res.json({ ok: true, deletedId: targetId });
});

app.put('/api/admin/schedule', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Administrator sign-in is required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Only administrators can update the master schedule.' });
  if (auth.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const cleaned = sanitizeKronosWeek(req.body?.kronos_week);
  await writeJsonFileAtomic(SCHEDULE_STATE_FILE, {
    kronos_week: cleaned,
    updatedAt: new Date().toISOString(),
  });
  return res.json({ ok: true });
});

app.get('/api/teacher/schedule', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Sign in required.' });
  if (auth.role !== 'teacher' && auth.role !== 'admin') {
    return res.status(403).json({ error: 'Teacher or administrator access is required.' });
  }

  const schedule = await loadScheduleStore();
  if (auth.role === 'teacher') {
    return res.json({
      role: 'teacher',
      teacher: {
        id: auth.user.id,
        email: auth.user.email,
        fullName: auth.user.fullName,
        specialization: auth.user.specialization || '',
      },
      kronos_week: filterKronosForTeacher(schedule.kronos_week, auth.user),
    });
  }

  return res.json({
    role: 'admin',
    kronos_week: schedule.kronos_week,
  });
});

// ============================================================
// Iris Customer Support Guides (Staff-Only, Payment Admin-Only)
// ============================================================
const IRIS_DOCS_DIR = path.resolve(__dirname, 'docs', 'iris');
const IRIS_GUIDE_DEFS = [
  { slug: 'overview', file: 'README.md', title: 'Guidelines & Index', category: 'guidelines', audience: 'staff' },
  { slug: 'access', file: 'access.md', title: 'Access', category: 'access', audience: 'staff' },
  { slug: 'payment', file: 'payment.md', title: 'Payment', category: 'payment', audience: 'admin_only' },
  { slug: 'scheduling', file: 'scheduling.md', title: 'Scheduling', category: 'scheduling', audience: 'staff' },
  { slug: 'lessons', file: 'lessons.md', title: 'Lessons', category: 'lessons', audience: 'staff' },
  { slug: 'technical', file: 'technical.md', title: 'Technical', category: 'technical', audience: 'staff' },
  { slug: 'faq', file: 'faq.md', title: 'Student FAQ (Draft)', category: 'faq', audience: 'admin_only' },
];

function resolveIrisDocFile(filename) {
  const safeName = path.basename(String(filename || ''));
  const resolved = path.resolve(IRIS_DOCS_DIR, safeName);
  if (!resolved.startsWith(IRIS_DOCS_DIR + path.sep)) {
    throw new Error('Invalid Iris document path');
  }
  return resolved;
}

async function readIrisGuideDoc(def, role) {
  if ((def.audience === 'admin_only' || def.category === 'payment') && role !== 'admin') {
    return null;
  }
  let contentMd = '';
  let ready = false;
  try {
    const filePath = resolveIrisDocFile(def.file);
    contentMd = await fsp.readFile(filePath, 'utf8');
    ready = contentMd.trim().length > 0;
  } catch {
    ready = false;
    contentMd = '';
  }

  if (role !== 'admin' && def.slug === 'overview' && contentMd) {
    // Strip payment guide sections and index rows from the overview for teachers
    contentMd = contentMd.replace(/####\s+payment\b[\s\S]*?(?=\n####\s+|\n---|$)/gi, '');
    contentMd = contentMd
      .split('\n')
      .filter((line) => !/\|\s*2\s*\|\s*\[Payment\]/i.test(line) && !/payment\.md/i.test(line))
      .join('\n');
  }

  return {
    slug: def.slug,
    title: def.title,
    category: def.category,
    audience: def.audience,
    ready,
    contentMd,
  };
}

app.get('/api/iris/guides', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Sign in required.' });
  if (auth.role !== 'admin' && auth.role !== 'teacher') {
    return res.status(403).json({ error: 'Staff access is required.' });
  }

  const guides = [];
  for (const def of IRIS_GUIDE_DEFS) {
    if (auth.role !== 'admin' && (def.audience === 'admin_only' || def.category === 'payment')) {
      continue;
    }
    const item = await readIrisGuideDoc(def, auth.role);
    if (item) guides.push(item);
  }
  return res.json({ role: auth.role, guides });
});

app.get('/api/iris/guides/:slug', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Sign in required.' });
  if (auth.role !== 'admin' && auth.role !== 'teacher') {
    return res.status(403).json({ error: 'Staff access is required.' });
  }

  const slug = String(req.params.slug || '').trim().toLowerCase();
  const def = IRIS_GUIDE_DEFS.find((g) => g.slug === slug);
  if (!def) return res.status(404).json({ error: 'Iris guide not found.' });
  if ((def.audience === 'admin_only' || def.category === 'payment') && auth.role !== 'admin') {
    return res.status(403).json({ error: 'This guide is restricted to academy administrators.' });
  }

  const guide = await readIrisGuideDoc(def, auth.role);
  return res.json({ role: auth.role, guide });
});

// ============================================================
// Student Portal Gamification & Live Schedule API
// ============================================================
const STUDENT_GAMIFICATION_FILE = resolveDataFile('student-gamification.json');

function serializePublicStudent(student) {
  return {
    id: String(student.id),
    email: String(student.email || '').trim().toLowerCase(),
    fullName: String(student.fullName || 'Student').trim().slice(0, 120) || 'Student',
    phone: String(student.phone || '').trim().slice(0, 40),
    preferredLocale: ['en', 'fr', 'ar'].includes(student.preferredLocale) ? student.preferredLocale : 'en',
  };
}

async function checkSupabaseUserIsStaff(url, publishableKey, jwt, userId) {
  try {
    const rolesRes = await fetch(
      `${url}/rest/v1/user_roles?user_id=eq.${encodeURIComponent(userId)}&select=role`,
      {
        headers: {
          apikey: publishableKey,
          Authorization: `Bearer ${jwt}`,
        },
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!rolesRes.ok) return null;
    const roles = await rolesRes.json();
    if (!Array.isArray(roles)) return null;
    const roleSet = new Set(roles.map((r) => r.role));
    if (roleSet.has('admin')) return 'admin';
    if (roleSet.has('teacher')) return 'teacher';
    return null;
  } catch {
    return null;
  }
}

async function verifySupabaseStudentBearer(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const jwt = auth.slice('Bearer '.length).trim();
  if (!jwt) return null;

  const { url, publishableKey } = readPublicSupabaseConfig();
  if (!url || !publishableKey) return null;

  try {
    const userRes = await fetch(`${url}/auth/v1/user`, {
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${jwt}`,
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!userRes.ok) return null;
    const user = await userRes.json();
    if (!user || !user.id) return null;

    const staffRole = await checkSupabaseUserIsStaff(url, publishableKey, jwt, user.id);
    if (staffRole === 'admin' || staffRole === 'teacher') return null;

    let profileName = '';
    let profilePhone = '';
    let profileLocale = 'en';
    try {
      const profRes = await fetch(
        `${url}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=full_name,phone,preferred_locale`,
        {
          headers: {
            apikey: publishableKey,
            Authorization: `Bearer ${jwt}`,
          },
          signal: AbortSignal.timeout(4000),
        },
      );
      if (profRes.ok) {
        const rows = await profRes.json();
        if (Array.isArray(rows) && rows[0]) {
          if (rows[0].full_name) profileName = String(rows[0].full_name).trim();
          if (rows[0].phone) profilePhone = String(rows[0].phone).trim();
          if (rows[0].preferred_locale) profileLocale = String(rows[0].preferred_locale).trim();
        }
      }
    } catch {
      profileName = '';
    }

    const email = String(user.email || '').trim().toLowerCase();
    const metaName = String(user.user_metadata?.full_name || '').trim();
    const fallbackName = email ? email.split('@')[0].replace(/[._-]+/g, ' ') : 'Student';
    const fullName = (profileName || metaName || fallbackName).slice(0, 120);

    const store = await loadStudentStore();
    const stored = store.students.find(
      (s) => s.id === String(user.id) || (email && String(s.email || '').toLowerCase() === email),
    );

    return {
      authType: 'supabase',
      id: stored?.id || String(user.id),
      supabaseId: String(user.id),
      email,
      fullName: stored?.fullName || fullName,
      phone: stored?.phone || profilePhone,
      preferredLocale: stored?.preferredLocale || (['en', 'fr', 'ar'].includes(profileLocale) ? profileLocale : 'en'),
    };
  } catch {
    return null;
  }
}

async function resolveStudentRequestAuth(req) {
  const bearerStudent = await verifySupabaseStudentBearer(req);
  if (bearerStudent) return bearerStudent;

  const cookies = parseCookies(req);
  const rawCookie = cookies[STUDENT_SESSION_COOKIE];
  if (!rawCookie) return null;
  const claims = verifyStudentToken(rawCookie);
  if (!claims) return null;

  const store = await loadStudentStore();
  const claimEmail = String(claims.email || '').trim().toLowerCase();
  const student = store.students.find(
    (s) => (s.id === claims.sub || (claimEmail && String(s.email || '').toLowerCase() === claimEmail)) && s.status !== 'Revoked',
  );
  if (!student) {
    return {
      authType: 'cookie',
      id: String(claims.sub),
      email: claimEmail,
      fullName: String(claims.fullName || 'Student').trim().slice(0, 120) || 'Student',
      phone: '',
      preferredLocale: 'en',
    };
  }
  return {
    authType: 'cookie',
    ...serializePublicStudent(student),
  };
}

app.post('/api/auth/student-signup', async (req, res) => {
  if (isStaffLoginRateLimited(req.ip)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' });
  }
  if (!isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 120) : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
  }

  const emailCheck = await validateRealStaffEmail(req.body?.email);
  if (!emailCheck.ok) {
    return res.status(400).json({ error: emailCheck.error });
  }

  const staffStore = await loadStaffStore();
  if (
    (staffStore.admin && staffStore.admin.email.toLowerCase() === emailCheck.email) ||
    staffStore.teachers.some((t) => t.email.toLowerCase() === emailCheck.email)
  ) {
    return res.status(409).json({ error: 'This email belongs to a staff or teacher account. Use Staff & Teacher Login instead.' });
  }

  const studentStore = await loadStudentStore();
  if (studentStore.students.some((s) => String(s.email || '').toLowerCase() === emailCheck.email)) {
    return res.status(409).json({ error: 'An account with this email address is already registered. Sign in instead.' });
  }

  const studentRecord = {
    id: typeof req.body?.supabaseUserId === 'string' && req.body.supabaseUserId.trim()
      ? String(req.body.supabaseUserId).trim().slice(0, 80)
      : `stu-${crypto.randomUUID()}`,
    email: emailCheck.email,
    fullName,
    phone: '',
    preferredLocale: 'en',
    passwordHash: hashPassword(password),
    status: 'Active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  studentStore.students.unshift(studentRecord);
  await saveStudentStore(studentStore);

  const publicStudent = serializePublicStudent(studentRecord);
  setStudentSessionCookie(res, publicStudent);
  return res.status(201).json({ ok: true, role: 'student', user: publicStudent });
});

app.post('/api/auth/student-login', async (req, res) => {
  if (isStaffLoginRateLimited(req.ip)) {
    return res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes and try again.' });
  }
  if (!isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const staffStore = await loadStaffStore();
  if (
    (staffStore.admin && staffStore.admin.email.toLowerCase() === email) ||
    staffStore.teachers.some((t) => t.email.toLowerCase() === email)
  ) {
    return res.status(403).json({
      error: 'This email belongs to a staff or teacher account. Please sign in on Staff & Teacher Login.',
      isStaff: true,
    });
  }

  const studentStore = await loadStudentStore();
  const existing = studentStore.students.find(
    (s) => String(s.email || '').toLowerCase() === email && s.status !== 'Revoked',
  );
  if (existing) {
    if (!existing.passwordHash || !verifyPassword(password, existing.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password. Check your password or ask your academy administrator to reset it.' });
    }
    const publicStudent = serializePublicStudent(existing);
    setStudentSessionCookie(res, publicStudent);
    return res.json({ ok: true, role: 'student', user: publicStudent });
  }

  const { url, publishableKey } = readPublicSupabaseConfig();
  if (url && publishableKey) {
    try {
      const tokenRes = await fetch(`${url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          apikey: publishableKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
        signal: AbortSignal.timeout(7000),
      });
      const tokenPayload = await tokenRes.json().catch(() => ({}));
      if (tokenRes.ok && tokenPayload?.access_token && tokenPayload?.user?.id) {
        const staffRole = await checkSupabaseUserIsStaff(
          url,
          publishableKey,
          tokenPayload.access_token,
          tokenPayload.user.id,
        );
        if (staffRole === 'admin' || staffRole === 'teacher') {
          return res.status(403).json({
            error: 'Please use Staff & Teacher Login for staff accounts.',
            isStaff: true,
          });
        }
        const metaName = String(tokenPayload.user.user_metadata?.full_name || '').trim();
        const fallbackName = email.split('@')[0].replace(/[._-]+/g, ' ') || 'Student';
        const mirrored = {
          id: String(tokenPayload.user.id),
          email,
          fullName: (metaName || fallbackName).slice(0, 120),
          phone: '',
          preferredLocale: 'en',
          passwordHash: hashPassword(password),
          status: 'Active',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        studentStore.students.unshift(mirrored);
        await saveStudentStore(studentStore);
        const publicStudent = serializePublicStudent(mirrored);
        setStudentSessionCookie(res, publicStudent);
        return res.json({ ok: true, role: 'student', user: publicStudent });
      }
    } catch {
      // Fall through to standard 401 below
    }
  }

  return res.status(401).json({
    error: 'Invalid email or password. If you have not created a student account yet, click "Create a student account" below.',
  });
});

app.get('/api/admin/students', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Administrator sign-in is required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Only administrators can manage student login accounts.' });

  const studentStore = await loadStudentStore();
  const safeList = studentStore.students.map((s) => ({
    ...serializePublicStudent(s),
    status: s.status || 'Active',
    createdAt: s.createdAt || null,
    updatedAt: s.updatedAt || null,
  }));
  return res.json({ students: safeList });
});

app.post('/api/admin/students', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Administrator sign-in is required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Only administrators can create student login accounts.' });
  if (auth.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 120) : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 40) : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Please enter the student’s full name (at least 2 characters).' });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Student password must be between 8 and 128 characters.' });
  }

  const emailCheck = await validateRealStaffEmail(req.body?.email);
  if (!emailCheck.ok) {
    return res.status(400).json({ error: emailCheck.error });
  }

  const staffStore = await loadStaffStore();
  if (
    (staffStore.admin && staffStore.admin.email.toLowerCase() === emailCheck.email) ||
    staffStore.teachers.some((t) => t.email.toLowerCase() === emailCheck.email)
  ) {
    return res.status(409).json({ error: 'This email belongs to a staff or teacher account.' });
  }

  const studentStore = await loadStudentStore();
  let existing = studentStore.students.find((s) => String(s.email || '').toLowerCase() === emailCheck.email);
  if (existing) {
    existing.fullName = fullName;
    if (phone) existing.phone = phone;
    existing.passwordHash = hashPassword(password);
    existing.status = 'Active';
    existing.updatedAt = new Date().toISOString();
    await saveStudentStore(studentStore);
    return res.json({
      ok: true,
      updated: true,
      student: { ...serializePublicStudent(existing), status: existing.status, createdAt: existing.createdAt },
    });
  }

  const studentRecord = {
    id: `stu-${crypto.randomUUID()}`,
    email: emailCheck.email,
    fullName,
    phone,
    preferredLocale: 'en',
    passwordHash: hashPassword(password),
    status: 'Active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: auth.user.email,
  };
  studentStore.students.unshift(studentRecord);
  await saveStudentStore(studentStore);

  return res.status(201).json({
    ok: true,
    updated: false,
    student: { ...serializePublicStudent(studentRecord), status: studentRecord.status, createdAt: studentRecord.createdAt },
  });
});

app.put('/api/admin/students/:id/password', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Administrator sign-in is required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Only administrators can reset student passwords.' });
  if (auth.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const targetId = String(req.params.id || '').trim();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!targetId) return res.status(400).json({ error: 'Missing student ID.' });
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
  }

  const studentStore = await loadStudentStore();
  const record = studentStore.students.find((s) => s.id === targetId);
  if (!record) return res.status(404).json({ error: 'Student account not found.' });

  record.passwordHash = hashPassword(password);
  record.status = 'Active';
  record.updatedAt = new Date().toISOString();
  await saveStudentStore(studentStore);
  return res.json({ ok: true });
});

app.delete('/api/admin/students/:id', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Administrator sign-in is required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Only administrators can remove student accounts.' });
  if (auth.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const targetId = String(req.params.id || '').trim();
  if (!targetId) return res.status(400).json({ error: 'Missing student ID.' });

  const studentStore = await loadStudentStore();
  const nextStudents = studentStore.students.filter((s) => s.id !== targetId);
  if (nextStudents.length === studentStore.students.length) {
    return res.status(404).json({ error: 'Student account not found.' });
  }
  studentStore.students = nextStudents;
  await saveStudentStore(studentStore);
  return res.json({ ok: true, deletedId: targetId });
});

app.post('/api/auth/student-sync', async (req, res) => {
  if (!isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }
  const student = await verifySupabaseStudentBearer(req);
  if (!student) {
    return res.status(401).json({ error: 'Valid student session required.' });
  }

  const studentStore = await loadStudentStore();
  let record = studentStore.students.find(
    (s) => s.id === student.id || (student.email && String(s.email || '').toLowerCase() === student.email),
  );
  if (!record) {
    record = {
      id: student.id,
      email: student.email,
      fullName: student.fullName,
      phone: student.phone || '',
      preferredLocale: student.preferredLocale || 'en',
      passwordHash: '',
      status: 'Active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    studentStore.students.unshift(record);
    await saveStudentStore(studentStore);
  }

  const publicStudent = serializePublicStudent(record);
  setStudentSessionCookie(res, publicStudent);
  return res.json({ ok: true, role: 'student', user: publicStudent });
});

app.get('/api/auth/student-session', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const student = await resolveStudentRequestAuth(req);
  if (!student) {
    return res.json({ authenticated: false });
  }
  return res.json({
    authenticated: true,
    role: 'student',
    user: serializePublicStudent(student),
  });
});

app.post('/api/auth/student-logout', (req, res) => {
  if (!isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }
  clearStudentSessionCookie(res);
  return res.json({ ok: true });
});

app.put('/api/student/profile', async (req, res) => {
  const student = await resolveStudentRequestAuth(req);
  if (!student) return res.status(401).json({ error: 'Student sign-in required.' });
  if (student.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 120) : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 40) : '';
  const preferredLocale = ['en', 'fr', 'ar'].includes(req.body?.preferredLocale) ? req.body.preferredLocale : 'en';

  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }

  const studentStore = await loadStudentStore();
  let record = studentStore.students.find(
    (s) => s.id === student.id || (student.email && String(s.email || '').toLowerCase() === student.email),
  );
  if (!record) {
    record = {
      id: student.id,
      email: student.email,
      fullName,
      phone,
      preferredLocale,
      passwordHash: '',
      status: 'Active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    studentStore.students.unshift(record);
  } else {
    record.fullName = fullName;
    record.phone = phone;
    record.preferredLocale = preferredLocale;
    record.updatedAt = new Date().toISOString();
  }
  await saveStudentStore(studentStore);

  const publicStudent = serializePublicStudent(record);
  setStudentSessionCookie(res, publicStudent);
  return res.json({ ok: true, user: publicStudent });
});

function normalizePersonText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function doesSessionBelongToStudent(sess, student) {
  if (!sess || !student) return false;
  const studentEmail = String(student.email || '').trim().toLowerCase();
  const sessEmail = String(sess.studentEmail || '').trim().toLowerCase();
  const rawSessStudent = String(sess.student || '').trim();
  const sessLower = rawSessStudent.toLowerCase();

  if (studentEmail && (sessEmail === studentEmail || sessLower === studentEmail)) {
    return true;
  }

  const normStudentName = normalizePersonText(student.fullName);
  const normSessStudent = normalizePersonText(rawSessStudent);
  if (!normStudentName || !normSessStudent) return false;

  if (normSessStudent === normStudentName) return true;

  const userParts = normStudentName.split(' ').filter(Boolean);
  const sessParts = normSessStudent.split(' ').filter(Boolean);
  if (userParts.length >= 2 && sessParts.length >= 2) {
    const uFirst = userParts[0];
    const uLast = userParts[userParts.length - 1];
    const sFirst = sessParts[0];
    const sLast = sessParts[sessParts.length - 1];
    if (sFirst === uFirst && sLast && uLast && (sLast === uLast || (sLast.length === 1 && uLast.startsWith(sLast)) || (uLast.length === 1 && sLast.startsWith(uLast)))) {
      return true;
    }
    if (sFirst.length === 1 && uFirst.startsWith(sFirst) && sLast === uLast) {
      return true;
    }
  } else if (userParts.length === 1 && sessParts.length === 1 && userParts[0].length >= 3) {
    if (sessParts[0] === userParts[0]) return true;
  }

  return false;
}

function defaultStudentGamificationState() {
  return {
    xp: 280,
    streakDays: 3,
    lastActivityDate: '',
    activeWeekDays: [],
    savedCourses: ['business-english', 'speaking-accelerator'],
    moduleProgress: {
      'mod-exec-email': { completedStages: [0, 1], completed: false },
      'mod-fluency-cafes': { completedStages: [0, 1, 2], completed: true },
    },
    quizHistory: [],
    speakingLogs: [],
    speakingMinutesWeek: 15,
    weeklySpeakingGoal: 60,
    dailyQuestsDate: '',
    dailyQuestsDone: [],
    checkedInSessions: [],
    completedAssignments: [],
    updatedAt: null,
  };
}

function sanitizeStudentGamificationState(raw) {
  const base = defaultStudentGamificationState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;

  const clampNum = (v, min, max, fallback) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  };

  const cleanStrArr = (arr, maxLen = 60, maxItems = 100) => {
    if (!Array.isArray(arr)) return [];
    const seen = new Set();
    const out = [];
    for (const item of arr) {
      const s = String(item || '').trim().slice(0, maxLen);
      if (s && !seen.has(s)) {
        seen.add(s);
        out.push(s);
        if (out.length >= maxItems) break;
      }
    }
    return out;
  };

  const moduleProgress = {};
  if (raw.moduleProgress && typeof raw.moduleProgress === 'object' && !Array.isArray(raw.moduleProgress)) {
    for (const [k, v] of Object.entries(raw.moduleProgress).slice(0, 60)) {
      const key = String(k || '').trim().slice(0, 60);
      if (!key || !v || typeof v !== 'object') continue;
      const stages = Array.isArray(v.completedStages)
        ? [...new Set(v.completedStages.map((n) => clampNum(n, 0, 20, -1)).filter((n) => n >= 0))].slice(0, 20)
        : [];
      moduleProgress[key] = {
        completedStages: stages,
        completed: Boolean(v.completed),
      };
    }
  }

  const quizHistory = Array.isArray(raw.quizHistory)
    ? raw.quizHistory.slice(0, 80).map((q) => ({
        id: String(q?.id || '').trim().slice(0, 60),
        title: String(q?.title || 'Quiz').trim().slice(0, 120),
        level: String(q?.level || 'B1').trim().slice(0, 16),
        score: clampNum(q?.score, 0, 100, 0),
        correct: clampNum(q?.correct, 0, 100, 0),
        total: clampNum(q?.total, 1, 100, 5),
        xpEarned: clampNum(q?.xpEarned, 0, 1000, 0),
        completedAt: String(q?.completedAt || '').trim().slice(0, 40),
      })).filter((q) => q.title)
    : [];

  const speakingLogs = Array.isArray(raw.speakingLogs)
    ? raw.speakingLogs.slice(0, 60).map((item) => ({
        id: String(item?.id || '').trim().slice(0, 60),
        promptTitle: String(item?.promptTitle || 'Speaking Drill').trim().slice(0, 120),
        level: String(item?.level || 'B1').trim().slice(0, 16),
        minutes: clampNum(item?.minutes, 1, 180, 5),
        confidence: clampNum(item?.confidence, 1, 5, 4),
        fluencyScore: clampNum(item?.fluencyScore, 0, 100, 80),
        notes: String(item?.notes || '').trim().slice(0, 400),
        xpEarned: clampNum(item?.xpEarned, 0, 500, 80),
        createdAt: String(item?.createdAt || '').trim().slice(0, 40),
      })).filter((item) => item.promptTitle)
    : [];

  return {
    xp: clampNum(raw.xp, 0, 1000000, base.xp),
    streakDays: clampNum(raw.streakDays, 0, 3650, base.streakDays),
    lastActivityDate: String(raw.lastActivityDate || '').trim().slice(0, 20),
    activeWeekDays: cleanStrArr(raw.activeWeekDays, 12, 7),
    savedCourses: cleanStrArr(raw.savedCourses, 60, 40),
    moduleProgress,
    quizHistory,
    speakingLogs,
    speakingMinutesWeek: clampNum(raw.speakingMinutesWeek, 0, 5000, base.speakingMinutesWeek),
    weeklySpeakingGoal: clampNum(raw.weeklySpeakingGoal, 15, 600, 60),
    dailyQuestsDate: String(raw.dailyQuestsDate || '').trim().slice(0, 20),
    dailyQuestsDone: cleanStrArr(raw.dailyQuestsDone, 60, 20),
    checkedInSessions: cleanStrArr(raw.checkedInSessions, 80, 100),
    completedAssignments: cleanStrArr(raw.completedAssignments, 80, 100),
    updatedAt: new Date().toISOString(),
  };
}

app.get('/api/student/gamification', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const student = await resolveStudentRequestAuth(req);
  if (!student) return res.status(401).json({ error: 'Student sign-in required.' });

  const all = await readJsonFile(STUDENT_GAMIFICATION_FILE, {});
  const state = all[student.id] || all[student.email] || defaultStudentGamificationState();
  return res.json({ ok: true, state });
});

app.put('/api/student/gamification', async (req, res) => {
  const student = await resolveStudentRequestAuth(req);
  if (!student) return res.status(401).json({ error: 'Student sign-in required.' });
  if (student.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const cleaned = sanitizeStudentGamificationState(req.body?.state || req.body);
  const all = await readJsonFile(STUDENT_GAMIFICATION_FILE, {});
  all[student.id] = cleaned;
  await writeJsonFileAtomic(STUDENT_GAMIFICATION_FILE, all);
  return res.json({ ok: true, state: cleaned });
});

app.get('/api/student/live-schedule', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const student = await resolveStudentRequestAuth(req);
  if (!student) return res.status(401).json({ error: 'Student sign-in required.' });

  const schedule = await loadScheduleStore();
  const kronos = schedule.kronos_week || {};
  const items = [];

  for (const [bucket, list] of Object.entries(kronos)) {
    if (!Array.isArray(list)) continue;
    for (const sess of list) {
      if (!doesSessionBelongToStudent(sess, student)) continue;
      items.push({
        id: sess.id,
        bucket,
        date: sess.date || '',
        time: sess.time || '09:00',
        program: sess.program || 'English Class',
        teacher: sess.teacher || 'S+ Teacher',
        student: student.fullName,
        status: sess.status || 'Confirmed',
        isPersonal: true,
      });
    }
  }

  return res.json({ ok: true, studentName: student.fullName, sessions: items });
});

const FLUENCY_GRADES_FILE = resolveDataFile('fluency-grades.json');

async function loadFluencyGradesStore() {
  const store = await readJsonFile(FLUENCY_GRADES_FILE, { grades: [] });
  return {
    grades: Array.isArray(store.grades) ? store.grades : [],
  };
}

async function saveFluencyGradesStore(store) {
  await writeJsonFileAtomic(FLUENCY_GRADES_FILE, {
    grades: Array.isArray(store.grades) ? store.grades : [],
  });
}

function doesFluencyGradeBelongToStudent(grade, student) {
  if (!grade || !student) return false;
  if (grade.studentId && student.id && String(grade.studentId) === String(student.id)) {
    return true;
  }
  const gEmail = String(grade.studentEmail || '').trim().toLowerCase();
  const sEmail = String(student.email || '').trim().toLowerCase();
  if (gEmail && sEmail) {
    return gEmail === sEmail;
  }
  if (!gEmail && grade.studentName) {
    return doesSessionBelongToStudent({ student: grade.studentName, email: '' }, student);
  }
  return false;
}

function collectScopedStudentsFromSchedule(kronosWeek) {
  const map = new Map();
  for (const list of Object.values(kronosWeek || {})) {
    if (!Array.isArray(list)) continue;
    for (const sess of list) {
      const name = String(sess?.student || '').trim();
      const email = String(sess?.email || '').trim().toLowerCase();
      if (!name || /group/i.test(name)) continue;
      const key = email || normalizePersonText(name);
      if (!key || map.has(key)) continue;
      map.set(key, { id: '', fullName: name, email });
    }
  }
  return [...map.values()];
}

function sanitizeScorePercent(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  const rounded = Math.round(n);
  if (rounded < 0 || rounded > 100) return null;
  return rounded;
}

app.get('/api/staff/fluency-grades', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Staff or teacher sign-in is required.' });
  if (auth.role !== 'admin' && auth.role !== 'teacher') {
    return res.status(403).json({ error: 'Staff or teacher access is required.' });
  }

  const [gradesStore, schedule, studentStore] = await Promise.all([
    loadFluencyGradesStore(),
    loadScheduleStore(),
    loadStudentStore(),
  ]);

  if (auth.role === 'teacher') {
    const teacherSchedule = filterKronosForTeacher(schedule.kronos_week, auth.user);
    const scopedStudents = collectScopedStudentsFromSchedule(teacherSchedule);
    const teacherEmail = String(auth.user.email || '').trim().toLowerCase();

    const visibleGrades = gradesStore.grades.filter((g) => {
      if (teacherEmail && String(g.gradedByEmail || '').trim().toLowerCase() === teacherEmail) {
        return true;
      }
      return scopedStudents.some((st) => {
        if (st.email && g.studentEmail && st.email === String(g.studentEmail).toLowerCase()) return true;
        return normalizePersonText(st.fullName) !== '' && normalizePersonText(st.fullName) === normalizePersonText(g.studentName);
      });
    });

    const studentMap = new Map();
    for (const st of scopedStudents) {
      const key = st.email || normalizePersonText(st.fullName);
      if (key && !studentMap.has(key)) studentMap.set(key, st);
    }
    for (const g of visibleGrades) {
      const key = String(g.studentEmail || '').toLowerCase() || normalizePersonText(g.studentName);
      if (key && !studentMap.has(key)) {
        studentMap.set(key, {
          id: g.studentId || '',
          fullName: g.studentName || 'Student',
          email: String(g.studentEmail || '').toLowerCase(),
        });
      }
    }

    return res.json({
      ok: true,
      grades: visibleGrades,
      students: [...studentMap.values()],
    });
  }

  // Admin sees full academy student roster and all fluency grades
  const rosterMap = new Map();
  for (const s of studentStore.students) {
    if (s.status === 'Revoked') continue;
    const email = String(s.email || '').trim().toLowerCase();
    const key = email || normalizePersonText(s.fullName);
    if (!key) continue;
    rosterMap.set(key, { id: s.id, fullName: s.fullName || 'Student', email });
  }
  for (const st of collectScopedStudentsFromSchedule(schedule.kronos_week)) {
    const key = st.email || normalizePersonText(st.fullName);
    if (key && !rosterMap.has(key)) rosterMap.set(key, st);
  }
  for (const g of gradesStore.grades) {
    const key = String(g.studentEmail || '').toLowerCase() || normalizePersonText(g.studentName);
    if (key && !rosterMap.has(key)) {
      rosterMap.set(key, {
        id: g.studentId || '',
        fullName: g.studentName || 'Student',
        email: String(g.studentEmail || '').toLowerCase(),
      });
    }
  }

  return res.json({
    ok: true,
    grades: gradesStore.grades,
    students: [...rosterMap.values()],
  });
});

app.post('/api/staff/fluency-grades', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Staff or teacher sign-in is required.' });
  if (auth.role !== 'admin' && auth.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers or administrators can grade student fluency.' });
  }
  if (auth.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const editId = typeof req.body?.id === 'string' ? req.body.id.trim().slice(0, 80) : '';
  const rawName = typeof req.body?.studentName === 'string' ? req.body.studentName.trim().slice(0, 120) : '';
  const rawEmail = typeof req.body?.studentEmail === 'string' ? req.body.studentEmail.trim().toLowerCase().slice(0, 254) : '';
  const rawStudentId = typeof req.body?.studentId === 'string' ? req.body.studentId.trim().slice(0, 80) : '';
  const sessionTitle = typeof req.body?.sessionTitle === 'string' && req.body.sessionTitle.trim()
    ? req.body.sessionTitle.trim().slice(0, 120)
    : 'Live Speaking Evaluation';
  const teacherNotes = typeof req.body?.teacherNotes === 'string' ? req.body.teacherNotes.trim().slice(0, 600) : '';

  if (rawName.length < 2) {
    return res.status(400).json({ error: 'Please enter the student’s name (at least 2 characters).' });
  }
  if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
    return res.status(400).json({ error: 'Please enter a valid student email address or leave it blank.' });
  }

  const spokenFluency = sanitizeScorePercent(req.body?.spokenFluency);
  const pronunciationClarity = sanitizeScorePercent(req.body?.pronunciationClarity);
  const activeVocabulary = sanitizeScorePercent(req.body?.activeVocabulary);
  const liveConfidence = sanitizeScorePercent(req.body?.liveConfidence);
  if (
    spokenFluency === null ||
    pronunciationClarity === null ||
    activeVocabulary === null ||
    liveConfidence === null
  ) {
    return res.status(400).json({ error: 'All four fluency skill scores must be whole numbers between 0 and 100.' });
  }

  const [gradesStore, studentStore] = await Promise.all([
    loadFluencyGradesStore(),
    loadStudentStore(),
  ]);

  // Match registered student account when possible for reliable linking
  let matchedStudent = null;
  if (rawStudentId) {
    matchedStudent = studentStore.students.find((s) => s.id === rawStudentId && s.status !== 'Revoked') || null;
  }
  if (!matchedStudent && rawEmail) {
    matchedStudent = studentStore.students.find((s) => String(s.email || '').toLowerCase() === rawEmail && s.status !== 'Revoked') || null;
  }
  if (!matchedStudent) {
    const normInput = normalizePersonText(rawName);
    matchedStudent = studentStore.students.find((s) => s.status !== 'Revoked' && normalizePersonText(s.fullName) === normInput) || null;
  }

  const overallScore = Math.round((spokenFluency + pronunciationClarity + activeVocabulary + liveConfidence) / 4);
  const nowIso = new Date().toISOString();

  if (editId) {
    const existingIdx = gradesStore.grades.findIndex((g) => g.id === editId);
    if (existingIdx === -1) {
      return res.status(404).json({ error: 'Fluency evaluation not found.' });
    }
    const existing = gradesStore.grades[existingIdx];
    const teacherEmail = String(auth.user.email || '').trim().toLowerCase();
    if (auth.role === 'teacher' && String(existing.gradedByEmail || '').trim().toLowerCase() !== teacherEmail) {
      return res.status(403).json({ error: 'Teachers can only edit their own fluency evaluations.' });
    }

    const updatedRecord = {
      ...existing,
      studentId: matchedStudent?.id || rawStudentId || existing.studentId || '',
      studentEmail: rawEmail || matchedStudent?.email || existing.studentEmail || '',
      studentName: rawName,
      spokenFluency,
      pronunciationClarity,
      activeVocabulary,
      liveConfidence,
      overallScore,
      sessionTitle,
      teacherNotes,
      gradedByEmail: String(auth.user.email || '').toLowerCase(),
      gradedByName: auth.user.fullName || auth.user.email || (auth.role === 'admin' ? 'Academy Administrator' : 'Teacher'),
      gradedByRole: auth.role,
      gradedAt: nowIso,
    };
    gradesStore.grades.splice(existingIdx, 1);
    gradesStore.grades.unshift(updatedRecord);
    await saveFluencyGradesStore(gradesStore);
    return res.json({ ok: true, updated: true, grade: updatedRecord });
  }

  const record = {
    id: `fg-${crypto.randomUUID()}`,
    studentId: matchedStudent?.id || rawStudentId || '',
    studentEmail: rawEmail || matchedStudent?.email || '',
    studentName: rawName,
    spokenFluency,
    pronunciationClarity,
    activeVocabulary,
    liveConfidence,
    overallScore,
    sessionTitle,
    teacherNotes,
    gradedByEmail: String(auth.user.email || '').toLowerCase(),
    gradedByName: auth.user.fullName || auth.user.email || (auth.role === 'admin' ? 'Academy Administrator' : 'Teacher'),
    gradedByRole: auth.role,
    gradedAt: nowIso,
  };

  gradesStore.grades.unshift(record);
  await saveFluencyGradesStore(gradesStore);
  return res.status(201).json({ ok: true, updated: false, grade: record });
});

app.delete('/api/staff/fluency-grades/:id', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Staff or teacher sign-in is required.' });
  if (auth.role !== 'admin' && auth.role !== 'teacher') {
    return res.status(403).json({ error: 'Only teachers or administrators can remove fluency evaluations.' });
  }
  if (auth.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const targetId = String(req.params.id || '').trim();
  if (!targetId) return res.status(400).json({ error: 'Missing evaluation ID.' });

  const gradesStore = await loadFluencyGradesStore();
  const target = gradesStore.grades.find((g) => g.id === targetId);
  if (!target) return res.status(404).json({ error: 'Fluency evaluation not found.' });

  const teacherEmail = String(auth.user.email || '').trim().toLowerCase();
  if (auth.role === 'teacher' && String(target.gradedByEmail || '').trim().toLowerCase() !== teacherEmail) {
    return res.status(403).json({ error: 'Teachers can only remove their own fluency evaluations.' });
  }

  gradesStore.grades = gradesStore.grades.filter((g) => g.id !== targetId);
  await saveFluencyGradesStore(gradesStore);
  return res.json({ ok: true, deletedId: targetId });
});

app.get('/api/student/fluency-grade', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const student = await resolveStudentRequestAuth(req);
  if (!student) return res.status(401).json({ error: 'Student sign-in required.' });

  const gradesStore = await loadFluencyGradesStore();
  const matched = gradesStore.grades.filter((g) => doesFluencyGradeBelongToStudent(g, student));
  return res.json({
    ok: true,
    latestGrade: matched[0] || null,
    history: matched.slice(0, 20),
  });
});

// ============================================================
// Free Trial Lesson Bookings & Admin Tracking API
// ============================================================
const FREE_TRIALS_FILE = resolveDataFile('free-trials.json');
const FREE_TRIAL_STATUSES = new Set(['Pending', 'Scheduled', 'Completed', 'Converted', 'No-show']);
const FREE_TRIAL_WINDOW_MS = 15 * 60 * 1000;
const FREE_TRIAL_MAX_REQUESTS = 15;
const freeTrialRateMap = new Map();

function isFreeTrialRateLimited(ip) {
  const now = Date.now();
  const key = String(ip || 'unknown');
  const entry = freeTrialRateMap.get(key);
  if (!entry || now - entry.windowStart > FREE_TRIAL_WINDOW_MS) {
    freeTrialRateMap.set(key, { windowStart: now, count: 1 });
    if (freeTrialRateMap.size > 1000) {
      for (const [k, v] of freeTrialRateMap.entries()) {
        if (now - v.windowStart > FREE_TRIAL_WINDOW_MS) freeTrialRateMap.delete(k);
      }
    }
    return false;
  }
  entry.count += 1;
  return entry.count > FREE_TRIAL_MAX_REQUESTS;
}

async function loadFreeTrialsStore() {
  const store = await readJsonFile(FREE_TRIALS_FILE, { trials: [] });
  return {
    trials: Array.isArray(store.trials) ? store.trials : [],
  };
}

async function saveFreeTrialsStore(store) {
  await writeJsonFileAtomic(FREE_TRIALS_FILE, {
    trials: Array.isArray(store.trials) ? store.trials : [],
  });
}

function generateFreeTrialReference(existingTrials = []) {
  const used = new Set((existingTrials || []).map((t) => String(t.reference || '').toUpperCase()));
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt += 1) {
    let suffix = '';
    for (let i = 0; i < 6; i += 1) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const candidate = `FT-${suffix}`;
    if (!used.has(candidate)) return candidate;
  }
  return `FT-${Date.now().toString().slice(-6)}`;
}

function normalizeDateIso(raw) {
  const val = String(raw || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : '';
}

function normalizeTime24(raw) {
  const val = String(raw || '').trim();
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(val) ? val : '';
}

function normalizePhoneText(raw) {
  return String(raw || '').replace(/[^\d]/g, '');
}

function computeTrialCounts(trials = []) {
  const completedCount = trials.filter((t) => t.status === 'Completed' || t.status === 'Converted').length;
  const scheduledCount = trials.filter((t) => t.status === 'Scheduled').length;
  const pendingCount = trials.filter((t) => t.status === 'Pending').length;
  const convertedCount = trials.filter((t) => t.status === 'Converted').length;
  const noShowCount = trials.filter((t) => t.status === 'No-show').length;
  return {
    total: trials.length,
    completed: completedCount,
    scheduled: scheduledCount,
    pending: pendingCount,
    converted: convertedCount,
    noShow: noShowCount,
  };
}

function serializeFreeTrial(trial) {
  const status = FREE_TRIAL_STATUSES.has(trial.status) ? trial.status : 'Pending';
  const didTrial = status === 'Completed' || status === 'Converted' || Boolean(trial.completedAt);
  return {
    id: String(trial.id || ''),
    reference: String(trial.reference || ''),
    fullName: String(trial.fullName || '').slice(0, 120),
    email: String(trial.email || '').toLowerCase().slice(0, 254),
    phone: String(trial.phone || '').slice(0, 40),
    program: String(trial.program || 'General Trial Assessment').slice(0, 100),
    learnerGroup: String(trial.learnerGroup || 'Adults').slice(0, 60),
    estimatedLevel: String(trial.estimatedLevel || 'Not sure yet').slice(0, 60),
    preferredDate: String(trial.preferredDate || '').slice(0, 20),
    preferredTime: String(trial.preferredTime || '').slice(0, 20),
    scheduledDate: String(trial.scheduledDate || trial.preferredDate || '').slice(0, 20),
    scheduledTime: String(trial.scheduledTime || trial.preferredTime || '').slice(0, 20),
    timezone: String(trial.timezone || 'Africa/Casablanca').slice(0, 80),
    goals: String(trial.goals || '').slice(0, 500),
    source: String(trial.source || 'website').slice(0, 40),
    status,
    didTrial,
    assignedTeacher: String(trial.assignedTeacher || '').slice(0, 120),
    trialNotes: String(trial.trialNotes || '').slice(0, 600),
    previousTrialsCount: Number(trial.previousTrialsCount) || 0,
    completedAt: trial.completedAt || null,
    createdAt: trial.createdAt || null,
    updatedAt: trial.updatedAt || null,
  };
}

app.post('/api/free-trials', async (req, res) => {
  if (isFreeTrialRateLimited(req.ip)) {
    return res.status(429).json({ error: 'Too many trial requests submitted. Please wait a few minutes and try again.' });
  }

  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 120) : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 40) : '';
  const program = typeof req.body?.program === 'string' && req.body.program.trim()
    ? req.body.program.trim().slice(0, 100)
    : 'General Trial Assessment';
  const learnerGroup = typeof req.body?.learnerGroup === 'string' && req.body.learnerGroup.trim()
    ? req.body.learnerGroup.trim().slice(0, 60)
    : 'Adults';
  const rawLevelInput = typeof req.body?.estimatedLevel === 'string' && req.body.estimatedLevel.trim()
    ? req.body.estimatedLevel
    : req.body?.level;
  const estimatedLevel = typeof rawLevelInput === 'string' && rawLevelInput.trim()
    ? rawLevelInput.trim().slice(0, 60)
    : 'Not sure yet';
  const preferredDate = normalizeDateIso(req.body?.preferredDate);
  const preferredTime = normalizeTime24(req.body?.preferredTime);
  const timezone = typeof req.body?.timezone === 'string' && req.body.timezone.trim()
    ? req.body.timezone.trim().slice(0, 80)
    : 'Africa/Casablanca';
  const goals = typeof req.body?.goals === 'string' ? req.body.goals.trim().slice(0, 500) : '';
  const source = req.body?.source === 'booking-assistant' ? 'booking-assistant' : 'website';

  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }
  const emailCheck = await validateRealStaffEmail(req.body?.email);
  if (!emailCheck.ok) {
    return res.status(400).json({ error: emailCheck.error });
  }
  if (normalizePhoneText(phone).length < 6) {
    return res.status(400).json({ error: 'Please enter a valid phone or WhatsApp number.' });
  }
  if (!preferredDate) {
    return res.status(400).json({ error: 'Please select a preferred date for your free trial lesson.' });
  }
  const todayIso = new Date().toISOString().slice(0, 10);
  if (preferredDate < todayIso) {
    return res.status(400).json({ error: 'Please choose today or a future date for your free trial lesson.' });
  }
  if (!preferredTime) {
    return res.status(400).json({ error: 'Please select a preferred time for your free trial lesson.' });
  }

  const store = await loadFreeTrialsStore();
  const cleanPhone = normalizePhoneText(phone);
  const previousMatches = store.trials.filter((t) => {
    const sameEmail = emailCheck.email && String(t.email || '').toLowerCase() === emailCheck.email;
    const samePhone = cleanPhone && cleanPhone.length >= 7 && normalizePhoneText(t.phone) === cleanPhone;
    return sameEmail || samePhone;
  });

  const nowIso = new Date().toISOString();
  const record = serializeFreeTrial({
    id: `ft-${crypto.randomUUID()}`,
    reference: generateFreeTrialReference(store.trials),
    fullName,
    email: emailCheck.email,
    phone,
    program,
    learnerGroup,
    estimatedLevel,
    preferredDate,
    preferredTime,
    scheduledDate: preferredDate,
    scheduledTime: preferredTime,
    timezone,
    goals,
    source,
    status: 'Pending',
    assignedTeacher: '',
    trialNotes: '',
    previousTrialsCount: previousMatches.length,
    completedAt: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  });

  store.trials.unshift(record);
  await saveFreeTrialsStore(store);

  return res.status(201).json({
    ok: true,
    trial: {
      id: record.id,
      reference: record.reference,
      fullName: record.fullName,
      email: record.email,
      phone: record.phone,
      program: record.program,
      learnerGroup: record.learnerGroup,
      estimatedLevel: record.estimatedLevel,
      preferredDate: record.preferredDate,
      preferredTime: record.preferredTime,
      timezone: record.timezone,
      status: record.status,
      createdAt: record.createdAt,
    },
  });
});

app.get('/api/admin/free-trials', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Administrator sign-in is required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Only administrators can view free trial records.' });

  const store = await loadFreeTrialsStore();
  const trials = store.trials.map(serializeFreeTrial);
  return res.json({
    ok: true,
    trials,
    stats: computeTrialCounts(trials),
  });
});

app.post('/api/admin/free-trials', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Administrator sign-in is required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Only administrators can log free trial entries.' });
  if (auth.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 120) : '';
  const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase().slice(0, 254) : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 40) : '';
  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Please enter the student’s full name (at least 2 characters).' });
  }
  if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address or leave it blank.' });
  }
  if (!rawEmail && normalizePhoneText(phone).length < 6) {
    return res.status(400).json({ error: 'Please enter at least an email address or a valid phone number.' });
  }

  const statusInput = typeof req.body?.status === 'string' ? req.body.status.trim() : 'Completed';
  const status = FREE_TRIAL_STATUSES.has(statusInput) ? statusInput : 'Pending';
  const preferredDate = normalizeDateIso(req.body?.preferredDate) || new Date().toISOString().slice(0, 10);
  const preferredTime = normalizeTime24(req.body?.preferredTime) || '16:00';
  const scheduledDate = normalizeDateIso(req.body?.scheduledDate) || preferredDate;
  const scheduledTime = normalizeTime24(req.body?.scheduledTime) || preferredTime;

  const store = await loadFreeTrialsStore();
  const cleanPhone = normalizePhoneText(phone);
  const previousMatches = store.trials.filter((t) => {
    const sameEmail = rawEmail && String(t.email || '').toLowerCase() === rawEmail;
    const samePhone = cleanPhone && cleanPhone.length >= 7 && normalizePhoneText(t.phone) === cleanPhone;
    return sameEmail || samePhone;
  });

  const nowIso = new Date().toISOString();
  const completedAt = status === 'Completed' || status === 'Converted' ? (req.body?.completedAt || nowIso) : null;

  const record = serializeFreeTrial({
    id: `ft-${crypto.randomUUID()}`,
    reference: generateFreeTrialReference(store.trials),
    fullName,
    email: rawEmail,
    phone,
    program: typeof req.body?.program === 'string' && req.body.program.trim() ? req.body.program.trim() : 'General Trial Assessment',
    learnerGroup: typeof req.body?.learnerGroup === 'string' && req.body.learnerGroup.trim() ? req.body.learnerGroup.trim() : 'Adults',
    estimatedLevel: (typeof req.body?.estimatedLevel === 'string' && req.body.estimatedLevel.trim() ? req.body.estimatedLevel.trim() : (typeof req.body?.level === 'string' && req.body.level.trim() ? req.body.level.trim() : 'Not sure yet')),
    preferredDate,
    preferredTime,
    scheduledDate,
    scheduledTime,
    timezone: typeof req.body?.timezone === 'string' && req.body.timezone.trim() ? req.body.timezone.trim() : 'Africa/Casablanca',
    goals: typeof req.body?.goals === 'string' ? req.body.goals.trim() : '',
    source: typeof req.body?.source === 'string' && req.body.source.trim() ? req.body.source.trim() : 'admin-manual',
    status,
    assignedTeacher: typeof req.body?.assignedTeacher === 'string' ? req.body.assignedTeacher.trim() : '',
    trialNotes: typeof req.body?.trialNotes === 'string' ? req.body.trialNotes.trim() : '',
    previousTrialsCount: previousMatches.length,
    completedAt,
    createdAt: nowIso,
    updatedAt: nowIso,
  });

  store.trials.unshift(record);
  await saveFreeTrialsStore(store);
  const trials = store.trials.map(serializeFreeTrial);
  return res.status(201).json({ ok: true, trial: record, trials, stats: computeTrialCounts(trials) });
});

app.patch('/api/admin/free-trials/:id', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Administrator sign-in is required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Only administrators can update free trial records.' });
  if (auth.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const targetId = String(req.params.id || '').trim();
  if (!targetId) return res.status(400).json({ error: 'Missing free trial ID.' });

  const store = await loadFreeTrialsStore();
  const idx = store.trials.findIndex((t) => t.id === targetId || t.reference === targetId);
  if (idx === -1) return res.status(404).json({ error: 'Free trial booking not found.' });

  const existing = store.trials[idx];
  const nextStatus = typeof req.body?.status === 'string' && FREE_TRIAL_STATUSES.has(req.body.status.trim())
    ? req.body.status.trim()
    : existing.status;

  let nextCompletedAt = existing.completedAt || null;
  if ((nextStatus === 'Completed' || nextStatus === 'Converted') && !nextCompletedAt) {
    nextCompletedAt = new Date().toISOString();
  } else if (nextStatus === 'Pending' || nextStatus === 'No-show') {
    nextCompletedAt = null;
  }

  const rawFullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : existing.fullName;
  const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : existing.email;
  if (rawFullName.length < 2) {
    return res.status(400).json({ error: 'Student name must be at least 2 characters.' });
  }
  if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const updated = serializeFreeTrial({
    ...existing,
    fullName: rawFullName,
    email: rawEmail,
    phone: typeof req.body?.phone === 'string' ? req.body.phone.trim() : existing.phone,
    program: typeof req.body?.program === 'string' && req.body.program.trim() ? req.body.program.trim() : existing.program,
    learnerGroup: typeof req.body?.learnerGroup === 'string' && req.body.learnerGroup.trim() ? req.body.learnerGroup.trim() : existing.learnerGroup,
    estimatedLevel: (typeof req.body?.estimatedLevel === 'string' && req.body.estimatedLevel.trim() ? req.body.estimatedLevel.trim() : (typeof req.body?.level === 'string' && req.body.level.trim() ? req.body.level.trim() : existing.estimatedLevel)),
    scheduledDate: req.body?.scheduledDate !== undefined ? (normalizeDateIso(req.body.scheduledDate) || existing.scheduledDate) : existing.scheduledDate,
    scheduledTime: req.body?.scheduledTime !== undefined ? (normalizeTime24(req.body.scheduledTime) || existing.scheduledTime) : existing.scheduledTime,
    assignedTeacher: req.body?.assignedTeacher !== undefined ? String(req.body.assignedTeacher || '').trim() : existing.assignedTeacher,
    trialNotes: req.body?.trialNotes !== undefined ? String(req.body.trialNotes || '').trim() : existing.trialNotes,
    goals: req.body?.goals !== undefined ? String(req.body.goals || '').trim() : existing.goals,
    status: nextStatus,
    completedAt: nextCompletedAt,
    updatedAt: new Date().toISOString(),
  });

  store.trials[idx] = updated;
  await saveFreeTrialsStore(store);
  const trials = store.trials.map(serializeFreeTrial);
  return res.json({ ok: true, trial: updated, trials, stats: computeTrialCounts(trials) });
});

app.delete('/api/admin/free-trials/:id', async (req, res) => {
  const auth = await resolveStaffRequestAuth(req);
  if (!auth) return res.status(401).json({ error: 'Administrator sign-in is required.' });
  if (auth.role !== 'admin') return res.status(403).json({ error: 'Only administrators can delete free trial entries.' });
  if (auth.authType === 'cookie' && !isValidCsrfRequest(req)) {
    return res.status(403).json({ error: 'Invalid request origin.' });
  }

  const targetId = String(req.params.id || '').trim();
  if (!targetId) return res.status(400).json({ error: 'Missing free trial ID.' });

  const store = await loadFreeTrialsStore();
  const next = store.trials.filter((t) => t.id !== targetId && t.reference !== targetId);
  if (next.length === store.trials.length) {
    return res.status(404).json({ error: 'Free trial booking not found.' });
  }
  store.trials = next;
  await saveFreeTrialsStore(store);
  const trials = store.trials.map(serializeFreeTrial);
  return res.json({ ok: true, deletedId: targetId, trials, stats: computeTrialCounts(trials) });
});

const PAGE_ALIASES = {
  '/live-classroom': 'live-classroom.html',
  '/classroom': 'live-classroom.html',
  '/video': 'live-classroom.html',
  '/live': 'live-classroom.html',
  '/admin': 'admin.html',
  '/student': 'student.html',
  '/booking': 'booking.html',
  '/apply': 'apply.html',
  '/test': 'test.html',
  '/programs': 'programs.html',
  '/blog': 'blog.html',
  '/teacher-apply': 'teacher-apply.html',
  '/student-login': 'student-login.html',
  '/admin-login': 'admin-login.html',
  '/reset-password': 'reset-password.html',
  '/index': 'index.html',
};

app.get('/favicon.ico', (_req, res) => {
  res.sendFile(path.join(__dirname, 'assets', 'logo.png'));
});

app.get('/S+ Eng Academy.png', (_req, res) => {
  res.sendFile(path.join(__dirname, 'logo.png'));
});

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const normalized = req.path.length > 1 && req.path.endsWith('/') ? req.path.slice(0, -1) : req.path;
  const target = PAGE_ALIASES[normalized.toLowerCase()];
  if (target) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), display-capture=(self)');
    return res.sendFile(path.join(__dirname, target));
  }
  if (normalized !== req.path) {
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    return res.redirect(302, `${normalized}${qs}`);
  }
  next();
});

app.use(
  express.static(__dirname, {
    extensions: ['html'],
    dotfiles: 'ignore',
    etag: false,
    lastModified: false,
    setHeaders: (res, filePath) => {
      const lower = String(filePath || '').toLowerCase();
      if (lower.endsWith('.html') || lower.includes('splus-academy-') || lower.endsWith('.mp4')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
      } else {
        res.setHeader('Cache-Control', 'no-cache');
      }
      res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), display-capture=(self)');
    },
  }),
);

app.get('/', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((req, res, next) => {
  if ((req.method === 'GET' || req.method === 'HEAD') && !req.path.startsWith('/api/') && !req.path.startsWith('/ws/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), display-capture=(self)');
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
  next();
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws/classroom', maxPayload: 512 * 1024 });

wss.on('connection', (ws, req) => {
  let activeRoom = null;
  let activePeerId = null;
  const upgradeStaffPromise = resolveStaffRequestAuth(req).catch(() => null);

  ws.isAlive = true;
  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', async (raw, isBinary) => {
    if (isBinary) {
      if (!activeRoom || !activePeerId) return;
      const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
      if (buf.length < 3) return;
      const frameType = buf[0];
      const idLen = buf[1];
      if (idLen <= 0 || buf.length < 2 + idLen) return;
      const claimedSenderId = buf.subarray(2, 2 + idLen).toString('utf8');
      if (claimedSenderId !== activePeerId) return;

      const senderEntry = activeRoom.peers.get(activePeerId);
      if (!senderEntry) return;

      if (frameType === 1) {
        // Video frame: forward ONLY to subscribers currently viewing this peer
        if (!senderEntry.info.videoOn) return;
        const subs = activeRoom.videoSubscribers.get(activePeerId);
        if (!subs || subs.size === 0) return;
        for (const subId of subs) {
          if (subId === activePeerId) continue;
          const target = activeRoom.peers.get(subId);
          if (target) sendBinarySafe(target.ws, buf);
        }
      } else if (frameType === 2) {
        // Audio PCM frame: forward to active peers except sender
        if (!senderEntry.info.audioOn) return;
        for (const [peerId, entry] of activeRoom.peers.entries()) {
          if (peerId !== activePeerId) sendBinarySafe(entry.ws, buf);
        }
      } else if (frameType === 3) {
        // Screen share frame: forward to active peers except sender
        if (!senderEntry.info.screenSharing) return;
        for (const [peerId, entry] of activeRoom.peers.entries()) {
          if (peerId !== activePeerId) sendBinarySafe(entry.ws, buf);
        }
      }
      return;
    }

    let msg = null;
    try {
      msg = JSON.parse(String(raw));
    } catch {
      return;
    }
    if (!msg || typeof msg.type !== 'string') return;

    if (msg.type === 'room:join') {
      const code = normalizeRoomCode(msg.roomCode);
      if (!code) {
        sendJson(ws, { type: 'room:rejected', code: 'ROOM_NOT_FOUND', reason: 'Please enter a valid room code from your teacher.' });
        return;
      }

      let staffAuth = await upgradeStaffPromise;
      if (!staffAuth && msg.staffToken) {
        staffAuth = await verifySupabaseBearerRole({
          headers: { authorization: `Bearer ${String(msg.staffToken).trim()}` },
        }).catch(() => null);
      }
      const isAuthorizedStaff = Boolean(staffAuth && (staffAuth.role === 'admin' || staffAuth.role === 'teacher'));

      if (msg.role === 'host' && !isAuthorizedStaff) {
        sendJson(ws, { type: 'room:rejected', code: 'HOST_AUTH_REQUIRED', reason: 'Only owner and teacher accounts can host or create room codes.' });
        return;
      }

      if (!liveRooms.has(code) && !isAuthorizedStaff) {
        sendJson(ws, { type: 'room:rejected', code: 'ROOM_NOT_FOUND', reason: 'Classroom not found. Please enter an active room code from your teacher.' });
        return;
      }

      const room = getOrCreateRoom(code, {
        title: msg.roomTitle,
        program: msg.program,
        hostName: msg.role === 'host' ? (msg.name || staffAuth?.user?.fullName) : undefined,
        hostEmail: isAuthorizedStaff ? (staffAuth?.user?.email || '') : '',
        hostRole: staffAuth?.role === 'teacher' ? 'teacher' : 'admin',
        lesson: msg.lesson || null,
        waitingRoomEnabled: typeof msg.waitingRoomEnabled === 'boolean' ? msg.waitingRoomEnabled : undefined,
      });

      const role = msg.role === 'host' && isAuthorizedStaff ? 'host' : 'student';
      const peerId = String(msg.peerId || `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`).slice(0, 64);

      if (room.locked && role !== 'host') {
        sendJson(ws, { type: 'room:rejected', code: 'ROOM_LOCKED', reason: 'This classroom is locked by the teacher.' });
        return;
      }

      if (room.peers.size >= MAX_ROOM_PARTICIPANTS && !room.peers.has(peerId)) {
        sendJson(ws, {
          type: 'room:rejected',
          code: 'ROOM_FULL',
          reason: `Room is full (maximum ${MAX_ROOM_PARTICIPANTS} participants allowed).`,
        });
        return;
      }

      activeRoom = room;
      activePeerId = peerId;

      const peerInfo = {
        peerId,
        name: String(msg.name || (role === 'host' ? 'Teacher' : 'Student')).trim().slice(0, 60),
        role,
        audioOn: Boolean(msg.audioOn),
        videoOn: Boolean(msg.videoOn),
        screenSharing: false,
        handRaised: false,
        speaking: false,
        joinedAt: Date.now(),
      };

      const peerEntry = { info: peerInfo, ws, subscriptions: new Set(), videoNeeded: false };
      const hasHostPresent = Array.from(room.peers.values()).some((p) => p.info.role === 'host');

      if (room.waitingRoomEnabled && role !== 'host' && hasHostPresent) {
        room.waiting.set(peerId, peerEntry);
        sendJson(ws, {
          type: 'room:waiting',
          roomCode: room.code,
          title: room.title,
          peerId,
        });
        broadcastHosts(room, {
          type: 'waiting:update',
          waiting: Array.from(room.waiting.values()).map((w) => w.info),
        });
      } else {
        admitPeerToRoom(room, peerEntry);
      }
      return;
    }

    if (!activeRoom || !activePeerId) return;
    const senderEntry = activeRoom.peers.get(activePeerId);
    if (!senderEntry) return;
    const isHost = senderEntry.info.role === 'host';

    switch (msg.type) {
      case 'relay:subscribe': {
        updatePeerSubscriptions(activeRoom, activePeerId, msg.peerIds);
        break;
      }

      case 'webrtc:offer':
      case 'webrtc:answer':
      case 'webrtc:ice': {
        const target = activeRoom.peers.get(msg.toPeerId);
        if (target) {
          sendJson(target.ws, {
            type: msg.type,
            fromPeerId: activePeerId,
            sdp: msg.sdp,
            candidate: msg.candidate,
          });
        }
        break;
      }

      case 'media:state': {
        const mediaChanged =
          typeof msg.audioOn === 'boolean' ||
          typeof msg.videoOn === 'boolean' ||
          typeof msg.screenSharing === 'boolean';
        if (typeof msg.audioOn === 'boolean') senderEntry.info.audioOn = msg.audioOn;
        if (typeof msg.videoOn === 'boolean') senderEntry.info.videoOn = msg.videoOn;
        if (typeof msg.screenSharing === 'boolean') senderEntry.info.screenSharing = msg.screenSharing;
        if (typeof msg.speaking === 'boolean') senderEntry.info.speaking = msg.speaking;

        if (!mediaChanged && typeof msg.speaking === 'boolean') {
          broadcastRoom(activeRoom, {
            type: 'peer:speaking',
            peerId: activePeerId,
            speaking: senderEntry.info.speaking,
          });
        } else {
          broadcastRoom(activeRoom, {
            type: 'peer:updated',
            peer: senderEntry.info,
          });
        }
        break;
      }

      case 'hand:toggle': {
        senderEntry.info.handRaised = typeof msg.handRaised === 'boolean'
          ? msg.handRaised
          : !senderEntry.info.handRaised;
        broadcastRoom(activeRoom, {
          type: 'peer:updated',
          peer: senderEntry.info,
        });
        break;
      }

      case 'reaction:send': {
        const emoji = String(msg.emoji || '👍').slice(0, 8);
        broadcastRoom(activeRoom, {
          type: 'reaction:burst',
          peerId: activePeerId,
          name: senderEntry.info.name,
          emoji,
        });
        break;
      }

      case 'chat:send': {
        const text = String(msg.text || '').trim().slice(0, 1000);
        if (!text) break;
        const chatId = String(msg.id || `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
        if (activeRoom.chat.some((c) => c.id === chatId)) break; // idempotent

        const targetPeerId = msg.targetPeerId ? String(msg.targetPeerId) : null;
        const messageObj = {
          id: chatId,
          fromPeerId: activePeerId,
          fromName: senderEntry.info.name,
          fromRole: senderEntry.info.role,
          targetPeerId,
          text,
          ts: Date.now(),
        };

        if (targetPeerId) {
          const target = activeRoom.peers.get(targetPeerId);
          sendJson(senderEntry.ws, { type: 'chat:message', message: messageObj });
          if (target && targetPeerId !== activePeerId) {
            sendJson(target.ws, { type: 'chat:message', message: messageObj });
          }
        } else {
          activeRoom.chat.push(messageObj);
          if (activeRoom.chat.length > 150) {
            activeRoom.chat = activeRoom.chat.slice(-150);
          }
          broadcastRoom(activeRoom, { type: 'chat:message', message: messageObj });
        }
        break;
      }

      case 'stage:mode': {
        if (!isHost) break;
        const allowed = ['video', 'lesson'];
        if (allowed.includes(msg.mode)) {
          activeRoom.stageMode = msg.mode;
          broadcastRoom(activeRoom, { type: 'stage:updated', stageMode: activeRoom.stageMode });
        }
        break;
      }

      case 'lesson:share': {
        if (!isHost) break;
        activeRoom.sharedLesson = msg.lesson || null;
        if (msg.lesson) {
          activeRoom.stageMode = 'lesson';
        } else if (activeRoom.stageMode === 'lesson') {
          activeRoom.stageMode = 'video';
        }
        broadcastRoom(activeRoom, {
          type: 'lesson:updated',
          sharedLesson: activeRoom.sharedLesson,
          stageMode: activeRoom.stageMode,
        });
        break;
      }

      case 'poll:create': {
        if (!isHost) break;
        const question = String(msg.question || '').trim().slice(0, 240);
        const options = Array.isArray(msg.options)
          ? msg.options.map((o) => String(o).trim().slice(0, 140)).filter(Boolean).slice(0, 6)
          : [];
        if (!question || options.length < 2) break;
        activeRoom.activePoll = {
          id: `poll-${Date.now()}`,
          question,
          options: options.map((text, idx) => ({ idx, text })),
          votes: {}, // peerId -> optionIdx
          correctIdx: typeof msg.correctIdx === 'number' ? msg.correctIdx : null,
          closed: false,
        };
        broadcastRoom(activeRoom, { type: 'poll:updated', poll: activeRoom.activePoll });
        break;
      }

      case 'poll:vote': {
        const poll = activeRoom.activePoll;
        if (!poll || poll.closed || poll.id !== msg.pollId) break;
        const idx = Number(msg.optionIndex);
        if (!Number.isInteger(idx) || idx < 0 || idx >= poll.options.length) break;
        poll.votes[activePeerId] = idx;
        broadcastRoom(activeRoom, { type: 'poll:updated', poll });
        break;
      }

      case 'poll:close': {
        if (!isHost || !activeRoom.activePoll) break;
        activeRoom.activePoll.closed = true;
        broadcastRoom(activeRoom, { type: 'poll:updated', poll: activeRoom.activePoll });
        break;
      }

      case 'host:admit': {
        if (!isHost) break;
        const waitingEntry = activeRoom.waiting.get(msg.targetPeerId);
        if (waitingEntry) admitPeerToRoom(activeRoom, waitingEntry);
        break;
      }

      case 'host:admit-all': {
        if (!isHost) break;
        for (const waitingEntry of Array.from(activeRoom.waiting.values())) {
          admitPeerToRoom(activeRoom, waitingEntry);
        }
        break;
      }

      case 'host:deny': {
        if (!isHost) break;
        const waitingEntry = activeRoom.waiting.get(msg.targetPeerId);
        if (waitingEntry) {
          activeRoom.waiting.delete(msg.targetPeerId);
          sendJson(waitingEntry.ws, { type: 'room:rejected', reason: 'Host did not admit you to this room.' });
          broadcastHosts(activeRoom, {
            type: 'waiting:update',
            waiting: Array.from(activeRoom.waiting.values()).map((w) => w.info),
          });
        }
        break;
      }

      case 'host:mute-all': {
        if (!isHost) break;
        const updatedPeers = [];
        for (const [pId, entry] of activeRoom.peers.entries()) {
          if (pId !== activePeerId) {
            entry.info.audioOn = false;
            entry.info.speaking = false;
            sendJson(entry.ws, { type: 'host:force-mute' });
            updatedPeers.push(entry.info);
          }
        }
        if (updatedPeers.length > 0) {
          broadcastRoom(activeRoom, { type: 'peers:updated', peers: updatedPeers });
        }
        break;
      }

      case 'host:mute-peer': {
        if (!isHost) break;
        const target = activeRoom.peers.get(msg.targetPeerId);
        if (target) {
          target.info.audioOn = false;
          target.info.speaking = false;
          sendJson(target.ws, { type: 'host:force-mute' });
          broadcastRoom(activeRoom, { type: 'peer:updated', peer: target.info });
        }
        break;
      }

      case 'host:set-peer-media': {
        if (!isHost) break;
        const target = activeRoom.peers.get(msg.targetPeerId);
        if (target) {
          const payload = { type: 'host:set-media', byHost: senderEntry.info.name };
          if (typeof msg.audioOn === 'boolean') {
            payload.audioOn = msg.audioOn;
            target.info.audioOn = msg.audioOn;
            if (!msg.audioOn) target.info.speaking = false;
          }
          if (typeof msg.videoOn === 'boolean') {
            payload.videoOn = msg.videoOn;
            target.info.videoOn = msg.videoOn;
          }
          sendJson(target.ws, payload);
          broadcastRoom(activeRoom, { type: 'peer:updated', peer: target.info });
        }
        break;
      }

      case 'host:remove': {
        if (!isHost) break;
        const target = activeRoom.peers.get(msg.targetPeerId);
        if (target && msg.targetPeerId !== activePeerId) {
          removePeerSubscriptions(activeRoom, msg.targetPeerId);
          activeRoom.peers.delete(msg.targetPeerId);
          sendJson(target.ws, { type: 'room:rejected', reason: 'Removed from session by host.' });
          broadcastRoom(activeRoom, { type: 'peer:left', peerId: msg.targetPeerId });
          const modeChanged = recomputeRoomRelayMode(activeRoom);
          if (modeChanged) {
            broadcastRoom(activeRoom, {
              type: 'room:mode',
              relayMode: activeRoom.relayMode,
              participantCount: activeRoom.peers.size,
              maxParticipants: MAX_ROOM_PARTICIPANTS,
            });
          }
        }
        break;
      }

      case 'host:spotlight': {
        if (!isHost) break;
        activeRoom.spotlightPeerId = msg.targetPeerId || null;
        broadcastRoom(activeRoom, {
          type: 'room:settings',
          spotlightPeerId: activeRoom.spotlightPeerId,
          locked: activeRoom.locked,
          waitingRoomEnabled: activeRoom.waitingRoomEnabled,
          recording: activeRoom.recording,
        });
        break;
      }

      case 'host:lock': {
        if (!isHost) break;
        activeRoom.locked = Boolean(msg.locked);
        broadcastRoom(activeRoom, {
          type: 'room:settings',
          spotlightPeerId: activeRoom.spotlightPeerId,
          locked: activeRoom.locked,
          waitingRoomEnabled: activeRoom.waitingRoomEnabled,
          recording: activeRoom.recording,
        });
        break;
      }

      case 'host:waiting-room': {
        if (!isHost) break;
        activeRoom.waitingRoomEnabled = Boolean(msg.enabled);
        broadcastRoom(activeRoom, {
          type: 'room:settings',
          spotlightPeerId: activeRoom.spotlightPeerId,
          locked: activeRoom.locked,
          waitingRoomEnabled: activeRoom.waitingRoomEnabled,
          recording: activeRoom.recording,
        });
        break;
      }

      case 'host:recording': {
        if (!isHost) break;
        activeRoom.recording = Boolean(msg.recording);
        broadcastRoom(activeRoom, {
          type: 'room:settings',
          spotlightPeerId: activeRoom.spotlightPeerId,
          locked: activeRoom.locked,
          waitingRoomEnabled: activeRoom.waitingRoomEnabled,
          recording: activeRoom.recording,
        });
        break;
      }

      case 'host:end': {
        if (!isHost) break;
        broadcastRoom(activeRoom, { type: 'room:ended', reason: 'Class ended by the teacher.' });
        for (const w of activeRoom.waiting.values()) {
          sendJson(w.ws, { type: 'room:ended', reason: 'Class ended by the teacher.' });
        }
        liveRooms.delete(activeRoom.code);
        activeRoom = null;
        break;
      }

      default:
        break;
    }
  });

  ws.on('close', () => {
    if (!activeRoom || !activePeerId) return;
    if (activeRoom.peers.has(activePeerId)) {
      removePeerSubscriptions(activeRoom, activePeerId);
    }
    const wasAdmitted = activeRoom.peers.delete(activePeerId);
    const wasWaiting = activeRoom.waiting.delete(activePeerId);

    if (wasAdmitted) {
      if (activeRoom.spotlightPeerId === activePeerId) {
        activeRoom.spotlightPeerId = null;
      }
      broadcastRoom(activeRoom, { type: 'peer:left', peerId: activePeerId });
      const modeChanged = recomputeRoomRelayMode(activeRoom);
      if (modeChanged) {
        broadcastRoom(activeRoom, {
          type: 'room:mode',
          relayMode: activeRoom.relayMode,
          participantCount: activeRoom.peers.size,
          maxParticipants: MAX_ROOM_PARTICIPANTS,
        });
      }
    }
    if (wasWaiting) {
      broadcastHosts(activeRoom, {
        type: 'waiting:update',
        waiting: Array.from(activeRoom.waiting.values()).map((w) => w.info),
      });
    }
  });
});

// Keep WebSocket connections healthy
const heartbeatInterval = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) {
      ws.terminate();
      return;
    }
    ws.isAlive = false;
    ws.ping();
  });
}, 25000);

wss.on('close', () => clearInterval(heartbeatInterval));

server.listen(PORT, HOST, () => {
  console.log(`S+ English Academy server + live classroom WS running at http://${HOST}:${PORT}`);
});
