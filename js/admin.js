import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const config = window.SPLUS_SUPABASE_CONFIG || {
  url: "https://awhcmgyoldepoghxmtfs.supabase.co",
  publishableKey: "sb_publishable_z0XE84bwp4vKDoZ0jAIuHw_dLhUd6jE"
};

let supabase = null;
try {
  if (config.url && config.publishableKey) {
    supabase = createClient(config.url, config.publishableKey);
  }
} catch (e) {
  console.warn("Supabase init warning:", e);
}

// Default Seed Data
const DEFAULT_WORKSPACE_DATA = {
  active_nav: "overview",
  kronos_week: {
    mon: [
      { id: "sess-1", time: "09:00", student: "Sara B.", program: "Business English", teacher: "Chihab", status: "Confirmed" },
      { id: "sess-2", time: "14:00", student: "Omar K.", program: "Exam Preparation", teacher: "Chihab", status: "Confirmed" }
    ],
    tue: [
      { id: "sess-3", time: "09:00", student: "Sara B.", program: "Business English", teacher: "Chihab", status: "Confirmed" },
      { id: "sess-4", time: "11:30", student: "Exam Prep group", program: "Exam Preparation", teacher: "Chihab", status: "Confirmed" },
      { id: "sess-5", time: "14:00", student: "Omar K.", program: "Private Tutoring", teacher: "Chihab", status: "Pending" },
      { id: "sess-6", time: "17:00", student: "Lina M.", program: "Day-to-Day English", teacher: "Chihab", status: "Confirmed" }
    ],
    wed: [
      { id: "sess-7", time: "09:00", student: "Sara B.", program: "Business English", teacher: "Chihab", status: "Confirmed" },
      { id: "sess-8", time: "15:00", student: "Youssef A.", program: "Private Tutoring", teacher: "Chihab", status: "Confirmed" }
    ],
    thu: [
      { id: "sess-9", time: "11:30", student: "Exam Prep group", program: "Exam Preparation", teacher: "Chihab", status: "Confirmed" },
      { id: "sess-10", time: "17:00", student: "Lina M.", program: "Day-to-Day English", teacher: "Chihab", status: "Confirmed" }
    ],
    fri: [
      { id: "sess-11", time: "10:00", student: "Hana R.", program: "Business English", teacher: "Chihab", status: "Confirmed" },
      { id: "sess-12", time: "16:00", student: "Adam A.", program: "Exam Preparation", teacher: "Chihab", status: "Confirmed" }
    ]
  },
  genius_lessons: [
    { id: "les-1", title: "Writing Business Emails", level: "B1", program: "Business English", duration: "45 min" },
    { id: "les-2", title: "Meeting Vocabulary", level: "B2", program: "Business English", duration: "30 min" },
    { id: "les-3", title: "IELTS Speaking Part 2", level: "B2", program: "Exam Preparation", duration: "60 min" },
    { id: "les-4", title: "Ordering at a Café", level: "A2", program: "Day-to-Day English", duration: "25 min" },
    { id: "les-5", title: "Past Simple Practice", level: "A2", program: "Day-to-Day English", duration: "20 min" }
  ],
  genius_courses: [
    {
      id: "crs-1",
      title: "Business English Essentials",
      level: "B1",
      program: "Business English",
      description: "Complete workplace communication pack covering emails, meetings, and client follow-ups.",
      lessons: [
        { id: "cl-1", title: "Module 1: Formal Email Structure", duration: "45 min", notes: "Subject lines, openings, polite requests, and sign-offs." },
        { id: "cl-2", title: "Module 2: Running Effective Meetings", duration: "45 min", notes: "Agenda setting, agreeing/disagreeing politely, action items." }
      ],
      exercises: [
        { id: "ce-1", type: "Writing Prompt", prompt: "Write a 120-word follow-up email to a client summarizing yesterday's meeting.", answer: "Include greeting, 3 action items, and clear deadline." },
        { id: "ce-2", type: "Multiple Choice", prompt: "Which closing is most appropriate for a formal client email?", answer: "A) Best regards,  B) See ya!  C) Later  -> Answer: A" }
      ]
    }
  ],
  learner_dispatches: [],
  era_invoices: [
    {
      id: "INV-0042",
      custNo: "C-000017",
      name: "Sara B.",
      program: "Business English",
      mad: 800,
      due: "12 Nov",
      status: "Overdue",
      statusClass: "overdue",
      address: "14 Example Street, Casablanca",
      phone: "+212 600 000 000",
      email: "sara@example.com",
      reminders: ["Due-date reminder, sent 9 Nov", "Overdue notice, scheduled 13 Nov"]
    },
    {
      id: "INV-0045",
      custNo: "C-000021",
      name: "Omar K.",
      program: "Exam Preparation",
      mad: 500,
      due: "19 Nov",
      status: "Sent",
      statusClass: "sent",
      address: "28 Bd d'Anfa, Casablanca",
      phone: "+212 611 111 111",
      email: "omar@example.com",
      reminders: ["Due-date reminder scheduled 17 Nov"]
    },
    {
      id: "INV-0047",
      custNo: "C-000024",
      name: "Lina M.",
      program: "Day-to-Day English",
      mad: 600,
      due: "22 Nov",
      status: "Sent",
      statusClass: "sent",
      address: "5 Rue Victor Hugo, Rabat",
      phone: "+212 622 222 222",
      email: "lina@example.com",
      reminders: ["Invoice sent on issue"]
    },
    {
      id: "INV-0044",
      custNo: "C-000019",
      name: "Youssef A.",
      program: "Private Tutoring",
      mad: 350,
      due: "10 Nov",
      status: "Paid",
      statusClass: "paid",
      address: "87 Avenue Hassan II, Casablanca",
      phone: "+212 633 333 333",
      email: "youssef@example.com",
      reminders: ["Paid via Bank Transfer"]
    },
    {
      id: "INV-0043",
      custNo: "C-000018",
      name: "Hana R.",
      program: "Business English",
      mad: 800,
      due: "8 Nov",
      status: "Paid",
      statusClass: "paid",
      address: "12 Rue de Fès, Marrakech",
      phone: "+212 644 444 444",
      email: "hana@example.com",
      reminders: ["Receipt sent 8 Nov"]
    },
    {
      id: "INV-0041",
      custNo: "C-000015",
      name: "Adam A.",
      program: "Exam Preparation",
      mad: 500,
      due: "5 Nov",
      status: "Paid",
      statusClass: "paid",
      address: "3 Rue Zerktouni, Casablanca",
      phone: "+212 655 555 555",
      email: "adam@example.com",
      reminders: ["Paid via Cash receipt"]
    }
  ],
  customers: [
    { custNo: "C-000017", name: "Sara B.", email: "sara@example.com", phone: "+212 600 000 000", city: "Casablanca", status: "Active" },
    { custNo: "C-000021", name: "Omar K.", email: "omar@example.com", phone: "+212 611 111 111", city: "Casablanca", status: "Active" },
    { custNo: "C-000024", name: "Lina M.", email: "lina@example.com", phone: "+212 622 222 222", city: "Rabat", status: "Active" },
    { custNo: "C-000019", name: "Youssef A.", email: "youssef@example.com", phone: "+212 633 333 333", city: "Casablanca", status: "Active" },
    { custNo: "C-000018", name: "Hana R.", email: "hana@example.com", phone: "+212 644 444 444", city: "Marrakech", status: "Active" },
    { custNo: "C-000015", name: "Adam A.", email: "adam@example.com", phone: "+212 655 555 555", city: "Casablanca", status: "Active" }
  ],
  notifications: [
    { target: "Sara B.", channel: "Email", topic: "Invoice INV-0042 Overdue", scheduled: "13 Nov 2026, 09:00", attempts: 1, status: "Sent" },
    { target: "Omar K.", channel: "WhatsApp", topic: "Session Reminder (14:00)", scheduled: "17 Nov 2026, 08:30", attempts: 1, status: "Sent" },
    { target: "Lina M.", channel: "In-app", topic: "New Lesson: Writing Business Emails", scheduled: "17 Nov 2026, 10:00", attempts: 1, status: "Delivered" }
  ],
  student_applications: [
    { id: "stu-sample-1", name: "Fatima E.", email: "fatima@example.com", phone: "+212 670 123 456", program: "Business English", level: "B1", status: "Under Review", submitted: "15 Nov 2026" },
    { id: "stu-sample-2", name: "Karim Z.", email: "karim@example.com", phone: "+212 661 987 654", program: "Exam Preparation", level: "B2", status: "Approved", submitted: "14 Nov 2026" },
    { id: "stu-sample-3", name: "Nour H.", email: "nour@example.com", phone: "+212 652 334 455", program: "Day-to-Day English", level: "A2", status: "Contacted", submitted: "12 Nov 2026" }
  ],
  teacher_applications: [
    { id: "tea-sample-1", name: "David M.", email: "david@example.com", phone: "+44 7700 900077", country: "United Kingdom", spec: "CELTA Certified / IELTS", status: "Interviewed", submitted: "10 Nov 2026" },
    { id: "tea-sample-2", name: "Sophie L.", email: "sophie@example.com", phone: "+33 612 345 678", country: "France", spec: "Business Communication & TOEFL", status: "Under Review", submitted: "13 Nov 2026" }
  ],
  class_slots: [
    { program: "Business English (Evening)", starts: "18:00", ends: "19:30", capacity: "8 / 10", status: "Active" },
    { program: "IELTS Exam Preparation", starts: "11:30", ends: "13:00", capacity: "6 / 6 (Full)", status: "Full" },
    { program: "Day-to-Day English A2", starts: "17:00", ends: "18:30", capacity: "4 / 10", status: "Active" }
  ],
  newsletter_subscribers: [
    { email: "subscriber.one@example.com", date: "16 Nov 2026", status: "Active" },
    { email: "learning.pro@example.com", date: "14 Nov 2026", status: "Active" }
  ]
};

// State Store loaded from localStorage
const STORAGE_KEY = "splus_workspace_store_v1";

function loadWorkspaceState() {
  let state = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.kronos_week && parsed.era_invoices) {
        state = parsed;
      }
    }
  } catch (e) {
    console.warn("Storage parse error:", e);
  }
  if (!state) {
    state = JSON.parse(JSON.stringify(DEFAULT_WORKSPACE_DATA));
  }
  // Ensure IDs exist on applications and bookings
  (state.student_applications || []).forEach((app, i) => {
    if (!app.id) app.id = `stu-${i}-${Date.now()}`;
  });
  (state.teacher_applications || []).forEach((app, i) => {
    if (!app.id) app.id = `tea-${i}-${Date.now()}`;
  });
  // Ensure Genius Courses & Learner Dispatches exist for older stored states
  if (!Array.isArray(state.genius_courses)) {
    state.genius_courses = JSON.parse(JSON.stringify(DEFAULT_WORKSPACE_DATA.genius_courses));
  }
  if (!Array.isArray(state.learner_dispatches)) {
    state.learner_dispatches = [];
  }
  return state;
}

let APP_STATE = loadWorkspaceState();

function saveWorkspaceState() {
  try {
    // Bound collections to prevent QuotaExceededError under extreme volume
    const MAX_ITEMS = 500;
    ['student_applications', 'teacher_applications', 'booking_requests', 'era_invoices', 'notifications'].forEach(key => {
      if (Array.isArray(APP_STATE[key]) && APP_STATE[key].length > MAX_ITEMS) {
        APP_STATE[key] = APP_STATE[key].slice(0, MAX_ITEMS);
      }
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(APP_STATE));
  } catch (e) {
    console.error("Save state error, attempting aggressive pruning:", e);
    try {
      ['student_applications', 'teacher_applications', 'booking_requests', 'era_invoices', 'notifications'].forEach(key => {
        if (Array.isArray(APP_STATE[key])) {
          APP_STATE[key] = APP_STATE[key].slice(0, 100);
        }
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(APP_STATE));
    } catch (err2) {
      console.error("Critical storage error:", err2);
    }
  }
}

// Global Selections
let selectedGeniusLesson = APP_STATE.genius_lessons[0] || null;
let selectedGeniusCourse = APP_STATE.genius_courses[0] || null;
let activeGeniusTab = "lessons";
let geniusLevelFilter = "ALL";
let geniusSearchQuery = "";
let draftLessonExercises = [];
let draftLessonAttachment = null;
let draftLessonVideo = null;
let selectedEraInvoice = APP_STATE.era_invoices[0] || null;
let editingSessionContext = null;

// IndexedDB Media Layer (Blobs for Videos, PDFs, Images, HTML, Markdown)
const GENIUS_MEDIA_DB = "splus_genius_media_v1";
const GENIUS_MEDIA_STORE = "assets";
const MEDIA_CACHE = new Map();
const BLOB_URL_CACHE = new Map();

function openGeniusMediaDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("IndexedDB not supported"));
      return;
    }
    const req = indexedDB.open(GENIUS_MEDIA_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(GENIUS_MEDIA_STORE)) {
        db.createObjectStore(GENIUS_MEDIA_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveMediaAsset(id, blob, meta = {}) {
  MEDIA_CACHE.set(id, { id, blob, ...meta });
  if (BLOB_URL_CACHE.has(id)) {
    try { URL.revokeObjectURL(BLOB_URL_CACHE.get(id)); } catch (_) {}
    BLOB_URL_CACHE.delete(id);
  }
  if (blob instanceof Blob) {
    BLOB_URL_CACHE.set(id, URL.createObjectURL(blob));
  }
  try {
    const db = await openGeniusMediaDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(GENIUS_MEDIA_STORE, "readwrite");
      tx.objectStore(GENIUS_MEDIA_STORE).put({ id, blob, ...meta });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("IndexedDB saveMediaAsset fallback:", err);
  }
  return id;
}

async function hydrateAllMediaAssets() {
  try {
    const db = await openGeniusMediaDB();
    const all = await new Promise((resolve, reject) => {
      const tx = db.transaction(GENIUS_MEDIA_STORE, "readonly");
      const req = tx.objectStore(GENIUS_MEDIA_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    all.forEach(item => {
      if (item && item.id) {
        MEDIA_CACHE.set(item.id, item);
        if (item.blob instanceof Blob && !BLOB_URL_CACHE.has(item.id)) {
          BLOB_URL_CACHE.set(item.id, URL.createObjectURL(item.blob));
        }
      }
    });
  } catch (err) {
    console.warn("hydrateAllMediaAssets warning:", err);
  }
}

function getMediaAssetUrl(mediaId) {
  if (!mediaId) return "";
  if (BLOB_URL_CACHE.has(mediaId)) return BLOB_URL_CACHE.get(mediaId);
  const item = MEDIA_CACHE.get(mediaId);
  if (item && item.blob instanceof Blob) {
    const url = URL.createObjectURL(item.blob);
    BLOB_URL_CACHE.set(mediaId, url);
    return url;
  }
  return item?.dataUrl || "";
}

function getMediaAssetRecord(mediaId) {
  return mediaId ? (MEDIA_CACHE.get(mediaId) || null) : null;
}

function pauseAllGeniusVideos() {
  document.querySelectorAll("video").forEach(v => {
    try { v.pause(); } catch (_) {}
  });
}

// Interactive Player & Lightbox State
const PLAYER_STATE = {
  sourceKey: "",
  steps: [],
  stepIndex: 0,
  xp: 0,
  streak: 0,
  bestStreak: 0,
  quizTotal: 0,
  quizCorrect: 0,
  stepCompleted: false,
  timerSeconds: 45,
  timerInterval: null,
  timerRunning: false,
  scramblePicked: []
};

const LIGHTBOX_STATE = {
  title: "",
  pages: [],
  index: 0
};

const FUN_ACTIVITY_EXAMPLES = {
  "Multiple Choice": {
    prompt: "Which phrase is most natural for opening a client update email?",
    answer: "A) I'm writing to share a quick update on...  B) Give me your attention now  C) Here is stuff  -> Answer: A"
  },
  "Fill in the Blank": {
    prompt: "Could you please ___ the attached proposal before Friday's call?",
    answer: "review | ignore | delete | forget -> Answer: review"
  },
  "Word Scramble": {
    prompt: "Arrange the words into a polite meeting request:",
    answer: "Could we schedule a quick call tomorrow morning?"
  },
  "Flashcard Flip": {
    prompt: "Touch base (Business Idiom)",
    answer: "To briefly contact or reconnect with someone to share an update or check progress."
  },
  "Speaking Task": {
    prompt: "Deliver a 45-second pitch introducing your current role and one key project.",
    answer: "Key phrases: Currently I lead... | My main focus is... | The biggest impact so far..."
  },
  "Writing Prompt": {
    prompt: "Write a 3-sentence follow-up thanking a client for their time and confirming next steps.",
    answer: "Tip: Thank them specifically, state 1-2 action items, and propose a clear date."
  }
};

const GENIUS_TEMPLATES = {
  "tpl-speaking": {
    title: "Speaking Confidence Quest",
    level: "B1",
    program: "Speaking & Fluency",
    themeColor: "teal",
    description: "Build natural fluency through 3D idioms flashcards, timed 45-second speaking sprints, and debate challenges.",
    lessons: [
      { id: "tpl-s-1", title: "Module 1: Breaking Hesitation & Buying Time", duration: "30 min", notes: "Use natural fillers like 'That's a great question...' and 'From my perspective...' to sound calm and fluent." },
      { id: "tpl-s-2", title: "Module 2: Structuring Opinions (PREP Method)", duration: "35 min", notes: "Point → Reason → Example → Point. Organize any answer in 10 seconds." }
    ],
    exercises: [
      { id: "tpl-sx-1", type: "Flashcard Flip", prompt: "Off the top of my head", answer: "Without needing time to check notes or think deeply; spontaneously." },
      { id: "tpl-sx-2", type: "Speaking Task", prompt: "Speak for 45 seconds on: Should remote work be the default for tech teams?", answer: "Use: From my perspective | For instance | On the other hand" },
      { id: "tpl-sx-3", type: "Multiple Choice", prompt: "Which transition best introduces a contrasting viewpoint politely?", answer: "A) You're wrong  B) Having said that, I also see...  C) Whatever  -> Answer: B" }
    ]
  },
  "tpl-grammar": {
    title: "Grammar Arcade: Past & Storytelling",
    level: "A2",
    program: "Day-to-Day English",
    themeColor: "amber",
    description: "Master Past Simple vs. Past Continuous through interactive word scrambles, blank tiles, and quick quizzes.",
    lessons: [
      { id: "tpl-g-1", title: "Module 1: Setting the Scene vs. Main Action", duration: "25 min", notes: "Use Past Continuous (was/were + -ing) for background actions and Past Simple for sudden events." }
    ],
    exercises: [
      { id: "tpl-gx-1", type: "Word Scramble", prompt: "Build the storytelling sentence:", answer: "I was walking home when it started to rain." },
      { id: "tpl-gx-2", type: "Fill in the Blank", prompt: "While she ___ dinner, the phone rang.", answer: "was cooking | cooked | cooks | cooking -> Answer: was cooking" },
      { id: "tpl-gx-3", type: "Multiple Choice", prompt: "Which sentence uses the irregular past form correctly?", answer: "A) We goed to Paris  B) We went to Paris  C) We going to Paris  -> Answer: B" }
    ]
  },
  "tpl-exec": {
    title: "Executive Pitch & Meetings",
    level: "B2",
    program: "Business English",
    themeColor: "rose",
    description: "High-impact leadership communication: roleplay phrases, executive idioms, and rapid follow-up email sprints.",
    lessons: [
      { id: "tpl-e-1", title: "Module 1: Opening & Steering Executive Meetings", duration: "40 min", notes: "Frame the agenda clearly, invite stakeholder input, and keep discussions outcome-driven." }
    ],
    exercises: [
      { id: "tpl-ex-1", type: "Flashcard Flip", prompt: "Move the needle", answer: "To make a noticeable, measurable difference in results or performance." },
      { id: "tpl-ex-2", type: "Fill in the Blank", prompt: "Let's ___ the key takeaways before we wrap up.", answer: "recap | delay | avoid | cancel -> Answer: recap" },
      { id: "tpl-ex-3", type: "Writing Prompt", prompt: "Draft a crisp 40-word executive summary proposing a Q2 pilot launch.", answer: "Include objective, timeline, and expected ROI." }
    ]
  }
};

// Kronos Calendar State & Multi-Date Scroll Engine
let kronosAnchorDate = new Date();
function getTodayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
const TODAY_ISO = getTodayISO();

const LEGACY_DAY_MAP = {
  "2026-11-16": "mon",
  "2026-11-17": "tue",
  "2026-11-18": "wed",
  "2026-11-19": "thu",
  "2026-11-20": "fri",
  "2026-11-21": "sat",
  "2026-11-22": "sun"
};

function getSessionsForDate(dateISO) {
  let list = APP_STATE.kronos_week[dateISO];
  if (Array.isArray(list) && list.length > 0) return list;
  const legacyKey = LEGACY_DAY_MAP[dateISO];
  if (legacyKey && Array.isArray(APP_STATE.kronos_week[legacyKey])) {
    return APP_STATE.kronos_week[legacyKey];
  }
  return list || [];
}

function findSessionAndBucket(id) {
  for (const key of Object.keys(APP_STATE.kronos_week)) {
    const list = APP_STATE.kronos_week[key];
    if (Array.isArray(list)) {
      const idx = list.findIndex(s => s.id === id);
      if (idx !== -1) {
        return { bucket: key, index: idx, session: list[idx] };
      }
    }
  }
  return null;
}

function scrollKronosToToday() {
  const container = document.getElementById("kronosScrollContainer");
  const todayCol = document.querySelector(".kronos-day-col.col-today");
  if (container && todayCol) {
    const containerWidth = container.clientWidth;
    container.scrollTo({
      left: todayCol.offsetLeft - (containerWidth / 2) + (todayCol.offsetWidth / 2),
      behavior: "smooth"
    });
  }
}

// DOM References
const toastEl = document.querySelector("[data-portal-message]");
const navButtons = document.querySelectorAll("[data-nav-target]");
const viewPanels = document.querySelectorAll("[data-admin-panel]");
const sampleToggles = document.querySelectorAll("[data-toggle-sample]");
const userEmailEl = document.querySelector("[data-user-email]");
const signOutBtn = document.querySelector("[data-sign-out]");

function showToast(message, type = "success") {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.className = `admin-toast-message ${type}`;
  toastEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  setTimeout(() => {
    toastEl.className = "admin-toast-message";
  }, 4000);
}

// Pagination & Search Filter State for High Volume Scaling
const PAGINATION = {
  booking_requests: { page: 1, pageSize: 8, search: "" },
  student_applications: { page: 1, pageSize: 8, search: "" },
  teacher_applications: { page: 1, pageSize: 8, search: "" },
  era_invoices: { page: 1, pageSize: 8, search: "" },
  customers: { page: 1, pageSize: 8, search: "" }
};

function renderPaginationBar(tableKey, totalItems) {
  const container = document.querySelector(`[data-pagination="${tableKey}"]`);
  if (!container) return;
  const config = PAGINATION[tableKey];
  const totalPages = Math.max(1, Math.ceil(totalItems / config.pageSize));
  if (config.page > totalPages) config.page = totalPages;

  const startItem = totalItems === 0 ? 0 : (config.page - 1) * config.pageSize + 1;
  const endItem = Math.min(totalItems, config.page * config.pageSize);

  container.innerHTML = `
    <div>Showing <strong>${startItem}–${endItem}</strong> of <strong>${totalItems}</strong> entries</div>
    <div class="table-pagination-controls">
      <button type="button" class="table-pagination-btn" data-page-action="prev" data-table="${tableKey}" ${config.page <= 1 ? "disabled" : ""}>Previous</button>
      <span style="font-weight: 600; padding: 0 4px;">Page ${config.page} / ${totalPages}</span>
      <button type="button" class="table-pagination-btn" data-page-action="next" data-table="${tableKey}" ${config.page >= totalPages ? "disabled" : ""}>Next</button>
    </div>
  `;
}

// View Switching
function switchView(targetView) {
  APP_STATE.active_nav = targetView;
  saveWorkspaceState();
  navButtons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.navTarget === targetView);
  });
  viewPanels.forEach(panel => {
    panel.hidden = panel.dataset.adminPanel !== targetView;
  });
  renderCurrentView();
  if (targetView === "kronos") {
    setTimeout(scrollKronosToToday, 60);
  }
}

function renderCurrentView() {
  calculateStats();
  renderOverview();
  renderKronos();
  renderGenius();
  renderEra();
  renderCustomers();
  renderNotifications();
  renderApplications();
  renderClassSlots();
  renderNewsletter();
}

// Calculate dynamic stats
function calculateStats() {
  const allSessions = Object.values(APP_STATE.kronos_week).flat();
  const todaySessions = getSessionsForDate(TODAY_ISO);
  const overdueInvoices = APP_STATE.era_invoices.filter(i => (i.status || "").toLowerCase() === "overdue");
  const uniqueStudents = new Set([
    ...allSessions.map(s => s.student),
    ...APP_STATE.era_invoices.map(i => i.name)
  ]).size;

  const outstandingMAD = APP_STATE.era_invoices
    .filter(i => (i.status || "").toLowerCase() !== "paid")
    .reduce((sum, i) => sum + (Number(i.mad) || 0), 0);

  const paidThisMonthMAD = APP_STATE.era_invoices
    .filter(i => (i.status || "").toLowerCase() === "paid")
    .reduce((sum, i) => sum + (Number(i.mad) || 0), 0);

  // Update Overview stats
  const statStudents = document.querySelector('[data-stat="active_students"]');
  const statOverdue = document.querySelector('[data-stat="overdue_invoices"]');
  const statToday = document.querySelector('[data-stat="sessions_today"]');
  const statLessons = document.querySelector('[data-stat="lessons_week"]');

  if (statStudents) statStudents.textContent = uniqueStudents;
  if (statOverdue) statOverdue.textContent = overdueInvoices.length;
  if (statToday) statToday.textContent = todaySessions.length;
  if (statLessons) statLessons.textContent = APP_STATE.genius_lessons.length;

  // Update Era stats
  const eraOut = document.querySelector('[data-stat="era_outstanding"]');
  const eraPaid = document.querySelector('[data-stat="era_paid_month"]');
  const eraOver = document.querySelector('[data-stat="era_overdue"]');
  const eraRem = document.querySelector('[data-stat="era_reminders"]');

  if (eraOut) eraOut.textContent = outstandingMAD.toLocaleString();
  if (eraPaid) eraPaid.textContent = paidThisMonthMAD.toLocaleString();
  if (eraOver) eraOver.textContent = overdueInvoices.length;
  if (eraRem) eraRem.textContent = APP_STATE.era_invoices.reduce((acc, i) => acc + (i.reminders ? i.reminders.length : 0), 0);
}

// RENDER: OVERVIEW
function renderOverview() {
  const sessionsTbody = document.querySelector('[data-tbody="overview_sessions"]');
  if (sessionsTbody) {
    const todaySessions = getSessionsForDate(TODAY_ISO);
    if (todaySessions.length === 0) {
      sessionsTbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--admin-muted); padding: 18px;">No sessions scheduled for today.</td></tr>`;
    } else {
      sessionsTbody.innerHTML = todaySessions.map(s => {
        const isPending = (s.status || "").toLowerCase() === "pending";
        return `
          <tr>
            <td style="font-weight: 700;">${s.time}</td>
            <td>${s.student}</td>
            <td style="color: var(--admin-muted);">${s.teacher || "Chihab"}</td>
            <td><span class="badge-pill ${isPending ? 'pending' : 'confirmed'}">${s.status}</span></td>
            <td>
              <div class="table-actions-cell">
                ${isPending ? `<button type="button" class="btn-xs btn-xs-success" data-action="approve-session" data-id="${s.id}">Approve</button>` : ''}
                <button type="button" class="btn-xs btn-xs-danger" data-action="delete-session" data-id="${s.id}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }
  }

  const invoicesTbody = document.querySelector('[data-tbody="overview_invoices"]');
  if (invoicesTbody) {
    const attentionInvoices = APP_STATE.era_invoices.filter(i => (i.status || "").toLowerCase() !== "paid");
    if (attentionInvoices.length === 0) {
      invoicesTbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--admin-muted); padding: 18px;">All invoices are settled!</td></tr>`;
    } else {
      invoicesTbody.innerHTML = attentionInvoices.map(inv => {
        const isOverdue = (inv.status || "").toLowerCase() === "overdue";
        return `
          <tr>
            <td style="font-weight: 650; color: var(--admin-primary);">${inv.id}</td>
            <td>${inv.name}</td>
            <td style="font-weight: 650;">${inv.mad}</td>
            <td><span class="badge-pill ${isOverdue ? 'overdue' : 'due'}">${inv.status}</span></td>
            <td>
              <div class="table-actions-cell">
                <button type="button" class="btn-xs btn-xs-success" data-action="pay-invoice" data-id="${inv.id}">Pay</button>
                <button type="button" class="btn-xs btn-xs-danger" data-action="delete-invoice" data-id="${inv.id}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }
  }
}

// RENDER: KRONOS SCHEDULE (Multi-Date Scrollable Extended Engine)
function renderKronos() {
  const grid = document.getElementById("kronosWeekGrid");
  if (!grid) return;

  const todayStr = TODAY_ISO;
  let pendingCount = 0;
  let totalHours = 0;

  // Generate 28 scrollable days around kronosAnchorDate (-7 days past to +20 days future)
  const daysToShow = [];
  const base = new Date(kronosAnchorDate);
  base.setHours(0, 0, 0, 0);

  for (let offset = -7; offset <= 20; offset++) {
    const d = new Date(base);
    d.setDate(base.getDate() + offset);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const iso = `${yyyy}-${mm}-${dd}`;
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    daysToShow.push({
      dateObj: d,
      iso: iso,
      dayName: dayNames[d.getDay()],
      dayNum: d.getDate(),
      monthName: monthNames[d.getMonth()],
      isToday: iso === todayStr,
      isPast: iso < todayStr
    });
  }

  // Update subtitle
  const subTitle = document.getElementById("kronosWeekSubtitle");
  if (subTitle && daysToShow.length) {
    const startD = daysToShow[0];
    const endD = daysToShow[daysToShow.length - 1];
    subTitle.textContent = `Schedule from ${startD.dayNum} ${startD.monthName} to ${endD.dayNum} ${endD.monthName} ${endD.dateObj.getFullYear()}. Browse past & upcoming dates. Past dates are view-only.`;
  }

  grid.innerHTML = daysToShow.map(dayInfo => {
    const items = getSessionsForDate(dayInfo.iso);
    const colClass = dayInfo.isToday ? "col-today" : (dayInfo.isPast ? "col-past" : "col-future");

    const sessionsHtml = items.length === 0
      ? `<div style="font-size: 11.5px; color: #94a3b8; text-align: center; padding: 24px 0;">No sessions</div>`
      : items.map(item => {
          const isPending = (item.status || "").toLowerCase() === "pending";
          if (isPending) pendingCount++;
          totalHours += 1;
          return `
            <div class="kronos-session-card ${isPending ? 'is-pending' : ''}" data-session-click="${item.id}" data-date="${dayInfo.iso}">
              <div class="kronos-card-header">
                <span class="kronos-session-time">${item.time}</span>
                <span class="badge-pill ${isPending ? 'pending' : 'confirmed'}" style="font-size: 10px; padding: 2px 7px;">${item.status}</span>
              </div>
              <div class="kronos-session-info">${item.student} · ${item.program}</div>
              <div class="kronos-card-actions">
                ${isPending ? `<button type="button" class="btn-xs btn-xs-success" data-action="approve-session" data-id="${item.id}">Approve</button>` : ''}
                <button type="button" class="btn-xs btn-xs-danger" data-action="delete-session" data-id="${item.id}">Delete</button>
              </div>
            </div>
          `;
        }).join("");

    return `
      <div class="kronos-day-col ${colClass}" data-kronos-col="${dayInfo.iso}">
        <div class="kronos-day-header">
          <span>${dayInfo.dayName} ${dayInfo.dayNum} ${dayInfo.monthName}</span>
          ${dayInfo.isToday ? `<span class="today-badge">(Today)</span>` : (dayInfo.isPast ? `<span class="badge-pill overdue" style="font-size: 10px; padding: 1px 6px;">Past</span>` : '')}
        </div>
        <div class="kronos-day-sessions" data-kronos-date="${dayInfo.iso}">
          ${sessionsHtml}
        </div>
        ${dayInfo.isPast ? `
          <button type="button" class="btn-add-session-day btn-disabled-past" disabled title="Past date — booking disabled">Booking closed</button>
        ` : `
          <button type="button" class="btn-add-session-day" data-add-to-date="${dayInfo.iso}">+ Add Session</button>
        `}
      </div>
    `;
  }).join("");

  // Update teacher hours & stats
  const hoursEl = document.querySelector("#btnApproveTimesheet")?.previousElementSibling?.previousElementSibling?.previousElementSibling?.previousElementSibling;
  const pendingTextEl = document.querySelector("#btnApproveTimesheet")?.previousElementSibling?.previousElementSibling?.previousElementSibling;
  if (hoursEl) hoursEl.textContent = `Chihab · ${(totalHours * 1.5).toFixed(1)} h scheduled`;
  if (pendingTextEl) pendingTextEl.textContent = `${pendingCount} sessions waiting for approval`;
}

// RENDER: GENIUS LESSONS, COURSE DESIGNER & DISPATCHES
function populateGeniusLearnerSelects() {
  const customers = APP_STATE.customers || [];
  const datalist = document.getElementById("geniusLearnersDatalist");
  if (datalist) {
    datalist.innerHTML = [
      `<option value="All Learners">All Learners (${customers.length})</option>`,
      ...customers.map(c => `<option value="${c.name}">${c.custNo || ""} · ${c.email || ""}</option>`)
    ].join("");
  }

  ["geniusStudentSelect", "courseSendStudentSelect"].forEach(id => {
    const input = document.getElementById(id);
    if (input && !input.value && customers[0]) {
      input.value = customers[0].name;
    }
  });
}

function switchGeniusTab(tab) {
  pauseAllGeniusVideos();
  if (PLAYER_STATE.timerInterval) {
    clearInterval(PLAYER_STATE.timerInterval);
    PLAYER_STATE.timerInterval = null;
    PLAYER_STATE.timerRunning = false;
  }
  activeGeniusTab = tab;
  document.querySelectorAll("[data-genius-tab]").forEach(btn => {
    const isActive = btn.dataset.geniusTab === tab;
    btn.classList.toggle("active", isActive);
    btn.classList.toggle("btn-admin-primary", isActive);
    btn.classList.toggle("btn-admin-outline", !isActive);
  });
  document.querySelectorAll("[data-genius-panel]").forEach(panel => {
    panel.hidden = panel.dataset.geniusPanel !== tab;
  });
  if (tab === "player") {
    populatePlayerSourceSelect();
    if (!PLAYER_STATE.steps.length) {
      loadFirstAvailablePlayerSource();
    } else {
      renderInteractivePlayer();
    }
  }
}

function escapeHtmlSafe(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDurationSeconds(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return "";
  const total = Math.round(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function parseSafeVideoUrl(rawUrl) {
  const val = String(rawUrl || "").trim();
  if (!val) return null;
  let u;
  try {
    u = new URL(val);
  } catch (_) {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.toLowerCase();

  // YouTube: watch?v=, youtu.be/, /shorts/, /embed/
  let ytId = "";
  if (host === "youtu.be") {
    ytId = u.pathname.replace(/^\/+/, "").split("/")[0];
  } else if (host === "youtube.com" || host === "www.youtube.com" || host === "m.youtube.com") {
    if (u.pathname === "/watch") {
      ytId = u.searchParams.get("v") || "";
    } else if (u.pathname.startsWith("/shorts/") || u.pathname.startsWith("/embed/")) {
      ytId = u.pathname.split("/")[2] || "";
    }
  }
  if (ytId && /^[A-Za-z0-9_-]{6,20}$/.test(ytId)) {
    return {
      sourceType: "embed",
      provider: "YouTube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}`,
      originalUrl: val,
      title: "YouTube Lesson Video"
    };
  }

  // Vimeo
  if (host === "vimeo.com" || host === "www.vimeo.com" || host === "player.vimeo.com") {
    const m = u.pathname.match(/\/(?:video\/)?(\d{5,15})/);
    if (m) {
      return {
        sourceType: "embed",
        provider: "Vimeo",
        embedUrl: `https://player.vimeo.com/video/${m[1]}`,
        originalUrl: val,
        title: "Vimeo Lesson Video"
      };
    }
  }

  // Direct HTTPS MP4 / WebM / MOV
  if (/\.(mp4|webm|mov)(\?.*)?$/i.test(u.pathname + u.search)) {
    return {
      sourceType: "url",
      provider: "Direct Video",
      url: val,
      originalUrl: val,
      title: decodeURIComponent(u.pathname.split("/").pop() || "Lesson Video")
    };
  }
  return null;
}

function renderVideoPlayerCard(video, label = "Lesson Video") {
  if (!video) return "";
  const title = escapeHtmlSafe(video.fileName || video.title || label);
  const metaParts = [];
  if (video.duration) metaParts.push(escapeHtmlSafe(video.duration));
  if (video.sizeBytes) metaParts.push(`${(video.sizeBytes / (1024 * 1024)).toFixed(1)} MB`);
  if (video.provider && !video.sizeBytes) metaParts.push(escapeHtmlSafe(video.provider));
  const metaHtml = metaParts.length ? `<span>${metaParts.join(" · ")}</span>` : "";

  let mediaHtml = "";
  if (video.sourceType === "embed" && video.embedUrl) {
    mediaHtml = `<iframe src="${escapeHtmlSafe(video.embedUrl)}" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  } else {
    const src = video.mediaId ? getMediaAssetUrl(video.mediaId) : (video.url || "");
    if (!src) {
      mediaHtml = `<div style="color:#cbd5e1;display:grid;place-items:center;height:100%;padding:20px;font-size:13px;">Video asset loading or unavailable in this browser session.</div>`;
    } else {
      mediaHtml = `<video controls playsinline preload="metadata" src="${escapeHtmlSafe(src)}"></video>`;
    }
  }

  return `
    <div class="genius-video-player-card">
      <div class="genius-video-player-header">
        <span>🎬 ${title}</span>
        ${metaHtml}
      </div>
      <div class="genius-video-frame">${mediaHtml}</div>
    </div>
  `;
}

function sanitizeImportedHtml(rawHtml) {
  const doc = new DOMParser().parseFromString(String(rawHtml || ""), "text/html");
  doc.querySelectorAll("script, object, embed, link[rel='import'], base").forEach(el => el.remove());
  doc.querySelectorAll("*").forEach(el => {
    [...el.attributes].forEach(attr => {
      const name = attr.name.toLowerCase();
      const val = (attr.value || "").trim().toLowerCase();
      if (name.startsWith("on") || val.startsWith("javascript:")) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.documentElement.outerHTML;
}

function renderMarkdownSheetHtml(rawMd) {
  const lines = String(rawMd || "").replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let inList = false;
  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) {
      if (inList) { out.push("</ul>"); inList = false; }
      return;
    }
    const esc = escapeHtmlSafe(trimmed)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`(.+?)`/g, "<code style='background:#f1f5f9;padding:2px 5px;border-radius:4px;'>$1</code>");

    if (/^###\s+/.test(trimmed)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h3>${esc.replace(/^###\s+/, "")}</h3>`);
    } else if (/^##\s+/.test(trimmed)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h2>${esc.replace(/^##\s+/, "")}</h2>`);
    } else if (/^#\s+/.test(trimmed)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<h1>${esc.replace(/^#\s+/, "")}</h1>`);
    } else if (/^[-*•]\s+/.test(trimmed)) {
      if (!inList) { out.push("<ul style='padding-left:20px;margin:8px 0;'>"); inList = true; }
      out.push(`<li>${esc.replace(/^[-*•]\s+/, "")}</li>`);
    } else if (/^>\s+/.test(trimmed)) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<blockquote style='margin:8px 0;padding:8px 12px;border-left:3px solid var(--admin-primary);background:#f8fafc;'>${esc.replace(/^>\s+/, "")}</blockquote>`);
    } else {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<p style='margin:6px 0;'>${esc}</p>`);
    }
  });
  if (inList) out.push("</ul>");
  return `<div class="genius-md-sheet">${out.join("")}</div>`;
}

function renderFaithfulMaterialViewer(attachment, viewerId = "mat-viewer") {
  if (!attachment) return "";
  const kind = attachment.kind || "pages";

  if (kind === "html") {
    const rec = attachment.mediaId ? getMediaAssetRecord(attachment.mediaId) : null;
    const htmlContent = rec?.textContent || attachment.htmlContent || "<p>HTML worksheet attached.</p>";
    return `
      <div class="genius-material-viewer">
        <div class="genius-material-toolbar">
          <strong style="font-size:12.5px;">📄 ${escapeHtmlSafe(attachment.fileName || "HTML Worksheet")}</strong>
          <span class="genius-mini-badge material">Faithful HTML</span>
        </div>
        <iframe sandbox="" srcdoc="${escapeHtmlSafe(htmlContent)}" style="width:100%;height:420px;border:0;background:#fff;"></iframe>
      </div>
    `;
  }

  if (kind === "markdown") {
    const rec = attachment.mediaId ? getMediaAssetRecord(attachment.mediaId) : null;
    const rawMd = rec?.textContent || attachment.textContent || "";
    return `
      <div class="genius-material-viewer">
        <div class="genius-material-toolbar">
          <strong style="font-size:12.5px;">📝 ${escapeHtmlSafe(attachment.fileName || "Lesson Sheet")}</strong>
          <span class="genius-mini-badge material">Formatted Sheet</span>
        </div>
        ${renderMarkdownSheetHtml(rawMd)}
      </div>
    `;
  }

  if (kind === "pdf-fallback" && attachment.pdfMediaId) {
    const pdfUrl = getMediaAssetUrl(attachment.pdfMediaId);
    return `
      <div class="genius-material-viewer">
        <div class="genius-material-toolbar">
          <strong style="font-size:12.5px;">📕 ${escapeHtmlSafe(attachment.fileName || "PDF Document")}</strong>
          <span class="genius-mini-badge material">Native PDF</span>
        </div>
        ${pdfUrl ? `<embed src="${escapeHtmlSafe(pdfUrl)}" type="application/pdf" style="width:100%;height:440px;">` : `<div style="padding:20px;color:var(--admin-muted);">PDF unavailable in this session.</div>`}
      </div>
    `;
  }

  // Multi-page PDF canvas / Image deck
  const pageIds = Array.isArray(attachment.pageMediaIds) ? attachment.pageMediaIds : [];
  const urls = pageIds.map(id => getMediaAssetUrl(id)).filter(Boolean);
  if (urls.length === 0) {
    return `<div style="padding:12px;background:#f8fafc;border:1px solid var(--admin-border);border-radius:10px;font-size:12.5px;color:var(--admin-muted);">📎 Attached material: ${escapeHtmlSafe(attachment.fileName || "Book pages")} (${pageIds.length} page(s))</div>`;
  }

  const thumbsHtml = urls.length > 1 ? `
    <div class="genius-material-thumbs">
      ${urls.map((u, i) => `<img src="${escapeHtmlSafe(u)}" class="genius-material-thumb ${i === 0 ? "active" : ""}" data-viewer-jump="${viewerId}" data-page-idx="${i}" alt="Page ${i + 1}">`).join("")}
    </div>
  ` : "";

  return `
    <div class="genius-material-viewer" data-material-viewer="${viewerId}" data-pages='${escapeHtmlSafe(JSON.stringify(urls))}' data-title="${escapeHtmlSafe(attachment.fileName || "Material")}" data-current-page="0">
      <div class="genius-material-toolbar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:12.5px;">📖 ${escapeHtmlSafe(attachment.fileName || "Faithful Material")}</strong>
          <span class="genius-mini-badge material" data-viewer-counter>Page 1 of ${urls.length}</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          ${urls.length > 1 ? `<button type="button" class="btn-xs btn-xs-outline" data-viewer-prev="${viewerId}">← Prev</button><button type="button" class="btn-xs btn-xs-outline" data-viewer-next="${viewerId}">Next →</button>` : ""}
          <button type="button" class="btn-xs btn-xs-outline" data-viewer-zoom="${viewerId}">🔍 Zoom</button>
          <button type="button" class="btn-xs btn-xs-primary" data-viewer-lightbox="${viewerId}">⛶ Fullscreen</button>
        </div>
      </div>
      <div class="genius-material-canvas-wrap" data-viewer-wrap>
        <img src="${escapeHtmlSafe(urls[0])}" data-viewer-img alt="Material page 1">
      </div>
      ${thumbsHtml}
    </div>
  `;
}

function renderGeniusKpis() {
  const lessons = APP_STATE.genius_lessons || [];
  const courses = APP_STATE.genius_courses || [];
  const dispatches = APP_STATE.learner_dispatches || [];

  const totalModules = courses.reduce((s, c) => s + (c.lessons || []).length, 0);
  const lessonEx = lessons.reduce((s, l) => s + (l.exercises || []).length, 0);
  const courseEx = courses.reduce((s, c) => s + (c.exercises || []).length, 0);

  const levels = [...new Set(lessons.map(l => l.level).filter(Boolean))].sort();
  const levelSpan = levels.length ? `CEFR ${levels[0]}${levels.length > 1 ? `–${levels[levels.length - 1]}` : ""}` : "No lessons yet";

  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setTxt("kpiLessonsCount", lessons.length);
  setTxt("kpiLessonsSpan", levelSpan);
  setTxt("kpiCoursesCount", courses.length);
  setTxt("kpiCoursesSpan", `${totalModules} modules · ${courseEx} activities`);
  setTxt("kpiActivitiesCount", lessonEx + courseEx);
  setTxt("kpiActivitiesSpan", "Across lessons & courses");
  setTxt("kpiDispatchesCount", dispatches.length);
  setTxt("kpiDispatchesSpan", "Dispatched lessons & courses");

  setTxt("badgeTabLessons", lessons.length);
  setTxt("badgeTabCourses", courses.length);
  setTxt("badgeTabDispatches", dispatches.length);
}

function renderGenius() {
  populateGeniusLearnerSelects();
  renderGeniusKpis();
  renderGeniusLibrary();
  updateGeniusSelection(true);
  renderGeniusCourses();
  renderGeniusDispatches();
  if (activeGeniusTab === "player") {
    populatePlayerSourceSelect();
  }
}

function renderGeniusLibrary() {
  const grid = document.getElementById("geniusLessonsGrid");
  if (!grid) return;

  let list = APP_STATE.genius_lessons || [];
  if (geniusLevelFilter !== "ALL") {
    list = list.filter(l => (l.level || "").toUpperCase() === geniusLevelFilter);
  }
  if (geniusSearchQuery.trim()) {
    const q = geniusSearchQuery.trim().toLowerCase();
    list = list.filter(l =>
      (l.title || "").toLowerCase().includes(q) ||
      (l.program || "").toLowerCase().includes(q) ||
      (l.notes || "").toLowerCase().includes(q)
    );
  }

  if (list.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--admin-muted);padding:28px;">No matching lessons found. Click "New Lesson / Import Material" to create one.</div>`;
    return;
  }

  grid.innerHTML = list.map(lesson => {
    const isSelected = selectedGeniusLesson && selectedGeniusLesson.id === lesson.id;
    const exCount = Array.isArray(lesson.exercises) ? lesson.exercises.length : 0;
    const hasMaterial = Boolean(lesson.attachment);
    const hasVideo = Boolean(lesson.video);
    const videoDur = lesson.video?.duration ? ` · ${escapeHtmlSafe(lesson.video.duration)}` : "";

    return `
      <div class="genius-lesson-card ${isSelected ? "is-selected" : ""}" data-lesson-id="${lesson.id}">
        <div>
          <div class="genius-lesson-card-head">
            <h3 class="genius-lesson-card-title">${escapeHtmlSafe(lesson.title)}</h3>
            <span class="badge-pill sent">${escapeHtmlSafe(lesson.level || "B1")}</span>
          </div>
          <div style="font-size:12px;color:var(--admin-muted);margin-top:4px;">${escapeHtmlSafe(lesson.program || "English")} · ${escapeHtmlSafe(lesson.duration || "45 min")}</div>
          <div class="genius-lesson-badges">
            ${exCount > 0 ? `<span class="genius-mini-badge">${exCount} activit${exCount === 1 ? "y" : "ies"}</span>` : ""}
            ${hasMaterial ? `<span class="genius-mini-badge material">📖 Faithful Material</span>` : ""}
            ${hasVideo ? `<span class="genius-mini-badge video">🎬 Video${videoDur}</span>` : ""}
          </div>
          ${lesson.notes ? `<div class="genius-lesson-excerpt" style="margin-top:8px;">${escapeHtmlSafe(lesson.notes)}</div>` : ""}
        </div>
        <div class="genius-lesson-card-actions">
          <button type="button" class="btn-xs btn-xs-primary" data-action="select-lesson" data-id="${lesson.id}">Select</button>
          <button type="button" class="btn-xs btn-xs-outline" data-action="play-lesson" data-id="${lesson.id}">▶ Play</button>
          <button type="button" class="btn-xs btn-xs-danger" data-action="delete-lesson" data-id="${lesson.id}" style="margin-left:auto;">Delete</button>
        </div>
      </div>
    `;
  }).join("");
}

function updateGeniusSelection(syncInput = false) {
  const titleEl = document.getElementById("geniusSelectedLessonTitle");
  const nameInput = document.getElementById("geniusPushLessonName");
  const previewTitle = document.getElementById("geniusPreviewTitle");
  const previewMeta = document.getElementById("geniusPreviewMeta");
  const dueDateInput = document.getElementById("geniusDueDate");

  if (syncInput && nameInput && selectedGeniusLesson) {
    nameInput.value = selectedGeniusLesson.title;
  }

  const typedTitle = nameInput ? nameInput.value.trim() : "";
  const effectiveTitle = typedTitle || (selectedGeniusLesson ? selectedGeniusLesson.title : "");
  const dueVal = dueDateInput ? dueDateInput.value : "Fri 20 Nov";

  if (effectiveTitle) {
    if (titleEl) titleEl.textContent = selectedGeniusLesson ? `Selected: ${selectedGeniusLesson.title}` : `Custom lesson`;
    if (previewTitle) previewTitle.textContent = `New lesson: ${effectiveTitle}`;
    const dur = selectedGeniusLesson ? selectedGeniusLesson.duration : "45 min";
    const exCount = selectedGeniusLesson && Array.isArray(selectedGeniusLesson.exercises) ? selectedGeniusLesson.exercises.length : 0;
    const parts = [`About ${dur}`];
    if (exCount > 0) parts.push(`${exCount} activit${exCount === 1 ? "y" : "ies"}`);
    if (selectedGeniusLesson?.attachment) parts.push("Faithful Material");
    if (selectedGeniusLesson?.video) parts.push("🎬 Video");
    parts.push(`due ${dueVal}`);
    if (previewMeta) previewMeta.textContent = parts.join(" · ");
  } else {
    if (titleEl) titleEl.textContent = `No lesson selected`;
    if (previewTitle) previewTitle.textContent = `Enter a lesson name above`;
    if (previewMeta) previewMeta.textContent = ``;
  }
}

function renderGeniusCourses() {
  const listEl = document.getElementById("geniusCoursesList");
  const libSel = document.getElementById("courseInsertLibrarySelect");
  if (libSel) {
    const lessons = APP_STATE.genius_lessons || [];
    libSel.innerHTML = `<option value="">Insert from Library...</option>` + lessons.map(l =>
      `<option value="${l.id}">${escapeHtmlSafe(l.title)} (${escapeHtmlSafe(l.level)})</option>`
    ).join("");
  }

  if (!listEl) return;
  const courses = APP_STATE.genius_courses || [];
  if (!selectedGeniusCourse && courses.length > 0) {
    selectedGeniusCourse = courses[0];
  }

  const themeColors = { indigo: "#4338ca", teal: "#0d9488", amber: "#d97706", rose: "#e11d48" };
  if (courses.length === 0) {
    listEl.innerHTML = `<div style="font-size:13px;color:var(--admin-muted);padding:12px 0;">No courses yet. Click "+ Blank" or pick a Quick-Start Template below.</div>`;
  } else {
    listEl.innerHTML = courses.map(c => {
      const isSelected = selectedGeniusCourse && selectedGeniusCourse.id === c.id;
      const lCount = (c.lessons || []).length;
      const eCount = (c.exercises || []).length;
      const accent = themeColors[c.themeColor || "indigo"] || themeColors.indigo;
      return `
        <div class="clickable" data-select-course="${c.id}" style="padding:12px;border-radius:10px;border:1.5px solid ${isSelected ? accent : 'var(--admin-border)'};border-left:4px solid ${accent};background:${isSelected ? '#f8fafc' : '#fff'};cursor:pointer;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="font-size:13.5px;">${escapeHtmlSafe(c.title)}</strong>
            <span class="badge-pill sent">${escapeHtmlSafe(c.level || "B1")}</span>
          </div>
          <div style="font-size:12px;color:var(--admin-muted);margin-top:4px;">${escapeHtmlSafe(c.program || "English")} · ${lCount} module(s) · ${eCount} activit${eCount === 1 ? "y" : "ies"}</div>
        </div>
      `;
    }).join("");
  }

  loadCourseIntoEditor(selectedGeniusCourse);
}

function updateCourseBannerPreview(course) {
  const banner = document.getElementById("geniusCourseBanner");
  const titleEl = document.getElementById("bannerCourseTitle");
  const metaEl = document.getElementById("bannerCourseMeta");
  if (!banner || !titleEl || !metaEl) return;

  const theme = course?.themeColor || "indigo";
  banner.className = `genius-course-banner theme-${theme}`;
  document.querySelectorAll(".genius-theme-dot").forEach(dot => {
    dot.classList.toggle("active", dot.dataset.themeColor === theme);
  });

  if (!course) {
    titleEl.textContent = "Course Studio";
    metaEl.textContent = "Select or create a course to design modules and activities";
    return;
  }
  const lCount = (course.lessons || []).length;
  const eCount = (course.exercises || []).length;
  titleEl.textContent = course.title || "Untitled Course";
  metaEl.textContent = `${course.level || "B1"} · ${course.program || "English"} · ${lCount} module(s) · ${eCount} activit${eCount === 1 ? "y" : "ies"}`;
}

function loadCourseIntoEditor(course) {
  const idEl = document.getElementById("courseEditId");
  const titleEl = document.getElementById("courseTitleInput");
  const levelEl = document.getElementById("courseLevelSelect");
  const progEl = document.getElementById("courseProgramInput");
  const descEl = document.getElementById("courseDescInput");
  const lessonsEl = document.getElementById("courseLessonsBuilderList");
  const exEl = document.getElementById("courseExercisesBuilderList");

  updateCourseBannerPreview(course);
  if (!idEl || !titleEl) return;

  if (!course) {
    idEl.value = "";
    titleEl.value = "";
    levelEl.value = "B1";
    progEl.value = "Business English";
    descEl.value = "";
    if (lessonsEl) lessonsEl.innerHTML = `<div style="font-size:12.5px;color:var(--admin-muted);">Create or select a course to add modules.</div>`;
    if (exEl) exEl.innerHTML = `<div style="font-size:12.5px;color:var(--admin-muted);">Create or select a course to add activities.</div>`;
    return;
  }

  idEl.value = course.id;
  titleEl.value = course.title || "";
  levelEl.value = course.level || "B1";
  progEl.value = course.program || "";
  descEl.value = course.description || "";

  if (lessonsEl) {
    const lessons = course.lessons || [];
    lessonsEl.innerHTML = lessons.length === 0
      ? `<div style="font-size:12.5px;color:var(--admin-muted);">No modules added yet. Add a custom module or insert one from Library.</div>`
      : lessons.map((l, idx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 12px;border:1px solid var(--admin-border);border-radius:8px;background:#fff;">
            <div>
              <strong style="font-size:13px;">${idx + 1}. ${escapeHtmlSafe(l.title)}</strong>
              <span style="font-size:12px;color:var(--admin-muted);margin-left:6px;">(${escapeHtmlSafe(l.duration || "45 min")})</span>
              ${l.attachment ? `<span class="genius-mini-badge material" style="margin-left:6px;">📖 Material</span>` : ""}
              ${l.video ? `<span class="genius-mini-badge video" style="margin-left:6px;">🎬 Video</span>` : ""}
              ${l.notes ? `<div style="font-size:12px;color:#475569;margin-top:2px;">${escapeHtmlSafe(l.notes)}</div>` : ""}
            </div>
            <div style="display:flex;gap:4px;align-items:center;">
              <button type="button" class="btn-xs btn-xs-outline" data-move-course-lesson="${idx}:-1" ${idx === 0 ? "disabled" : ""}>↑</button>
              <button type="button" class="btn-xs btn-xs-outline" data-move-course-lesson="${idx}:1" ${idx === lessons.length - 1 ? "disabled" : ""}>↓</button>
              <button type="button" class="btn-xs btn-xs-danger" data-remove-course-lesson="${l.id}">Remove</button>
            </div>
          </div>
        `).join("");
  }

  if (exEl) {
    const exs = course.exercises || [];
    exEl.innerHTML = exs.length === 0
      ? `<div style="font-size:12.5px;color:var(--admin-muted);">No activities added yet.</div>`
      : exs.map((ex, idx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 12px;border:1px solid var(--admin-border);border-radius:8px;background:#fff;">
            <div>
              <span class="badge-pill sent" style="margin-right:6px;">${escapeHtmlSafe(ex.type)}</span>
              <strong style="font-size:13px;">${idx + 1}. ${escapeHtmlSafe(ex.prompt)}</strong>
              ${ex.answer ? `<div style="font-size:12px;color:#475569;margin-top:2px;">${escapeHtmlSafe(ex.answer)}</div>` : ""}
            </div>
            <div style="display:flex;gap:4px;align-items:center;">
              <button type="button" class="btn-xs btn-xs-outline" data-move-course-ex="${idx}:-1" ${idx === 0 ? "disabled" : ""}>↑</button>
              <button type="button" class="btn-xs btn-xs-outline" data-move-course-ex="${idx}:1" ${idx === exs.length - 1 ? "disabled" : ""}>↓</button>
              <button type="button" class="btn-xs btn-xs-danger" data-remove-course-ex="${ex.id}">Remove</button>
            </div>
          </div>
        `).join("");
  }
}

function renderGeniusDispatches() {
  const tbody = document.querySelector('[data-tbody="genius_dispatches"]');
  if (!tbody) return;
  const list = APP_STATE.learner_dispatches || [];
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--admin-muted);padding:24px;">No lessons or courses sent yet. Push a lesson or send a full course to see it here.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(d => {
    const isCourse = d.kind === "course";
    const badges = [];
    if (isCourse) {
      badges.push(`${(d.lessons || []).length} module(s)`);
      badges.push(`${(d.exercises || []).length} activit${(d.exercises || []).length === 1 ? "y" : "ies"}`);
      const hasAnyVideo = Boolean(d.video) || (d.lessons || []).some(l => l.video);
      if (hasAnyVideo) badges.push("🎬 Video");
    } else {
      badges.push(d.duration || "45 min");
      if ((d.exercises || []).length) badges.push(`${d.exercises.length} activit${d.exercises.length === 1 ? "y" : "ies"}`);
      if (d.attachment) badges.push("📖 Material");
      if (d.video) badges.push("🎬 Video");
    }
    return `
      <tr>
        <td style="font-weight:650;">${escapeHtmlSafe(d.learner)}</td>
        <td><span class="badge-pill ${isCourse ? 'confirmed' : 'sent'}">${isCourse ? 'Course' : 'Lesson'}</span></td>
        <td style="font-weight:600;">${escapeHtmlSafe(d.title)}</td>
        <td style="color:var(--admin-muted);font-size:12.5px;">${badges.map(b => escapeHtmlSafe(b)).join(" · ")}</td>
        <td>${escapeHtmlSafe(d.dueDate || "—")}</td>
        <td style="color:var(--admin-muted);font-size:12.5px;">${escapeHtmlSafe(d.sentAt || "—")}</td>
        <td>
          <div class="table-actions-cell">
            <button type="button" class="btn-xs btn-xs-outline" data-action="preview-dispatch" data-id="${d.id}">Preview</button>
            <button type="button" class="btn-xs btn-xs-primary" data-action="launch-dispatch" data-id="${d.id}">▶ Launch</button>
            <button type="button" class="btn-xs btn-xs-danger" data-action="delete-dispatch" data-id="${d.id}">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function renderNewLessonExercisesDraft() {
  const el = document.getElementById("newLessonExercisesList");
  if (!el) return;
  if (draftLessonExercises.length === 0) {
    el.innerHTML = `<div style="font-size:12px;color:var(--admin-muted);">No activities added yet. Add activities below.</div>`;
    return;
  }
  el.innerHTML = draftLessonExercises.map((ex, idx) => `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;background:#fff;border:1px solid var(--admin-border);border-radius:6px;font-size:12.5px;">
      <div>
        <span class="badge-pill sent" style="margin-right:6px;">${escapeHtmlSafe(ex.type)}</span>
        <strong>${idx + 1}. ${escapeHtmlSafe(ex.prompt)}</strong>
        ${ex.answer ? `<span style="color:var(--admin-muted);margin-left:6px;">(${escapeHtmlSafe(ex.answer)})</span>` : ""}
      </div>
      <button type="button" class="btn-xs btn-xs-danger" data-remove-draft-ex="${idx}">Remove</button>
    </div>
  `).join("");
}

// =========================================================================
// INTERACTIVE PLAYER ("GAME MODE")
// =========================================================================
function populatePlayerSourceSelect() {
  const sel = document.getElementById("playerSourceSelect");
  if (!sel) return;
  const courses = APP_STATE.genius_courses || [];
  const lessons = APP_STATE.genius_lessons || [];
  const opts = [];
  courses.forEach(c => opts.push(`<option value="course:${c.id}">Course: ${escapeHtmlSafe(c.title)} (${escapeHtmlSafe(c.level || "B1")})</option>`));
  lessons.forEach(l => opts.push(`<option value="lesson:${l.id}">Lesson: ${escapeHtmlSafe(l.title)} (${escapeHtmlSafe(l.level || "B1")})</option>`));
  sel.innerHTML = opts.join("") || `<option value="">No courses or lessons available</option>`;
  if (PLAYER_STATE.sourceKey) {
    sel.value = PLAYER_STATE.sourceKey;
  }
}

function loadFirstAvailablePlayerSource() {
  if (selectedGeniusCourse) {
    startInteractivePlayer(`course:${selectedGeniusCourse.id}`);
  } else if (APP_STATE.genius_courses?.length) {
    startInteractivePlayer(`course:${APP_STATE.genius_courses[0].id}`);
  } else if (selectedGeniusLesson) {
    startInteractivePlayer(`lesson:${selectedGeniusLesson.id}`);
  } else if (APP_STATE.genius_lessons?.length) {
    startInteractivePlayer(`lesson:${APP_STATE.genius_lessons[0].id}`);
  } else {
    PLAYER_STATE.steps = [];
    renderInteractivePlayer();
  }
}

function buildStepsForSource(sourceKey) {
  const [kind, id] = String(sourceKey || "").split(":");
  const steps = [];

  if (kind === "course") {
    const course = (APP_STATE.genius_courses || []).find(c => c.id === id);
    if (!course) return [];
    (course.lessons || []).forEach(mod => {
      steps.push({ kind: "module", data: mod });
    });
    (course.exercises || []).forEach(ex => {
      steps.push({ kind: "exercise", data: ex });
    });
  } else if (kind === "lesson") {
    const lesson = (APP_STATE.genius_lessons || []).find(l => l.id === id);
    if (!lesson) return [];
    steps.push({
      kind: "module",
      data: {
        id: lesson.id,
        title: lesson.title,
        duration: lesson.duration,
        notes: lesson.notes,
        attachment: lesson.attachment || null,
        video: lesson.video || null
      }
    });
    (lesson.exercises || []).forEach(ex => {
      steps.push({ kind: "exercise", data: ex });
    });
  } else if (kind === "dispatch") {
    const d = (APP_STATE.learner_dispatches || []).find(x => x.id === id);
    if (!d) return [];
    if (d.kind === "course") {
      (d.lessons || []).forEach(mod => steps.push({ kind: "module", data: mod }));
      (d.exercises || []).forEach(ex => steps.push({ kind: "exercise", data: ex }));
    } else {
      steps.push({
        kind: "module",
        data: { id: d.id, title: d.title, duration: d.duration, notes: d.notes, attachment: d.attachment || null, video: d.video || null }
      });
      (d.exercises || []).forEach(ex => steps.push({ kind: "exercise", data: ex }));
    }
  }
  return steps;
}

function startInteractivePlayer(sourceKey) {
  if (PLAYER_STATE.timerInterval) {
    clearInterval(PLAYER_STATE.timerInterval);
    PLAYER_STATE.timerInterval = null;
  }
  PLAYER_STATE.sourceKey = sourceKey;
  PLAYER_STATE.steps = buildStepsForSource(sourceKey);
  PLAYER_STATE.stepIndex = 0;
  PLAYER_STATE.xp = 0;
  PLAYER_STATE.streak = 0;
  PLAYER_STATE.bestStreak = 0;
  PLAYER_STATE.quizTotal = 0;
  PLAYER_STATE.quizCorrect = 0;
  PLAYER_STATE.stepCompleted = false;
  PLAYER_STATE.timerSeconds = 45;
  PLAYER_STATE.timerRunning = false;
  PLAYER_STATE.scramblePicked = [];
  populatePlayerSourceSelect();
  renderInteractivePlayer();
}

function awardPlayerXp(points, isQuizCorrect = null) {
  PLAYER_STATE.xp += points;
  if (isQuizCorrect === true) {
    PLAYER_STATE.quizTotal++;
    PLAYER_STATE.quizCorrect++;
    PLAYER_STATE.streak++;
    if (PLAYER_STATE.streak > PLAYER_STATE.bestStreak) PLAYER_STATE.bestStreak = PLAYER_STATE.streak;
    if (PLAYER_STATE.streak > 0 && PLAYER_STATE.streak % 2 === 0) {
      PLAYER_STATE.xp += 10; // +10 XP combo bonus every 2-streak
    }
  } else if (isQuizCorrect === false) {
    PLAYER_STATE.quizTotal++;
    PLAYER_STATE.streak = 0;
  }
}

function parseMultipleChoice(rawAnswer) {
  const str = String(rawAnswer || "");
  const ansMatch = str.match(/->\s*Answer\s*:\s*([A-Da-d])/i);
  const correctLetter = ansMatch ? ansMatch[1].toUpperCase() : "A";
  const body = str.replace(/->\s*Answer\s*:.*$/i, "").trim();
  const options = [];
  const regex = /([A-D])\)\s*([^]*?)(?=(?:\s+[A-D]\)\s)|$)/g;
  let m;
  while ((m = regex.exec(body)) !== null) {
    options.push({ letter: m[1].toUpperCase(), text: m[2].trim() });
  }
  return { options, correctLetter };
}

function parsePipeTiles(rawAnswer) {
  const str = String(rawAnswer || "");
  const ansMatch = str.match(/->\s*Answer\s*:\s*(.+)$/i);
  const correct = ansMatch ? ansMatch[1].trim() : "";
  const body = str.replace(/->\s*Answer\s*:.*$/i, "").trim();
  const tiles = body.split("|").map(t => t.trim()).filter(Boolean);
  return { tiles, correct: correct || tiles[0] || "" };
}

function renderInteractivePlayer() {
  const stage = document.getElementById("playerStage");
  const xpPill = document.getElementById("playerXpPill");
  const streakPill = document.getElementById("playerStreakPill");
  const stepPill = document.getElementById("playerStepPill");
  const bar = document.getElementById("playerProgressBar");
  if (!stage) return;

  if (xpPill) xpPill.textContent = `⚡ ${PLAYER_STATE.xp} XP`;
  if (streakPill) streakPill.textContent = `🔥 ${PLAYER_STATE.streak} Streak`;

  const total = PLAYER_STATE.steps.length;
  if (total === 0) {
    if (stepPill) stepPill.textContent = "Step 0 of 0";
    if (bar) bar.style.width = "0%";
    stage.innerHTML = `<div style="text-align:center;padding:30px;color:var(--admin-muted);">Select a course or lesson with modules/activities above to start Game Mode.</div>`;
    return;
  }

  // Victory Screen
  if (PLAYER_STATE.stepIndex >= total) {
    if (stepPill) stepPill.textContent = `Complete!`;
    if (bar) bar.style.width = "100%";
    const acc = PLAYER_STATE.quizTotal > 0 ? Math.round((PLAYER_STATE.quizCorrect / PLAYER_STATE.quizTotal) * 100) : 100;
    stage.innerHTML = `
      <div class="genius-victory-card">
        <div style="font-size:48px;">🏆</div>
        <h2 style="margin:8px 0 4px;">Course Adventure Complete!</h2>
        <p style="color:var(--admin-muted);margin:0;">Great job completing all modules and interactive challenges.</p>
        <div class="genius-victory-stats">
          <div class="genius-kpi-card"><div class="genius-kpi-label">Total XP Earned</div><div class="genius-kpi-value">⚡ ${PLAYER_STATE.xp}</div></div>
          <div class="genius-kpi-card"><div class="genius-kpi-label">Quiz Accuracy</div><div class="genius-kpi-value">${acc}%</div></div>
          <div class="genius-kpi-card"><div class="genius-kpi-label">Best Streak</div><div class="genius-kpi-value">🔥 ${PLAYER_STATE.bestStreak}</div></div>
        </div>
        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
          <button type="button" class="btn-admin-primary" id="btnPlayerPlayAgain">↻ Play Again</button>
          <button type="button" class="btn-admin-outline" id="btnPlayerBackStudio">← Back to Course Studio</button>
        </div>
      </div>
    `;
    return;
  }

  const step = PLAYER_STATE.steps[PLAYER_STATE.stepIndex];
  if (stepPill) stepPill.textContent = `Step ${PLAYER_STATE.stepIndex + 1} of ${total}`;
  if (bar) bar.style.width = `${Math.round((PLAYER_STATE.stepIndex / total) * 100)}%`;

  if (step.kind === "module") {
    const mod = step.data;
    stage.innerHTML = `
      <div>
        <span class="badge-pill confirmed">Module · +50 XP</span>
        <h2 style="margin:10px 0 6px;">${escapeHtmlSafe(mod.title)}</h2>
        <div style="font-size:13px;color:var(--admin-muted);margin-bottom:14px;">Duration: ${escapeHtmlSafe(mod.duration || "45 min")}</div>
        ${mod.notes ? `<div style="padding:14px 16px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:14px;line-height:1.6;">${escapeHtmlSafe(mod.notes)}</div>` : ""}
        ${mod.video ? renderVideoPlayerCard(mod.video, mod.title) : ""}
        ${mod.attachment ? renderFaithfulMaterialViewer(mod.attachment, `player-mat-${PLAYER_STATE.stepIndex}`) : ""}
        <div style="display:flex;justify-content:flex-end;margin-top:18px;">
          <button type="button" class="btn-admin-primary" id="btnPlayerCompleteModule">✓ Complete Module (+50 XP)</button>
        </div>
      </div>
    `;
    return;
  }

  // Exercise step
  const ex = step.data;
  const type = ex.type || "Multiple Choice";
  let bodyHtml = "";

  if (type === "Multiple Choice") {
    const { options, correctLetter } = parseMultipleChoice(ex.answer);
    if (options.length > 0) {
      bodyHtml = `
        <div class="genius-mc-grid" data-mc-correct="${correctLetter}">
          ${options.map(o => `<button type="button" class="genius-mc-option" data-mc-choice="${o.letter}"><strong>${o.letter})</strong> ${escapeHtmlSafe(o.text)}</button>`).join("")}
        </div>
      `;
    } else {
      bodyHtml = `<div style="padding:12px;background:#fff;border-radius:10px;border:1px solid #e2e8f0;">${escapeHtmlSafe(ex.answer)}</div>`;
    }
  } else if (type === "Fill in the Blank") {
    const { tiles, correct } = parsePipeTiles(ex.answer);
    bodyHtml = `
      <div class="genius-word-bank" data-blank-correct="${escapeHtmlSafe(correct)}">
        ${tiles.map(t => `<button type="button" class="genius-word-tile" data-blank-tile="${escapeHtmlSafe(t)}">${escapeHtmlSafe(t)}</button>`).join("")}
      </div>
    `;
  } else if (type === "Word Scramble") {
    const targetWords = String(ex.answer || "").trim().split(/\s+/).filter(Boolean);
    const shuffled = [...targetWords].sort((a, b) => a.localeCompare(b));
    bodyHtml = `
      <div class="genius-dropzone-words" id="scrambleDropzone"><span style="color:var(--admin-muted);font-size:12.5px;">Click words below in order...</span></div>
      <div class="genius-word-bank" id="scrambleBank" data-scramble-target="${escapeHtmlSafe(targetWords.join(" "))}">
        ${shuffled.map((w, i) => `<button type="button" class="genius-word-tile" data-scramble-word="${escapeHtmlSafe(w)}" data-word-idx="${i}">${escapeHtmlSafe(w)}</button>`).join("")}
      </div>
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button type="button" class="btn-admin-outline" id="btnScrambleClear">Clear</button>
        <button type="button" class="btn-admin-primary" id="btnScrambleCheck">Check Answer</button>
      </div>
    `;
  } else if (type === "Flashcard Flip") {
    bodyHtml = `
      <div class="genius-flashcard-scene">
        <div class="genius-flashcard" id="playerFlashcard">
          <div class="genius-flashcard-face front">
            <span class="genius-mini-badge" style="margin-bottom:8px;">Click to Flip</span>
            <strong style="font-size:20px;">${escapeHtmlSafe(ex.prompt)}</strong>
          </div>
          <div class="genius-flashcard-face back">
            <span class="genius-mini-badge material" style="margin-bottom:8px;">Meaning &amp; Usage</span>
            <div style="font-size:15px;line-height:1.5;">${escapeHtmlSafe(ex.answer)}</div>
          </div>
        </div>
      </div>
      <button type="button" class="btn-admin-primary" id="btnFlashcardClaim">✓ Got It! (+25 XP)</button>
    `;
  } else if (type === "Speaking Task") {
    const pills = String(ex.answer || "").replace(/^Key phrases:\s*/i, "").split("|").map(s => s.trim()).filter(Boolean);
    bodyHtml = `
      <div class="genius-timer-box">
        <div class="genius-timer-readout" id="speakingTimerReadout">0:${String(PLAYER_STATE.timerSeconds).padStart(2, "0")}</div>
        <button type="button" class="btn-admin-primary" id="btnSpeakingTimerToggle">${PLAYER_STATE.timerRunning ? "⏸ Pause" : "▶ Start 45s Timer"}</button>
        <button type="button" class="btn-admin-outline" id="btnSpeakingTimerReset">↻ Reset</button>
      </div>
      ${pills.length ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">${pills.map(p => `<span class="genius-mini-badge">${escapeHtmlSafe(p)}</span>`).join("")}</div>` : ""}
      <button type="button" class="btn-admin-primary" id="btnSpeakingClaim">✓ Complete Speaking Task (+40 XP)</button>
    `;
  } else {
    // Writing Prompt
    bodyHtml = `
      <textarea id="playerWritingInput" class="admin-input" rows="4" placeholder="Write your response here..."></textarea>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;flex-wrap:wrap;gap:8px;">
        <span id="playerWordCount" style="font-size:12px;color:var(--admin-muted);">0 words</span>
        ${ex.answer ? `<span style="font-size:12px;color:var(--admin-primary);">💡 ${escapeHtmlSafe(ex.answer)}</span>` : ""}
      </div>
      <button type="button" class="btn-admin-primary" id="btnWritingClaim" style="margin-top:12px;">✓ Submit Writing (+40 XP)</button>
    `;
  }

  stage.innerHTML = `
    <div>
      <span class="badge-pill sent">${escapeHtmlSafe(type)}</span>
      <h2 style="margin:10px 0 8px;">${escapeHtmlSafe(ex.prompt)}</h2>
      ${bodyHtml}
      <div id="playerFeedbackArea"></div>
      <div style="display:flex;justify-content:flex-end;margin-top:16px;">
        <button type="button" class="btn-admin-outline" id="btnPlayerNextStep">Next Step →</button>
      </div>
    </div>
  `;
}

// RENDER: ERA INVOICES
function renderEra() {
  const tbody = document.querySelector('[data-tbody="era_invoices"]');
  if (!tbody) return;

  const cfg = PAGINATION.era_invoices;
  let list = APP_STATE.era_invoices || [];

  if (cfg.search) {
    const s = cfg.search.toLowerCase();
    list = list.filter(inv =>
      (inv.id && inv.id.toLowerCase().includes(s)) ||
      (inv.name && inv.name.toLowerCase().includes(s)) ||
      (inv.custNo && inv.custNo.toLowerCase().includes(s)) ||
      (inv.program && inv.program.toLowerCase().includes(s)) ||
      (inv.status && inv.status.toLowerCase().includes(s))
    );
  }

  const total = list.length;
  renderPaginationBar("era_invoices", total);

  const start = (cfg.page - 1) * cfg.pageSize;
  const paginated = list.slice(start, start + cfg.pageSize);

  if (paginated.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--admin-muted); padding: 24px;">${cfg.search ? 'No matching invoices found.' : 'No invoices found. Click "New invoice" to create one.'}</td></tr>`;
    if (!list.length) {
      selectedEraInvoice = null;
      updateEraCustomerCard();
    }
    return;
  }

  tbody.innerHTML = paginated.map((inv) => {
    const isSelected = selectedEraInvoice && selectedEraInvoice.id === inv.id;
    return `
      <tr class="clickable ${isSelected ? 'row-selected' : ''}" data-invoice-id="${inv.id}">
        <td style="font-weight: 650; color: var(--admin-primary);">${inv.id}</td>
        <td style="color: var(--admin-muted);">${inv.custNo}</td>
        <td style="font-weight: 600;">${inv.name}</td>
        <td>${inv.program}</td>
        <td style="font-weight: 700;">${inv.mad}</td>
        <td style="color: var(--admin-muted);">${inv.due}</td>
        <td><span class="badge-pill ${inv.statusClass || (inv.status === 'Paid' ? 'paid' : (inv.status === 'Overdue' ? 'overdue' : 'sent'))}">${inv.status}</span></td>
        <td>
          <div class="table-actions-cell">
            <button type="button" class="btn-xs btn-xs-primary" data-action="view-arabic-invoice" data-id="${inv.id}">فاتورة</button>
            <button type="button" class="btn-xs btn-xs-danger" data-action="delete-invoice" data-id="${inv.id}">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  updateEraCustomerCard();
}

function updateEraCustomerCard() {
  const numEl = document.getElementById("eraCustNumber");
  const nameEl = document.getElementById("eraCustName");
  const metaEl = document.getElementById("eraCustMeta");
  const remindersEl = document.getElementById("eraCustReminders");

  if (!selectedEraInvoice) {
    if (numEl) numEl.textContent = "No invoice selected";
    if (nameEl) nameEl.textContent = "—";
    if (metaEl) metaEl.textContent = "Select an invoice to view customer details.";
    if (remindersEl) remindersEl.innerHTML = "";
    return;
  }

  if (numEl) numEl.textContent = `Customer ${selectedEraInvoice.custNo}`;
  if (nameEl) nameEl.textContent = selectedEraInvoice.name;
  if (metaEl) {
    metaEl.innerHTML = `
      ${selectedEraInvoice.address || "Casablanca, Morocco"}<br>
      ${selectedEraInvoice.phone || "+212 600 000 000"}<br>
      ${selectedEraInvoice.email || "student@example.com"}
    `;
  }
  if (remindersEl) {
    remindersEl.innerHTML = (selectedEraInvoice.reminders || []).map(r => `<div>${r}</div>`).join("");
  }
}

// RENDER: CUSTOMERS
function renderCustomers() {
  const tbody = document.querySelector('[data-tbody="customers_list"]');
  if (!tbody) return;

  const cfg = PAGINATION.customers;
  let list = APP_STATE.customers || [];

  if (cfg.search) {
    const s = cfg.search.toLowerCase();
    list = list.filter(c =>
      (c.name && c.name.toLowerCase().includes(s)) ||
      (c.email && c.email.toLowerCase().includes(s)) ||
      (c.custNo && c.custNo.toLowerCase().includes(s)) ||
      (c.city && c.city.toLowerCase().includes(s)) ||
      (c.phone && c.phone.toLowerCase().includes(s)) ||
      (c.status && c.status.toLowerCase().includes(s))
    );
  }

  const total = list.length;
  // Render pagination into dedicated container
  const paginationEl = document.getElementById("paginationCustomers");
  if (paginationEl) {
    const totalPages = Math.max(1, Math.ceil(total / cfg.pageSize));
    if (cfg.page > totalPages) cfg.page = totalPages;
    const start = (cfg.page - 1) * cfg.pageSize + 1;
    const end = Math.min(cfg.page * cfg.pageSize, total);
    let html = `<span style="font-size:12px;color:var(--admin-muted);margin-right:8px;">${total === 0 ? "0" : start}–${end} of ${total}</span>`;
    for (let p = 1; p <= totalPages; p++) {
      html += `<button type="button" class="page-btn${p === cfg.page ? " active" : ""}" data-page-customers="${p}">${p}</button>`;
    }
    paginationEl.innerHTML = html;
  }

  const start = (cfg.page - 1) * cfg.pageSize;
  const paginated = list.slice(start, start + cfg.pageSize);

  if (paginated.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--admin-muted);padding:24px;">${cfg.search ? "No matching customers found." : "No customers yet. Approved applications auto-create customer profiles, or add one manually."}</td></tr>`;
    return;
  }

  tbody.innerHTML = paginated.map(c => `
    <tr>
      <td style="font-weight:650;color:var(--admin-primary);">${c.custNo}</td>
      <td style="font-weight:600;">${c.name}</td>
      <td>${c.email}</td>
      <td>${c.phone || "—"}</td>
      <td>${c.city || "—"}</td>
      <td><span class="badge-pill ${(c.status||"").toLowerCase() === "active" ? "confirmed" : "overdue"}">${c.status || "Active"}</span></td>
      <td>
        <div class="table-actions-cell">
          <button type="button" class="btn-xs btn-xs-primary" data-action="edit-customer" data-custno="${c.custNo}">Edit</button>
          <button type="button" class="btn-xs btn-xs-danger" data-action="delete-customer" data-custno="${c.custNo}">Delete</button>
        </div>
      </td>
    </tr>
  `).join("");
}

// RENDER: NOTIFICATIONS
function renderNotifications() {
  const tbody = document.querySelector('[data-tbody="notifications_list"]');
  if (!tbody) return;
  tbody.innerHTML = APP_STATE.notifications.map(n => `
    <tr>
      <td style="font-weight: 600;">${n.target}</td>
      <td><span class="badge-pill sent">${n.channel}</span></td>
      <td>${n.topic}</td>
      <td style="color: var(--admin-muted);">${n.scheduled}</td>
      <td>${n.attempts}</td>
      <td><span class="badge-pill confirmed">${n.status}</span></td>
    </tr>
  `).join("");
}

// RENDER: APPLICATIONS
function renderApplications() {
  const bTbody = document.querySelector('[data-tbody="booking_requests"]');
  if (bTbody) {
    const cfg = PAGINATION.booking_requests;
    let list = APP_STATE.booking_requests || [];
    if (cfg.search) {
      const s = cfg.search.toLowerCase();
      list = list.filter(r =>
        (r.name && r.name.toLowerCase().includes(s)) ||
        (r.reference && r.reference.toLowerCase().includes(s)) ||
        (r.email && r.email.toLowerCase().includes(s)) ||
        (r.phone && r.phone.toLowerCase().includes(s)) ||
        (r.program && r.program.toLowerCase().includes(s))
      );
    }
    const total = list.length;
    renderPaginationBar("booking_requests", total);

    const start = (cfg.page - 1) * cfg.pageSize;
    const paginated = list.slice(start, start + cfg.pageSize);

    if (paginated.length === 0) {
      bTbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--admin-muted); padding: 18px;">${cfg.search ? 'No matching bookings found.' : 'No online booking requests yet. Submissions from booking.html will appear here automatically.'}</td></tr>`;
    } else {
      bTbody.innerHTML = paginated.map(req => {
        const isPending = (req.status || "").toLowerCase() === "pending";
        return `
          <tr>
            <td style="font-weight: 700; color: var(--admin-primary);">${req.reference}</td>
            <td style="font-weight: 600;">${req.name}</td>
            <td>${req.email || "—"}</td>
            <td>${req.phone || "—"}</td>
            <td>${req.program || "English Course"}</td>
            <td>${req.preferredDate || ""} ${req.preferredTime || ""}</td>
            <td><span class="badge-pill ${isPending ? 'pending' : 'confirmed'}">${req.status}</span></td>
            <td>
              <div class="table-actions-cell">
                ${isPending ? `<button type="button" class="btn-xs btn-xs-success" data-action="approve-booking" data-ref="${req.reference}">Approve to Kronos</button>` : ''}
                <button type="button" class="btn-xs btn-xs-danger" data-action="delete-booking" data-ref="${req.reference}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }
  }

  const sTbody = document.querySelector('[data-tbody="student_applications"]');
  if (sTbody) {
    const cfg = PAGINATION.student_applications;
    let list = APP_STATE.student_applications || [];
    if (cfg.search) {
      const s = cfg.search.toLowerCase();
      list = list.filter(app =>
        (app.name && app.name.toLowerCase().includes(s)) ||
        (app.email && app.email.toLowerCase().includes(s)) ||
        (app.phone && app.phone.toLowerCase().includes(s)) ||
        (app.program && app.program.toLowerCase().includes(s)) ||
        (app.level && app.level.toLowerCase().includes(s)) ||
        (app.status && app.status.toLowerCase().includes(s))
      );
    }
    const total = list.length;
    renderPaginationBar("student_applications", total);

    const start = (cfg.page - 1) * cfg.pageSize;
    const paginated = list.slice(start, start + cfg.pageSize);

    if (paginated.length === 0) {
      sTbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--admin-muted); padding: 18px;">${cfg.search ? 'No matching applications found.' : 'No student applications received yet. Submissions from apply.html will appear here.'}</td></tr>`;
    } else {
      sTbody.innerHTML = paginated.map(app => {
        const isApproved = (app.status || "").toLowerCase() === "approved";
        const isDenied = (app.status || "").toLowerCase() === "denied" || (app.status || "").toLowerCase() === "rejected";
        return `
          <tr>
            <td style="font-weight: 600;">${app.name}</td>
            <td>${app.email || "—"}</td>
            <td>${app.phone || "—"}</td>
            <td>${app.program}</td>
            <td><span class="badge-pill sent">${app.level}</span></td>
            <td><span class="badge-pill ${isApproved ? 'confirmed' : (isDenied ? 'overdue' : 'pending')}">${app.status}</span></td>
            <td style="color: var(--admin-muted);">${app.submitted}</td>
            <td>
              <div class="table-actions-cell">
                ${!isApproved ? `<button type="button" class="btn-xs btn-xs-success" data-action="approve-student-app" data-id="${app.id}">Approve & Transfer to Kronos</button>` : `<span class="badge-pill confirmed" style="font-size: 11px;">In Kronos</span>`}
                ${!isDenied ? `<button type="button" class="btn-xs btn-xs-danger" data-action="deny-student-app" data-id="${app.id}">Deny</button>` : ''}
                <button type="button" class="btn-xs btn-xs-danger" data-action="delete-student-app" data-id="${app.id}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }
  }

  const tTbody = document.querySelector('[data-tbody="teacher_applications"]');
  if (tTbody) {
    const cfg = PAGINATION.teacher_applications;
    let list = APP_STATE.teacher_applications || [];
    if (cfg.search) {
      const s = cfg.search.toLowerCase();
      list = list.filter(app =>
        (app.name && app.name.toLowerCase().includes(s)) ||
        (app.email && app.email.toLowerCase().includes(s)) ||
        (app.phone && app.phone.toLowerCase().includes(s)) ||
        (app.country && app.country.toLowerCase().includes(s)) ||
        (app.spec && app.spec.toLowerCase().includes(s)) ||
        (app.status && app.status.toLowerCase().includes(s))
      );
    }
    const total = list.length;
    renderPaginationBar("teacher_applications", total);

    const start = (cfg.page - 1) * cfg.pageSize;
    const paginated = list.slice(start, start + cfg.pageSize);

    if (paginated.length === 0) {
      tTbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--admin-muted); padding: 18px;">${cfg.search ? 'No matching teachers found.' : 'No teacher applications received yet. Submissions from teacher-apply.html will appear here.'}</td></tr>`;
    } else {
      tTbody.innerHTML = paginated.map(app => {
        const isApproved = (app.status || "").toLowerCase() === "approved";
        const isDenied = (app.status || "").toLowerCase() === "denied" || (app.status || "").toLowerCase() === "rejected";
        return `
          <tr>
            <td style="font-weight: 600;">${app.name}</td>
            <td>${app.email || "—"}</td>
            <td>${app.phone || "—"}</td>
            <td>${app.country || "—"}</td>
            <td>${app.spec}</td>
            <td><span class="badge-pill ${isApproved ? 'confirmed' : (isDenied ? 'overdue' : 'pending')}">${app.status}</span></td>
            <td style="color: var(--admin-muted);">${app.submitted}</td>
            <td>
              <div class="table-actions-cell">
                ${!isApproved ? `<button type="button" class="btn-xs btn-xs-success" data-action="approve-teacher-app" data-id="${app.id}">Approve</button>` : ''}
                ${!isDenied ? `<button type="button" class="btn-xs btn-xs-danger" data-action="deny-teacher-app" data-id="${app.id}">Deny</button>` : ''}
                <button type="button" class="btn-xs btn-xs-danger" data-action="delete-teacher-app" data-id="${app.id}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");
    }
  }
}

// RENDER: CLASS SLOTS
function renderClassSlots() {
  const tbody = document.querySelector('[data-tbody="class_slots"]');
  if (!tbody) return;
  tbody.innerHTML = APP_STATE.class_slots.map(slot => `
    <tr>
      <td style="font-weight: 600;">${slot.program}</td>
      <td>${slot.starts}</td>
      <td>${slot.ends}</td>
      <td>${slot.capacity}</td>
      <td><span class="badge-pill ${slot.status === 'Active' ? 'confirmed' : 'overdue'}">${slot.status}</span></td>
    </tr>
  `).join("");
}

// RENDER: NEWSLETTER
function renderNewsletter() {
  const tbody = document.querySelector('[data-tbody="newsletter_subscribers"]');
  if (!tbody) return;
  tbody.innerHTML = APP_STATE.newsletter_subscribers.map(sub => `
    <tr>
      <td style="font-weight: 600;">${sub.email}</td>
      <td style="color: var(--admin-muted);">${sub.date}</td>
      <td><span class="badge-pill confirmed">${sub.status}</span></td>
    </tr>
  `).join("");
}

// Populate Arabic Invoice Modal
function populateArabicInvoiceModal(inv) {
  const modalId = document.getElementById("invModalId");
  const modalDate = document.getElementById("invModalDate");
  const modalDueDate = document.getElementById("invModalDueDate");
  const modalBalance = document.getElementById("invModalBalance");
  const modalAmountDue = document.getElementById("invModalAmountDue");
  const modalStudent = document.getElementById("invModalStudent");
  const modalProgName = document.getElementById("invModalProgName");
  const itemQty = document.getElementById("invItemQty");
  const itemRate = document.getElementById("invItemRate");
  const itemTotal = document.getElementById("invItemTotal");
  const summarySubtotal = document.getElementById("invSummarySubtotal");
  const summaryPaid = document.getElementById("invSummaryPaid");

  const todayStr = new Date().toLocaleDateString('fr-FR');
  if (modalId) modalId.textContent = inv.id;
  if (modalDate) modalDate.textContent = todayStr;
  if (modalDueDate) modalDueDate.textContent = inv.due || "25/11/2026";
  if (modalBalance) modalBalance.textContent = (inv.status === 'Paid') ? "0,00 MAD" : `${inv.mad},00 MAD`;
  if (modalAmountDue) modalAmountDue.textContent = `${inv.mad},00`;
  if (modalStudent) modalStudent.textContent = inv.name;
  if (modalProgName) modalProgName.textContent = `دورة اللغة الإنجليزية (${inv.program})`;

  const sessions = 8;
  const rate = (inv.mad / sessions).toFixed(2).replace(/\./g, ",");
  if (itemQty) itemQty.textContent = sessions;
  if (itemRate) itemRate.textContent = rate;
  if (itemTotal) itemTotal.textContent = `${inv.mad},00`;
  if (summarySubtotal) summarySubtotal.textContent = `${inv.mad},00`;
  if (summaryPaid) summaryPaid.textContent = (inv.status === 'Paid') ? `${inv.mad},00` : `0,00`;
}

// SETUP ALL EVENT LISTENERS
function setupEvents() {
  // Navigation Tabs
  navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      switchView(btn.dataset.navTarget);
    });
  });

  // Real-time table search inputs
  document.querySelectorAll("[data-search-table]").forEach(input => {
    input.addEventListener("input", (e) => {
      const tableKey = e.target.dataset.searchTable;
      if (PAGINATION[tableKey]) {
        PAGINATION[tableKey].search = e.target.value.trim();
        PAGINATION[tableKey].page = 1;
        if (tableKey === "era_invoices") renderEra();
        else renderApplications();
      }
    });
  });

  // Sample data toggle / Clear data toggle
  sampleToggles.forEach(toggle => {
    toggle.addEventListener("click", () => {
      const confirmClear = confirm("Do you want to clear fictitious demo data and start with an empty real workspace? (Cancel will reset back to sample demonstration data)");
      if (confirmClear) {
        APP_STATE.kronos_week = { mon: [], tue: [], wed: [], thu: [], fri: [] };
        APP_STATE.era_invoices = [];
        APP_STATE.genius_lessons = [];
        selectedGeniusLesson = null;
        selectedEraInvoice = null;
        saveWorkspaceState();
        renderCurrentView();
        showToast("Cleared fictitious data! You now have an empty, real workspace ready for your entries.", "success");
      } else {
        APP_STATE = JSON.parse(JSON.stringify(DEFAULT_WORKSPACE_DATA));
        selectedGeniusLesson = APP_STATE.genius_lessons[0];
        selectedEraInvoice = APP_STATE.era_invoices[0];
        saveWorkspaceState();
        renderCurrentView();
        showToast("Reset to sample demonstration data.", "success");
      }
    });
  });

  // Global Delegated Click Handler for all dynamic Action Buttons
  document.addEventListener("click", (e) => {
    // 1. Delete Session
    const btnDelSession = e.target.closest('[data-action="delete-session"]');
    if (btnDelSession) {
      e.stopPropagation();
      const id = btnDelSession.dataset.id;
      const found = findSessionAndBucket(id);
      if (found) {
        const removed = APP_STATE.kronos_week[found.bucket].splice(found.index, 1)[0];
        saveWorkspaceState();
        renderCurrentView();
        showToast(`Session for ${removed.student} (${removed.time}) deleted successfully!`, "success");
      }
      return;
    }

    // 2. Approve Session
    const btnApproveSession = e.target.closest('[data-action="approve-session"]');
    if (btnApproveSession) {
      e.stopPropagation();
      const id = btnApproveSession.dataset.id;
      const found = findSessionAndBucket(id);
      if (found) {
        found.session.status = "Confirmed";
        saveWorkspaceState();
        renderCurrentView();
        showToast(`Session for ${found.session.student} is now Confirmed!`, "success");
      }
      return;
    }

    // 3. Click Session Card to Edit
    const sessionCard = e.target.closest('[data-session-click]');
    if (sessionCard && !e.target.closest('.kronos-card-actions')) {
      const id = sessionCard.dataset.sessionClick;
      const found = findSessionAndBucket(id);
      if (found) {
        const { bucket, session } = found;
        editingSessionContext = { id, bucket };
        document.getElementById("editSessionId").value = session.id;
        document.getElementById("editSessionDay").value = bucket;
        document.getElementById("editSessionStudent").value = session.student;
        document.getElementById("editSessionProgram").value = session.program;

        const legacyReverseMap = {
          "mon": "2026-11-16",
          "tue": "2026-11-17",
          "wed": "2026-11-18",
          "thu": "2026-11-19",
          "fri": "2026-11-20",
          "sat": "2026-11-21",
          "sun": "2026-11-22"
        };
        const editDateInput = document.getElementById("editSessionDate");
        if (editDateInput) {
          editDateInput.value = session.date || legacyReverseMap[bucket] || bucket;
        }

        document.getElementById("editSessionTime").value = session.time;
        document.getElementById("editSessionStatus").value = session.status;
        openModal("modalEditSession");
      }
      return;
    }

    // 4. Quick Add Session to specific date
    const btnAddDate = e.target.closest('[data-add-to-date]');
    if (btnAddDate) {
      const dateVal = btnAddDate.dataset.addToDate;
      if (dateVal < TODAY_ISO) {
        showToast("Cannot book sessions on past dates. Booking is disabled.", "error");
        return;
      }
      const sessionDateInput = document.getElementById("sessionDate");
      if (sessionDateInput) {
        sessionDateInput.value = dateVal;
        sessionDateInput.min = TODAY_ISO;
      }
      openModal("modalBookSession");
      return;
    }

    // 5. Delete Invoice
    const btnDelInvoice = e.target.closest('[data-action="delete-invoice"]');
    if (btnDelInvoice) {
      e.stopPropagation();
      const id = btnDelInvoice.dataset.id;
      const idx = APP_STATE.era_invoices.findIndex(i => i.id === id);
      if (idx !== -1) {
        APP_STATE.era_invoices.splice(idx, 1);
        if (selectedEraInvoice && selectedEraInvoice.id === id) {
          selectedEraInvoice = APP_STATE.era_invoices[0] || null;
        }
        saveWorkspaceState();
        renderCurrentView();
        showToast(`Invoice ${id} has been deleted.`, "success");
      }
      return;
    }

    // 6. Pay Invoice
    const btnPayInvoice = e.target.closest('[data-action="pay-invoice"]');
    if (btnPayInvoice) {
      e.stopPropagation();
      const id = btnPayInvoice.dataset.id;
      const inv = APP_STATE.era_invoices.find(i => i.id === id);
      if (inv) {
        inv.status = "Paid";
        inv.statusClass = "paid";
        inv.reminders = inv.reminders || [];
        inv.reminders.unshift(`Payment of MAD ${inv.mad} received on ${new Date().toLocaleDateString('fr-FR')}`);
        saveWorkspaceState();
        renderCurrentView();
        showToast(`Invoice ${id} marked as Paid!`, "success");
      }
      return;
    }

    // 7. Select Invoice Row
    const invoiceRow = e.target.closest('[data-invoice-id]');
    if (invoiceRow && !e.target.closest('.table-actions-cell')) {
      const id = invoiceRow.dataset.invoiceId;
      selectedEraInvoice = APP_STATE.era_invoices.find(i => i.id === id) || null;
      renderEra();
      return;
    }

    // 8. View / Edit Arabic Invoice
    const btnViewAr = e.target.closest('[data-action="view-arabic-invoice"]');
    if (btnViewAr) {
      e.stopPropagation();
      const id = btnViewAr.dataset.id;
      const inv = APP_STATE.era_invoices.find(i => i.id === id);
      if (inv) {
        selectedEraInvoice = inv;
        populateArabicInvoiceModal(inv);
        openModal("modalArabicInvoice");
      }
      return;
    }

    // 9. Select Lesson Card
    const btnPlayLesson = e.target.closest('[data-action="play-lesson"]');
    if (btnPlayLesson) {
      e.stopPropagation();
      const id = btnPlayLesson.dataset.id;
      selectedGeniusLesson = APP_STATE.genius_lessons.find(l => l.id === id) || null;
      switchGeniusTab("player");
      startInteractivePlayer(`lesson:${id}`);
      return;
    }

    const lessonRow = e.target.closest('[data-lesson-id]');
    if (lessonRow && !e.target.closest('.genius-lesson-card-actions') && !e.target.closest('.table-actions-cell')) {
      const id = lessonRow.dataset.lessonId;
      selectedGeniusLesson = APP_STATE.genius_lessons.find(l => l.id === id) || null;
      renderGenius();
      return;
    }

    // 10. Delete Lesson
    const btnDelLesson = e.target.closest('[data-action="delete-lesson"]');
    if (btnDelLesson) {
      e.stopPropagation();
      const id = btnDelLesson.dataset.id;
      const idx = APP_STATE.genius_lessons.findIndex(l => l.id === id);
      if (idx !== -1) {
        const removed = APP_STATE.genius_lessons.splice(idx, 1)[0];
        if (selectedGeniusLesson && selectedGeniusLesson.id === id) {
          selectedGeniusLesson = APP_STATE.genius_lessons[0] || null;
        }
        saveWorkspaceState();
        renderCurrentView();
        showToast(`Lesson "${removed.title}" deleted.`, "success");
      }
      return;
    }

    // 11. Modal open buttons (data-modal-open)
    const btnModalOpen = e.target.closest('[data-modal-open]');
    if (btnModalOpen) {
      const modalTarget = btnModalOpen.dataset.modalOpen;
      if (modalTarget === "book_session") openModal("modalBookSession");
      if (modalTarget === "new_lesson") {
        draftLessonExercises = [];
        draftLessonAttachment = null;
        draftLessonVideo = null;
        const previewEl = document.getElementById("newLessonFilePreview");
        const statusEl = document.getElementById("newLessonImportStatus");
        const fileEl = document.getElementById("newLessonFileInput");
        const vPreviewEl = document.getElementById("newLessonVideoPreview");
        const vStatusEl = document.getElementById("newLessonVideoStatus");
        const vFileEl = document.getElementById("newLessonVideoInput");
        const vUrlEl = document.getElementById("newLessonVideoUrl");
        const vClearBtn = document.getElementById("btnClearLessonVideo");
        if (previewEl) { previewEl.innerHTML = ""; previewEl.style.display = "none"; }
        if (statusEl) { statusEl.textContent = ""; statusEl.style.display = "none"; }
        if (fileEl) fileEl.value = "";
        if (vPreviewEl) { vPreviewEl.innerHTML = ""; vPreviewEl.style.display = "none"; }
        if (vStatusEl) { vStatusEl.textContent = ""; vStatusEl.style.display = "none"; }
        if (vFileEl) vFileEl.value = "";
        if (vUrlEl) vUrlEl.value = "";
        if (vClearBtn) vClearBtn.style.display = "none";
        renderNewLessonExercisesDraft();
        openModal("modalNewLesson");
      }
      if (modalTarget === "new_invoice") openModal("modalNewInvoice");
      if (modalTarget === "new_customer") {
        document.getElementById("modalCustomerTitle").textContent = "Add Customer";
        document.getElementById("editCustomerCustNo").value = "";
        document.getElementById("formCustomer").reset();
        document.getElementById("custStatus").value = "Active";
        const delBtn = document.getElementById("btnDeleteCustomerModal");
        if (delBtn) delBtn.style.display = "none";
        openModal("modalCustomer");
      }
      return;
    }

    // 12. Modal close buttons
    const btnModalClose = e.target.closest('[data-modal-close]');
    if (btnModalClose) {
      pauseAllGeniusVideos();
      btnModalClose.closest('.admin-modal-backdrop').hidden = true;
      return;
    }

    // 14. Approve Booking Request -> Transfer/confirm on exact requested date in Kronos
    const btnApproveBooking = e.target.closest('[data-action="approve-booking"]');
    if (btnApproveBooking) {
      e.stopPropagation();
      const ref = btnApproveBooking.dataset.ref;
      const req = (APP_STATE.booking_requests || []).find(r => r.reference === ref);
      if (req) {
        req.status = "Confirmed";
        const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(req.preferredDate || "") ? req.preferredDate : TODAY_ISO;
        const targetTime = (req.preferredTime && req.preferredTime !== "Flexible") ? req.preferredTime : "14:00";

        let existingSession = null;
        Object.keys(APP_STATE.kronos_week).forEach(bucket => {
          const list = APP_STATE.kronos_week[bucket] || [];
          const idx = list.findIndex(sess => sess.reference === ref);
          if (idx !== -1) {
            existingSession = list.splice(idx, 1)[0];
          }
        });

        APP_STATE.kronos_week[targetDate] = APP_STATE.kronos_week[targetDate] || [];
        if (existingSession) {
          existingSession.status = "Confirmed";
          existingSession.date = targetDate;
          existingSession.time = targetTime || existingSession.time;
          APP_STATE.kronos_week[targetDate].push(existingSession);
        } else {
          APP_STATE.kronos_week[targetDate].push({
            id: `sess-booking-${Date.now()}`,
            time: targetTime,
            student: req.name || "Student",
            program: req.program || "English Course",
            teacher: "Chihab",
            status: "Confirmed",
            date: targetDate,
            reference: req.reference,
            phone: req.phone || "",
            email: req.email || ""
          });
        }

        saveWorkspaceState();
        renderCurrentView();
        showToast(`Booking ${ref} for ${req.name} approved & added to Kronos on ${targetDate}!`, "success");
      }
      return;
    }

    // 15. Delete Booking Request
    const btnDeleteBooking = e.target.closest('[data-action="delete-booking"]');
    if (btnDeleteBooking) {
      e.stopPropagation();
      const ref = btnDeleteBooking.dataset.ref;
      if (APP_STATE.booking_requests) {
        const idx = APP_STATE.booking_requests.findIndex(r => r.reference === ref);
        if (idx !== -1) {
          APP_STATE.booking_requests.splice(idx, 1);
          Object.keys(APP_STATE.kronos_week).forEach(day => {
            APP_STATE.kronos_week[day] = (APP_STATE.kronos_week[day] || []).filter(s => s.reference !== ref);
          });
          saveWorkspaceState();
          renderCurrentView();
          showToast(`Booking request ${ref} removed.`, "success");
        }
      }
      return;
    }

    // Pagination Next / Prev controls
    const btnPage = e.target.closest('[data-page-action]');
    if (btnPage) {
      e.stopPropagation();
      const action = btnPage.dataset.pageAction;
      const table = btnPage.dataset.table;
      if (PAGINATION[table]) {
        if (action === "prev" && PAGINATION[table].page > 1) {
          PAGINATION[table].page--;
        } else if (action === "next") {
          PAGINATION[table].page++;
        }
        if (table === "era_invoices") renderEra();
        else renderApplications();
      }
      return;
    }

    // 16. Approve Student Application -> Automatically transfer to Kronos & Customers
    const btnApproveApp = e.target.closest('[data-action="approve-student-app"]');
    if (btnApproveApp) {
      e.stopPropagation();
      const id = btnApproveApp.dataset.id;
      const app = (APP_STATE.student_applications || []).find(a => a.id === id);
      if (app) {
        app.status = "Approved";

        // Determine dynamic target ISO date from preferredDate or preferredSchedule
        let targetDate = TODAY_ISO;
        if (/^\d{4}-\d{2}-\d{2}$/.test(app.preferredDate || "")) {
          targetDate = app.preferredDate;
        } else {
          const schedLower = (app.schedule || "").toLowerCase();
          const weekdayMap = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
          const matchedDay = Object.keys(weekdayMap).find(k => schedLower.includes(k));
          if (matchedDay !== undefined) {
            const d = new Date();
            d.setHours(12, 0, 0, 0);
            const diff = (weekdayMap[matchedDay] - d.getDay() + 7) % 7;
            d.setDate(d.getDate() + diff);
            targetDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          }
        }

        // Create confirmed session in Kronos
        const newSession = {
          id: `sess-app-${Date.now()}`,
          time: app.preferredTime || "14:00",
          student: app.name,
          program: app.program || "English Program",
          teacher: "Chihab",
          status: "Confirmed",
          date: targetDate,
          reference: `APP-${Date.now().toString().slice(-4)}`,
          phone: app.phone || "",
          email: app.email || ""
        };

        APP_STATE.kronos_week[targetDate] = APP_STATE.kronos_week[targetDate] || [];
        APP_STATE.kronos_week[targetDate].push(newSession);

        // Add to Customers list
        const custNo = `C-0000${Math.floor(30 + Math.random() * 50)}`;
        APP_STATE.customers.unshift({
          custNo: custNo,
          name: app.name,
          email: app.email,
          phone: app.phone,
          city: "Casablanca",
          status: "Active"
        });

        // Add to Era Invoices
        const newInvId = `INV-00${Math.floor(50 + Math.random() * 50)}`;
        APP_STATE.era_invoices.unshift({
          id: newInvId,
          custNo: custNo,
          name: app.name,
          program: app.program || "English Program",
          mad: 800,
          due: "25 Nov",
          status: "Sent",
          statusClass: "sent",
          address: "Casablanca, Morocco",
          phone: app.phone || "+212 600 000 000",
          email: app.email || "student@example.com",
          reminders: ["Enrollment invoice generated upon approval"]
        });

        saveWorkspaceState();
        renderCurrentView();
        showToast(`Application for ${app.name} approved! Transferred to Kronos schedule and Customers.`, "success");
      }
      return;
    }

    // 17. Deny Student Application
    const btnDenyApp = e.target.closest('[data-action="deny-student-app"]');
    if (btnDenyApp) {
      e.stopPropagation();
      const id = btnDenyApp.dataset.id;
      const app = (APP_STATE.student_applications || []).find(a => a.id === id);
      if (app) {
        app.status = "Denied";
        saveWorkspaceState();
        renderCurrentView();
        showToast(`Application for ${app.name} marked as Denied.`, "success");
      }
      return;
    }

    // 18. Delete Student Application
    const btnDeleteApp = e.target.closest('[data-action="delete-student-app"]');
    if (btnDeleteApp) {
      e.stopPropagation();
      const id = btnDeleteApp.dataset.id;
      if (APP_STATE.student_applications) {
        const idx = APP_STATE.student_applications.findIndex(a => a.id === id);
        if (idx !== -1) {
          const removed = APP_STATE.student_applications.splice(idx, 1)[0];
          saveWorkspaceState();
          renderCurrentView();
          showToast(`Application for ${removed.name} removed.`, "success");
        }
      }
      return;
    }

    // 19. Teacher Application Actions (Approve / Deny / Delete)
    const btnApproveTeach = e.target.closest('[data-action="approve-teacher-app"]');
    if (btnApproveTeach) {
      e.stopPropagation();
      const id = btnApproveTeach.dataset.id;
      const app = (APP_STATE.teacher_applications || []).find(a => a.id === id);
      if (app) {
        app.status = "Approved";
        saveWorkspaceState();
        renderCurrentView();
        showToast(`Teacher application for ${app.name} approved!`, "success");
      }
      return;
    }

    const btnDenyTeach = e.target.closest('[data-action="deny-teacher-app"]');
    if (btnDenyTeach) {
      e.stopPropagation();
      const id = btnDenyTeach.dataset.id;
      const app = (APP_STATE.teacher_applications || []).find(a => a.id === id);
      if (app) {
        app.status = "Denied";
        saveWorkspaceState();
        renderCurrentView();
        showToast(`Teacher application for ${app.name} marked as Denied.`, "success");
      }
      return;
    }

    const btnDeleteTeach = e.target.closest('[data-action="delete-teacher-app"]');
    if (btnDeleteTeach) {
      e.stopPropagation();
      const id = btnDeleteTeach.dataset.id;
      if (APP_STATE.teacher_applications) {
        const idx = APP_STATE.teacher_applications.findIndex(a => a.id === id);
        if (idx !== -1) {
          const removed = APP_STATE.teacher_applications.splice(idx, 1)[0];
          saveWorkspaceState();
          renderCurrentView();
          showToast(`Teacher application for ${removed.name} deleted.`, "success");
        }
      }
      return;
    }

    // 13. Click backdrop to close
    if (e.target.classList.contains('admin-modal-backdrop')) {
      pauseAllGeniusVideos();
      e.target.hidden = true;
    }

    // 20. Customer pagination
    const pageCustomerBtn = e.target.closest('[data-page-customers]');
    if (pageCustomerBtn) {
      PAGINATION.customers.page = parseInt(pageCustomerBtn.dataset.pageCustomers, 10);
      renderCustomers();
      return;
    }

    // 21. Edit Customer
    const btnEditCustomer = e.target.closest('[data-action="edit-customer"]');
    if (btnEditCustomer) {
      e.stopPropagation();
      const custNo = btnEditCustomer.dataset.custno;
      const c = (APP_STATE.customers || []).find(x => x.custNo === custNo);
      if (c) {
        document.getElementById("modalCustomerTitle").textContent = "Edit Customer";
        document.getElementById("editCustomerCustNo").value = custNo;
        document.getElementById("custName").value = c.name || "";
        document.getElementById("custEmail").value = c.email || "";
        document.getElementById("custPhone").value = c.phone || "";
        document.getElementById("custCity").value = c.city || "";
        document.getElementById("custStatus").value = c.status || "Active";
        const delBtn = document.getElementById("btnDeleteCustomerModal");
        if (delBtn) delBtn.style.display = "";
        openModal("modalCustomer");
      }
      return;
    }

    // 22. Delete Customer (table button)
    const btnDeleteCustomer = e.target.closest('[data-action="delete-customer"]');
    if (btnDeleteCustomer) {
      e.stopPropagation();
      const custNo = btnDeleteCustomer.dataset.custno;
      const idx = (APP_STATE.customers || []).findIndex(x => x.custNo === custNo);
      if (idx !== -1) {
        const removed = APP_STATE.customers.splice(idx, 1)[0];
        saveWorkspaceState();
        renderCustomers();
        showToast(`Customer ${removed.name} (${removed.custNo}) deleted.`, "success");
      }
      return;
    }
  });

  // Cross-tab real-time sync for online bookings and applications
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      APP_STATE = loadWorkspaceState();
      renderCurrentView();
    }
  });
  window.addEventListener("splus-data-updated", () => {
    APP_STATE = loadWorkspaceState();
    renderCurrentView();
  });

  // Customer Card Actions in Era
  const btnDeleteInvoiceCard = document.getElementById("btnDeleteInvoice");
  if (btnDeleteInvoiceCard) {
    btnDeleteInvoiceCard.addEventListener("click", () => {
      if (!selectedEraInvoice) return;
      const id = selectedEraInvoice.id;
      const idx = APP_STATE.era_invoices.findIndex(i => i.id === id);
      if (idx !== -1) {
        APP_STATE.era_invoices.splice(idx, 1);
        selectedEraInvoice = APP_STATE.era_invoices[0] || null;
        saveWorkspaceState();
        renderCurrentView();
        showToast(`Invoice ${id} has been deleted.`, "success");
      }
    });
  }

  const btnRecordPaymentCard = document.getElementById("btnRecordPayment");
  if (btnRecordPaymentCard) {
    btnRecordPaymentCard.addEventListener("click", () => {
      if (!selectedEraInvoice) return;
      selectedEraInvoice.status = "Paid";
      selectedEraInvoice.statusClass = "paid";
      selectedEraInvoice.reminders = selectedEraInvoice.reminders || [];
      selectedEraInvoice.reminders.unshift(`Payment of MAD ${selectedEraInvoice.mad} recorded on ${new Date().toLocaleDateString('fr-FR')}`);
      saveWorkspaceState();
      renderCurrentView();
      showToast(`Payment recorded for invoice ${selectedEraInvoice.id}.`, "success");
    });
  }

  const btnSendReminderCard = document.getElementById("btnSendReminder");
  if (btnSendReminderCard) {
    btnSendReminderCard.addEventListener("click", () => {
      if (!selectedEraInvoice) return;
      selectedEraInvoice.reminders = selectedEraInvoice.reminders || [];
      selectedEraInvoice.reminders.unshift(`Reminder sent today to ${selectedEraInvoice.email}`);
      updateEraCustomerCard();
      saveWorkspaceState();
      showToast(`Reminder dispatched to ${selectedEraInvoice.name} (${selectedEraInvoice.email}).`, "success");
    });
  }

  const btnViewArabicInvoiceCard = document.getElementById("btnViewArabicInvoice");
  if (btnViewArabicInvoiceCard) {
    btnViewArabicInvoiceCard.addEventListener("click", () => {
      if (!selectedEraInvoice) return;
      populateArabicInvoiceModal(selectedEraInvoice);
      openModal("modalArabicInvoice");
    });
  }

  // Save Edits from Arabic Invoice back to Era State
  const btnSaveArabicInvoice = document.getElementById("btnSaveArabicInvoice");
  if (btnSaveArabicInvoice) {
    btnSaveArabicInvoice.addEventListener("click", () => {
      if (!selectedEraInvoice) return;
      const newStudent = document.getElementById("invModalStudent")?.textContent.trim();
      const newAmountRaw = document.getElementById("invItemTotal")?.textContent.replace(/[^0-9]/g, '');
      const newDue = document.getElementById("invModalDueDate")?.textContent.trim();

      if (newStudent) selectedEraInvoice.name = newStudent;
      if (newAmountRaw) selectedEraInvoice.mad = Number(newAmountRaw) || selectedEraInvoice.mad;
      if (newDue) selectedEraInvoice.due = newDue;

      saveWorkspaceState();
      renderCurrentView();
      closeModal("modalArabicInvoice");
      showToast(`Changes saved directly to invoice ${selectedEraInvoice.id}!`, "success");
    });
  }

  // Recalculate Arabic Invoice fields live on edit
  const itemQty = document.getElementById("invItemQty");
  const itemRate = document.getElementById("invItemRate");
  const itemTotal = document.getElementById("invItemTotal");
  const amountDue = document.getElementById("invModalAmountDue");
  const summarySubtotal = document.getElementById("invSummarySubtotal");

  function recalcInvoice() {
    if (!itemQty || !itemRate || !itemTotal) return;
    const q = parseFloat(itemQty.textContent.replace(/,/g, ".")) || 0;
    const r = parseFloat(itemRate.textContent.replace(/,/g, ".")) || 0;
    const tot = (q * r).toFixed(2).replace(/\./g, ",");
    itemTotal.textContent = tot;
    if (amountDue) amountDue.textContent = tot;
    if (summarySubtotal) summarySubtotal.textContent = tot;
  }

  if (itemQty) itemQty.addEventListener("input", recalcInvoice);
  if (itemRate) itemRate.addEventListener("input", recalcInvoice);

  // ── CUSTOMER MODULE: Add / Edit / Delete / Search / Pagination ──

  // Search input
  const searchCustomersInput = document.getElementById("searchCustomers");
  if (searchCustomersInput) {
    searchCustomersInput.addEventListener("input", (e) => {
      PAGINATION.customers.search = e.target.value.trim();
      PAGINATION.customers.page = 1;
      renderCustomers();
    });
  }

  // Form submit (Add or Edit)
  const formCustomer = document.getElementById("formCustomer");
  if (formCustomer) {
    formCustomer.addEventListener("submit", (e) => {
      e.preventDefault();
      const editingCustNo = document.getElementById("editCustomerCustNo").value.trim();
      const name  = document.getElementById("custName").value.trim();
      const email = document.getElementById("custEmail").value.trim();
      const phone = document.getElementById("custPhone").value.trim() || "—";
      const city  = document.getElementById("custCity").value.trim() || "—";
      const status = document.getElementById("custStatus").value;

      if (editingCustNo) {
        // Edit existing
        const c = (APP_STATE.customers || []).find(x => x.custNo === editingCustNo);
        if (c) {
          c.name = name; c.email = email; c.phone = phone; c.city = city; c.status = status;
          saveWorkspaceState();
          renderCustomers();
          closeModal("modalCustomer");
          showToast(`Customer ${name} updated successfully.`, "success");
        }
      } else {
        // Add new
        const newNo = `C-${String(Date.now()).slice(-6)}`;
        APP_STATE.customers = APP_STATE.customers || [];
        APP_STATE.customers.unshift({ custNo: newNo, name, email, phone, city, status });
        saveWorkspaceState();
        renderCustomers();
        closeModal("modalCustomer");
        showToast(`Customer ${name} added (${newNo}).`, "success");
      }
    });
  }

  // Delete from modal
  const btnDeleteCustomerModal = document.getElementById("btnDeleteCustomerModal");
  if (btnDeleteCustomerModal) {
    btnDeleteCustomerModal.addEventListener("click", () => {
      const custNo = document.getElementById("editCustomerCustNo").value.trim();
      if (!custNo) return;
      const idx = (APP_STATE.customers || []).findIndex(x => x.custNo === custNo);
      if (idx !== -1) {
        const removed = APP_STATE.customers.splice(idx, 1)[0];
        saveWorkspaceState();
        renderCustomers();
        closeModal("modalCustomer");
        showToast(`Customer ${removed.name} deleted.`, "success");
      }
    });
  }

  // Genius: Sub-tabs, Library Filters, Course Designer, Interactive Player, Faithful Import & Video
  document.addEventListener("click", (e) => {
    const tabBtn = e.target.closest("[data-genius-tab]");
    if (tabBtn) {
      switchGeniusTab(tabBtn.dataset.geniusTab);
      return;
    }

    const levelChip = e.target.closest("[data-level-filter]");
    if (levelChip) {
      geniusLevelFilter = levelChip.dataset.levelFilter || "ALL";
      document.querySelectorAll("[data-level-filter]").forEach(c => c.classList.toggle("active", c === levelChip));
      renderGeniusLibrary();
      return;
    }

    const tplBtn = e.target.closest("[data-template-id]");
    if (tplBtn) {
      const tpl = GENIUS_TEMPLATES[tplBtn.dataset.templateId];
      if (tpl) {
        const cloned = JSON.parse(JSON.stringify(tpl));
        cloned.id = `crs-${Date.now()}`;
        APP_STATE.genius_courses.unshift(cloned);
        selectedGeniusCourse = cloned;
        saveWorkspaceState();
        renderGenius();
        showToast(`Template "${cloned.title}" loaded into Course Studio!`, "success");
      }
      return;
    }

    const themeDot = e.target.closest("[data-theme-color]");
    if (themeDot && selectedGeniusCourse) {
      selectedGeniusCourse.themeColor = themeDot.dataset.themeColor;
      saveWorkspaceState();
      updateCourseBannerPreview(selectedGeniusCourse);
      renderGeniusCourses();
      return;
    }

    const courseItem = e.target.closest("[data-select-course]");
    if (courseItem) {
      const cId = courseItem.dataset.selectCourse;
      selectedGeniusCourse = (APP_STATE.genius_courses || []).find(c => c.id === cId) || null;
      renderGeniusCourses();
      return;
    }

    const moveLessonBtn = e.target.closest("[data-move-course-lesson]");
    if (moveLessonBtn && selectedGeniusCourse) {
      const [idxStr, dirStr] = moveLessonBtn.dataset.moveCourseLesson.split(":");
      const idx = parseInt(idxStr, 10);
      const dir = parseInt(dirStr, 10);
      const arr = selectedGeniusCourse.lessons || [];
      const target = idx + dir;
      if (target >= 0 && target < arr.length) {
        [arr[idx], arr[target]] = [arr[target], arr[idx]];
        saveWorkspaceState();
        renderGeniusCourses();
      }
      return;
    }

    const rmCourseLesson = e.target.closest("[data-remove-course-lesson]");
    if (rmCourseLesson && selectedGeniusCourse) {
      const lId = rmCourseLesson.dataset.removeCourseLesson;
      selectedGeniusCourse.lessons = (selectedGeniusCourse.lessons || []).filter(l => l.id !== lId);
      saveWorkspaceState();
      renderGenius();
      return;
    }

    const moveExBtn = e.target.closest("[data-move-course-ex]");
    if (moveExBtn && selectedGeniusCourse) {
      const [idxStr, dirStr] = moveExBtn.dataset.moveCourseEx.split(":");
      const idx = parseInt(idxStr, 10);
      const dir = parseInt(dirStr, 10);
      const arr = selectedGeniusCourse.exercises || [];
      const target = idx + dir;
      if (target >= 0 && target < arr.length) {
        [arr[idx], arr[target]] = [arr[target], arr[idx]];
        saveWorkspaceState();
        renderGeniusCourses();
      }
      return;
    }

    const rmCourseEx = e.target.closest("[data-remove-course-ex]");
    if (rmCourseEx && selectedGeniusCourse) {
      const exId = rmCourseEx.dataset.removeCourseEx;
      selectedGeniusCourse.exercises = (selectedGeniusCourse.exercises || []).filter(x => x.id !== exId);
      saveWorkspaceState();
      renderGenius();
      return;
    }

    const rmDraftEx = e.target.closest("[data-remove-draft-ex]");
    if (rmDraftEx) {
      const idx = parseInt(rmDraftEx.dataset.removeDraftEx, 10);
      draftLessonExercises.splice(idx, 1);
      renderNewLessonExercisesDraft();
      return;
    }

    // Faithful Material Viewer controls
    const prevBtn = e.target.closest("[data-viewer-prev]");
    const nextBtn = e.target.closest("[data-viewer-next]");
    const jumpBtn = e.target.closest("[data-viewer-jump]");
    const zoomBtn = e.target.closest("[data-viewer-zoom]");
    const lbBtn = e.target.closest("[data-viewer-lightbox]");

    if (prevBtn || nextBtn || jumpBtn || zoomBtn || lbBtn) {
      const viewerId = (prevBtn || nextBtn || jumpBtn || zoomBtn || lbBtn).dataset[
        prevBtn ? "viewerPrev" : nextBtn ? "viewerNext" : jumpBtn ? "viewerJump" : zoomBtn ? "viewerZoom" : "viewerLightbox"
      ];
      const viewer = document.querySelector(`[data-material-viewer="${viewerId}"]`);
      if (!viewer) return;
      const pages = JSON.parse(viewer.dataset.pages || "[]");
      let cur = parseInt(viewer.dataset.currentPage || "0", 10);

      if (zoomBtn) {
        const wrap = viewer.querySelector("[data-viewer-wrap]");
        if (wrap) wrap.classList.toggle("is-zoomed");
        return;
      }
      if (lbBtn) {
        LIGHTBOX_STATE.title = viewer.dataset.title || "Material";
        LIGHTBOX_STATE.pages = pages;
        LIGHTBOX_STATE.index = cur;
        updateLightboxModal();
        openModal("modalMaterialLightbox");
        return;
      }
      if (prevBtn && cur > 0) cur--;
      if (nextBtn && cur < pages.length - 1) cur++;
      if (jumpBtn) cur = parseInt(jumpBtn.dataset.pageIdx || "0", 10);
      viewer.dataset.currentPage = String(cur);
      const img = viewer.querySelector("[data-viewer-img]");
      const cnt = viewer.querySelector("[data-viewer-counter]");
      if (img && pages[cur]) img.src = pages[cur];
      if (cnt) cnt.textContent = `Page ${cur + 1} of ${pages.length}`;
      viewer.querySelectorAll(".genius-material-thumb").forEach((t, i) => t.classList.toggle("active", i === cur));
      return;
    }

    // Interactive Player Stage Actions
    const mcChoice = e.target.closest("[data-mc-choice]");
    if (mcChoice) {
      const grid = mcChoice.closest("[data-mc-correct]");
      const correct = grid?.dataset.mcCorrect || "A";
      const chosen = mcChoice.dataset.mcChoice;
      const isRight = chosen === correct;
      grid.querySelectorAll(".genius-mc-option").forEach(btn => {
        btn.disabled = true;
        if (btn.dataset.mcChoice === correct) btn.classList.add("is-correct");
        else if (btn === mcChoice && !isRight) btn.classList.add("is-wrong");
      });
      awardPlayerXp(isRight ? 30 : 5, isRight);
      const fb = document.getElementById("playerFeedbackArea");
      if (fb) fb.innerHTML = `<div class="genius-feedback-banner ${isRight ? "success" : "error"}">${isRight ? "✓ Spot on! +30 XP" : `✗ Not quite — the correct answer is ${correct}.`}</div>`;
      const xpEl = document.getElementById("playerXpPill");
      const stEl = document.getElementById("playerStreakPill");
      if (xpEl) xpEl.textContent = `⚡ ${PLAYER_STATE.xp} XP`;
      if (stEl) stEl.textContent = `🔥 ${PLAYER_STATE.streak} Streak`;
      return;
    }

    const blankTile = e.target.closest("[data-blank-tile]");
    if (blankTile) {
      const bank = blankTile.closest("[data-blank-correct]");
      const correct = (bank?.dataset.blankCorrect || "").trim().toLowerCase();
      const chosen = (blankTile.dataset.blankTile || "").trim().toLowerCase();
      const isRight = chosen === correct;
      bank.querySelectorAll(".genius-word-tile").forEach(btn => btn.disabled = true);
      blankTile.style.borderColor = isRight ? "#10b981" : "#ef4444";
      blankTile.style.background = isRight ? "#ecfdf5" : "#fef2f2";
      awardPlayerXp(isRight ? 30 : 5, isRight);
      const fb = document.getElementById("playerFeedbackArea");
      if (fb) fb.innerHTML = `<div class="genius-feedback-banner ${isRight ? "success" : "error"}">${isRight ? "✓ Correct word! +30 XP" : `✗ Correct answer: ${bank?.dataset.blankCorrect}`}</div>`;
      const xpEl = document.getElementById("playerXpPill");
      const stEl = document.getElementById("playerStreakPill");
      if (xpEl) xpEl.textContent = `⚡ ${PLAYER_STATE.xp} XP`;
      if (stEl) stEl.textContent = `🔥 ${PLAYER_STATE.streak} Streak`;
      return;
    }

    const scrambleWord = e.target.closest("[data-scramble-word]");
    if (scrambleWord && !scrambleWord.disabled) {
      scrambleWord.disabled = true;
      scrambleWord.classList.add("is-used");
      PLAYER_STATE.scramblePicked.push(scrambleWord.dataset.scrambleWord);
      const dz = document.getElementById("scrambleDropzone");
      if (dz) {
        dz.innerHTML = PLAYER_STATE.scramblePicked.map(w => `<span class="genius-word-tile">${escapeHtmlSafe(w)}</span>`).join("");
      }
      return;
    }

    if (e.target.id === "btnScrambleClear") {
      PLAYER_STATE.scramblePicked = [];
      document.querySelectorAll("[data-scramble-word]").forEach(b => { b.disabled = false; b.classList.remove("is-used"); });
      const dz = document.getElementById("scrambleDropzone");
      if (dz) dz.innerHTML = `<span style="color:var(--admin-muted);font-size:12.5px;">Click words below in order...</span>`;
      return;
    }

    if (e.target.id === "btnScrambleCheck") {
      const bank = document.getElementById("scrambleBank");
      const target = (bank?.dataset.scrambleTarget || "").trim().toLowerCase();
      const attempt = PLAYER_STATE.scramblePicked.join(" ").trim().toLowerCase();
      const isRight = attempt === target;
      awardPlayerXp(isRight ? 35 : 5, isRight);
      const fb = document.getElementById("playerFeedbackArea");
      if (fb) fb.innerHTML = `<div class="genius-feedback-banner ${isRight ? "success" : "error"}">${isRight ? "✓ Perfect sentence! +35 XP" : `✗ Expected: ${bank?.dataset.scrambleTarget}`}</div>`;
      const xpEl = document.getElementById("playerXpPill");
      const stEl = document.getElementById("playerStreakPill");
      if (xpEl) xpEl.textContent = `⚡ ${PLAYER_STATE.xp} XP`;
      if (stEl) stEl.textContent = `🔥 ${PLAYER_STATE.streak} Streak`;
      return;
    }

    if (e.target.closest("#playerFlashcard")) {
      e.target.closest("#playerFlashcard").classList.toggle("is-flipped");
      return;
    }

    if (e.target.id === "btnFlashcardClaim") {
      awardPlayerXp(25, true);
      PLAYER_STATE.stepIndex++;
      renderInteractivePlayer();
      return;
    }

    if (e.target.id === "btnSpeakingTimerToggle") {
      if (PLAYER_STATE.timerRunning) {
        clearInterval(PLAYER_STATE.timerInterval);
        PLAYER_STATE.timerInterval = null;
        PLAYER_STATE.timerRunning = false;
        e.target.textContent = "▶ Resume Timer";
      } else {
        PLAYER_STATE.timerRunning = true;
        e.target.textContent = "⏸ Pause";
        PLAYER_STATE.timerInterval = setInterval(() => {
          if (PLAYER_STATE.timerSeconds > 0) {
            PLAYER_STATE.timerSeconds--;
            const ro = document.getElementById("speakingTimerReadout");
            if (ro) ro.textContent = `0:${String(PLAYER_STATE.timerSeconds).padStart(2, "0")}`;
          } else {
            clearInterval(PLAYER_STATE.timerInterval);
            PLAYER_STATE.timerInterval = null;
            PLAYER_STATE.timerRunning = false;
            showToast("Time's up! Great speaking sprint.", "success");
          }
        }, 1000);
      }
      return;
    }

    if (e.target.id === "btnSpeakingTimerReset") {
      if (PLAYER_STATE.timerInterval) clearInterval(PLAYER_STATE.timerInterval);
      PLAYER_STATE.timerInterval = null;
      PLAYER_STATE.timerRunning = false;
      PLAYER_STATE.timerSeconds = 45;
      const ro = document.getElementById("speakingTimerReadout");
      const tg = document.getElementById("btnSpeakingTimerToggle");
      if (ro) ro.textContent = "0:45";
      if (tg) tg.textContent = "▶ Start 45s Timer";
      return;
    }

    if (e.target.id === "btnSpeakingClaim" || e.target.id === "btnWritingClaim") {
      if (PLAYER_STATE.timerInterval) clearInterval(PLAYER_STATE.timerInterval);
      PLAYER_STATE.timerInterval = null;
      PLAYER_STATE.timerRunning = false;
      awardPlayerXp(40, true);
      PLAYER_STATE.stepIndex++;
      renderInteractivePlayer();
      return;
    }

    if (e.target.id === "btnPlayerCompleteModule") {
      pauseAllGeniusVideos();
      awardPlayerXp(50, null);
      PLAYER_STATE.stepIndex++;
      PLAYER_STATE.scramblePicked = [];
      renderInteractivePlayer();
      return;
    }

    if (e.target.id === "btnPlayerNextStep") {
      pauseAllGeniusVideos();
      if (PLAYER_STATE.timerInterval) clearInterval(PLAYER_STATE.timerInterval);
      PLAYER_STATE.timerInterval = null;
      PLAYER_STATE.timerRunning = false;
      PLAYER_STATE.stepIndex++;
      PLAYER_STATE.scramblePicked = [];
      renderInteractivePlayer();
      return;
    }

    if (e.target.id === "btnPlayerPlayAgain") {
      startInteractivePlayer(PLAYER_STATE.sourceKey);
      return;
    }

    if (e.target.id === "btnPlayerBackStudio") {
      switchGeniusTab("courses");
      return;
    }

    const btnPreviewDispatch = e.target.closest('[data-action="preview-dispatch"]');
    if (btnPreviewDispatch) {
      const id = btnPreviewDispatch.dataset.id;
      const d = (APP_STATE.learner_dispatches || []).find(x => x.id === id);
      if (d) {
        const titleEl = document.getElementById("dispatchPreviewTitle");
        const bodyEl = document.getElementById("dispatchPreviewBody");
        if (titleEl) titleEl.textContent = `${d.kind === "course" ? "Course" : "Lesson"}: ${d.title}`;
        if (bodyEl) {
          let html = `<p style="margin-top:0;"><strong>Learner:</strong> ${escapeHtmlSafe(d.learner)} · <strong>Level:</strong> ${escapeHtmlSafe(d.level || "B1")} · <strong>Due:</strong> ${escapeHtmlSafe(d.dueDate || "—")}</p>`;
          if (d.description || d.notes) {
            html += `<div style="padding:12px;background:#f8fafc;border-radius:8px;margin-bottom:12px;">${escapeHtmlSafe(d.description || d.notes)}</div>`;
          }
          if (d.video) {
            html += renderVideoPlayerCard(d.video, d.title);
          }
          if (d.attachment) {
            html += renderFaithfulMaterialViewer(d.attachment, `dispatch-mat-${d.id}`);
          }
          if ((d.lessons || []).length > 0) {
            html += `<h4 style="margin:14px 0 6px;">Modules (${d.lessons.length})</h4><ul style="padding-left:18px;margin:0;">` +
              d.lessons.map(l => `<li style="margin-bottom:10px;"><strong>${escapeHtmlSafe(l.title)}</strong> (${escapeHtmlSafe(l.duration || "45 min")})${l.notes ? ` — ${escapeHtmlSafe(l.notes)}` : ""}${l.video ? renderVideoPlayerCard(l.video, l.title) : ""}${l.attachment ? renderFaithfulMaterialViewer(l.attachment, `dispatch-mod-${l.id}`) : ""}</li>`).join("") +
              `</ul>`;
          }
          if ((d.exercises || []).length > 0) {
            html += `<h4 style="margin:14px 0 6px;">Interactive Activities (${d.exercises.length})</h4><ol style="padding-left:18px;margin:0;">` +
              d.exercises.map(ex => `<li style="margin-bottom:6px;"><span class="badge-pill sent">${escapeHtmlSafe(ex.type)}</span> <strong>${escapeHtmlSafe(ex.prompt)}</strong>${ex.answer ? `<div style="color:#64748b;font-size:12.5px;">${escapeHtmlSafe(ex.answer)}</div>` : ""}</li>`).join("") +
              `</ol>`;
          }
          bodyEl.innerHTML = html;
        }
        openModal("modalDispatchPreview");
      }
      return;
    }

    const btnLaunchDispatch = e.target.closest('[data-action="launch-dispatch"]');
    if (btnLaunchDispatch) {
      const id = btnLaunchDispatch.dataset.id;
      switchGeniusTab("player");
      startInteractivePlayer(`dispatch:${id}`);
      return;
    }

    const btnDeleteDispatch = e.target.closest('[data-action="delete-dispatch"]');
    if (btnDeleteDispatch) {
      const id = btnDeleteDispatch.dataset.id;
      APP_STATE.learner_dispatches = (APP_STATE.learner_dispatches || []).filter(x => x.id !== id);
      saveWorkspaceState();
      renderGenius();
      showToast("Dispatched item removed.", "success");
      return;
    }
  });

  // Live Writing Word Counter in Interactive Player
  document.addEventListener("input", (e) => {
    if (e.target.id === "playerWritingInput") {
      const words = e.target.value.trim().split(/\s+/).filter(Boolean).length;
      const wc = document.getElementById("playerWordCount");
      if (wc) wc.textContent = `${words} word${words === 1 ? "" : "s"}`;
    }
  });

  // Lightbox Navigation
  function updateLightboxModal() {
    const titleEl = document.getElementById("lightboxTitle");
    const cntEl = document.getElementById("lightboxCounter");
    const imgEl = document.getElementById("lightboxImg");
    const prevEl = document.getElementById("btnLightboxPrev");
    const nextEl = document.getElementById("btnLightboxNext");
    const total = LIGHTBOX_STATE.pages.length;
    if (titleEl) titleEl.textContent = LIGHTBOX_STATE.title || "Material Page";
    if (cntEl) cntEl.textContent = `Page ${LIGHTBOX_STATE.index + 1} of ${total}`;
    if (imgEl && LIGHTBOX_STATE.pages[LIGHTBOX_STATE.index]) imgEl.src = LIGHTBOX_STATE.pages[LIGHTBOX_STATE.index];
    if (prevEl) prevEl.disabled = LIGHTBOX_STATE.index <= 0;
    if (nextEl) nextEl.disabled = LIGHTBOX_STATE.index >= total - 1;
  }

  document.getElementById("btnLightboxPrev")?.addEventListener("click", () => {
    if (LIGHTBOX_STATE.index > 0) { LIGHTBOX_STATE.index--; updateLightboxModal(); }
  });
  document.getElementById("btnLightboxNext")?.addEventListener("click", () => {
    if (LIGHTBOX_STATE.index < LIGHTBOX_STATE.pages.length - 1) { LIGHTBOX_STATE.index++; updateLightboxModal(); }
  });

  // Search & Selection Inputs
  document.getElementById("geniusLessonSearch")?.addEventListener("input", (e) => {
    geniusSearchQuery = e.target.value || "";
    renderGeniusLibrary();
  });

  const pushNameInput = document.getElementById("geniusPushLessonName");
  const dueInput = document.getElementById("geniusDueDate");
  if (pushNameInput) pushNameInput.addEventListener("input", () => updateGeniusSelection(false));
  if (dueInput) dueInput.addEventListener("input", () => updateGeniusSelection(false));

  document.getElementById("btnLaunchInteractiveMode")?.addEventListener("click", () => {
    switchGeniusTab("player");
    loadFirstAvailablePlayerSource();
  });

  document.getElementById("btnPlaySelectedLesson")?.addEventListener("click", () => {
    if (!selectedGeniusLesson) { showToast("Select a lesson first.", "error"); return; }
    switchGeniusTab("player");
    startInteractivePlayer(`lesson:${selectedGeniusLesson.id}`);
  });

  document.getElementById("btnPlayCurrentCourse")?.addEventListener("click", () => {
    if (!selectedGeniusCourse) { showToast("Select or create a course first.", "error"); return; }
    switchGeniusTab("player");
    startInteractivePlayer(`course:${selectedGeniusCourse.id}`);
  });

  document.getElementById("playerSourceSelect")?.addEventListener("change", (e) => {
    if (e.target.value) startInteractivePlayer(e.target.value);
  });

  document.getElementById("btnPlayerRestart")?.addEventListener("click", () => {
    if (PLAYER_STATE.sourceKey) startInteractivePlayer(PLAYER_STATE.sourceKey);
  });

  // Push Lesson to Learner
  const btnPushLesson = document.getElementById("btnPushLesson");
  if (btnPushLesson) {
    btnPushLesson.addEventListener("click", () => {
      const studentInputVal = document.getElementById("geniusStudentSelect")?.value.trim() || "";
      const due = document.getElementById("geniusDueDate")?.value || "Fri 20 Nov";
      const customName = document.getElementById("geniusPushLessonName")?.value.trim() || "";
      const lessonTitle = customName || (selectedGeniusLesson ? selectedGeniusLesson.title : "");
      if (!lessonTitle) {
        showToast("Please type a lesson name or select one from the library.", "error");
        return;
      }

      const recipients = studentInputVal ? [studentInputVal] : ["All Learners"];
      const snapshotEx = selectedGeniusLesson && selectedGeniusLesson.title === lessonTitle
        ? JSON.parse(JSON.stringify(selectedGeniusLesson.exercises || []))
        : [];
      const snapshotNotes = selectedGeniusLesson && selectedGeniusLesson.title === lessonTitle ? (selectedGeniusLesson.notes || "") : "";
      const snapshotAttachment = selectedGeniusLesson && selectedGeniusLesson.title === lessonTitle && selectedGeniusLesson.attachment
        ? JSON.parse(JSON.stringify(selectedGeniusLesson.attachment))
        : null;
      const snapshotVideo = selectedGeniusLesson && selectedGeniusLesson.title === lessonTitle && selectedGeniusLesson.video
        ? JSON.parse(JSON.stringify(selectedGeniusLesson.video))
        : null;

      APP_STATE.learner_dispatches = APP_STATE.learner_dispatches || [];
      recipients.forEach(learner => {
        APP_STATE.learner_dispatches.unshift({
          id: `disp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          kind: "lesson",
          learner,
          title: lessonTitle,
          level: selectedGeniusLesson ? selectedGeniusLesson.level : "B1",
          duration: selectedGeniusLesson ? selectedGeniusLesson.duration : "45 min",
          notes: snapshotNotes,
          attachment: snapshotAttachment,
          video: snapshotVideo,
          exercises: snapshotEx,
          dueDate: due,
          sentAt: new Date().toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })
        });
      });

      APP_STATE.notifications.unshift({
        id: `notif-${Date.now()}`,
        time: "Just now",
        title: `Lesson "${lessonTitle}" pushed to ${recipients.join(", ")} (due ${due}).`,
        type: "Genius"
      });
      saveWorkspaceState();
      renderGenius();
      showToast(`Lesson "${lessonTitle}" pushed to ${recipients.join(", ")}!`, "success");
    });
  }

  // Course Studio: Blank, Save, Delete, Insert Library Lesson, Add Module, Fill Fun Example, Add Activity, Send Whole Course
  function createBlankCourse() {
    const newC = {
      id: `crs-${Date.now()}`,
      title: "New Custom Course",
      level: "B1",
      program: "Business English",
      themeColor: "indigo",
      description: "",
      lessons: [],
      exercises: []
    };
    APP_STATE.genius_courses = APP_STATE.genius_courses || [];
    APP_STATE.genius_courses.unshift(newC);
    selectedGeniusCourse = newC;
    saveWorkspaceState();
    switchGeniusTab("courses");
    renderGenius();
  }

  document.getElementById("btnCourseCreateQuick")?.addEventListener("click", createBlankCourse);

  document.getElementById("btnSaveCourse")?.addEventListener("click", () => {
    if (!selectedGeniusCourse) return;
    selectedGeniusCourse.title = document.getElementById("courseTitleInput").value.trim() || "Untitled Course";
    selectedGeniusCourse.level = document.getElementById("courseLevelSelect").value;
    selectedGeniusCourse.program = document.getElementById("courseProgramInput").value.trim() || "English";
    selectedGeniusCourse.description = document.getElementById("courseDescInput").value.trim();
    saveWorkspaceState();
    renderGenius();
    showToast(`Course "${selectedGeniusCourse.title}" saved!`, "success");
  });

  document.getElementById("btnDeleteCourse")?.addEventListener("click", () => {
    if (!selectedGeniusCourse) return;
    const removedTitle = selectedGeniusCourse.title;
    APP_STATE.genius_courses = (APP_STATE.genius_courses || []).filter(c => c.id !== selectedGeniusCourse.id);
    selectedGeniusCourse = APP_STATE.genius_courses[0] || null;
    saveWorkspaceState();
    renderGenius();
    showToast(`Course "${removedTitle}" deleted.`, "success");
  });

  document.getElementById("btnInsertLibraryLesson")?.addEventListener("click", () => {
    if (!selectedGeniusCourse) { showToast("Create or select a course first.", "error"); return; }
    const lId = document.getElementById("courseInsertLibrarySelect")?.value;
    if (!lId) { showToast("Choose a lesson from the Library dropdown.", "error"); return; }
    const libLesson = (APP_STATE.genius_lessons || []).find(l => l.id === lId);
    if (!libLesson) return;

    selectedGeniusCourse.lessons = selectedGeniusCourse.lessons || [];
    selectedGeniusCourse.lessons.push({
      id: `cl-${Date.now()}`,
      title: libLesson.title,
      duration: libLesson.duration || "45 min",
      notes: libLesson.notes || "",
      attachment: libLesson.attachment ? JSON.parse(JSON.stringify(libLesson.attachment)) : null,
      video: libLesson.video ? JSON.parse(JSON.stringify(libLesson.video)) : null
    });
    if (Array.isArray(libLesson.exercises) && libLesson.exercises.length) {
      selectedGeniusCourse.exercises = selectedGeniusCourse.exercises || [];
      libLesson.exercises.forEach(ex => {
        selectedGeniusCourse.exercises.push({
          id: `ce-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          type: ex.type,
          prompt: ex.prompt,
          answer: ex.answer || ""
        });
      });
    }
    saveWorkspaceState();
    renderGenius();
    showToast(`Inserted "${libLesson.title}" into course!`, "success");
  });

  document.getElementById("btnAddLessonToCourse")?.addEventListener("click", () => {
    if (!selectedGeniusCourse) { showToast("Create or select a course first.", "error"); return; }
    const titleEl = document.getElementById("courseAddLessonTitle");
    const durEl = document.getElementById("courseAddLessonDuration");
    const notesEl = document.getElementById("courseAddLessonNotes");
    const title = titleEl?.value.trim();
    if (!title) { showToast("Enter a module title.", "error"); return; }
    selectedGeniusCourse.lessons = selectedGeniusCourse.lessons || [];
    selectedGeniusCourse.lessons.push({
      id: `cl-${Date.now()}`,
      title,
      duration: durEl?.value.trim() || "45 min",
      notes: notesEl?.value.trim() || ""
    });
    if (titleEl) titleEl.value = "";
    if (notesEl) notesEl.value = "";
    saveWorkspaceState();
    renderGenius();
  });

  document.getElementById("btnFillFunExample")?.addEventListener("click", () => {
    const type = document.getElementById("courseAddExType")?.value || "Multiple Choice";
    const sample = FUN_ACTIVITY_EXAMPLES[type] || FUN_ACTIVITY_EXAMPLES["Multiple Choice"];
    const pEl = document.getElementById("courseAddExPrompt");
    const aEl = document.getElementById("courseAddExAnswer");
    if (pEl) pEl.value = sample.prompt;
    if (aEl) aEl.value = sample.answer;
  });

  document.getElementById("btnFillLessonFunExample")?.addEventListener("click", () => {
    const type = document.getElementById("lessonExType")?.value || "Multiple Choice";
    const sample = FUN_ACTIVITY_EXAMPLES[type] || FUN_ACTIVITY_EXAMPLES["Multiple Choice"];
    const pEl = document.getElementById("lessonExPrompt");
    const aEl = document.getElementById("lessonExAnswer");
    if (pEl) pEl.value = sample.prompt;
    if (aEl) aEl.value = sample.answer;
  });

  document.getElementById("btnAddExToCourse")?.addEventListener("click", () => {
    if (!selectedGeniusCourse) { showToast("Create or select a course first.", "error"); return; }
    const type = document.getElementById("courseAddExType")?.value || "Multiple Choice";
    const promptEl = document.getElementById("courseAddExPrompt");
    const answerEl = document.getElementById("courseAddExAnswer");
    const prompt = promptEl?.value.trim();
    if (!prompt) { showToast("Enter an activity question or prompt.", "error"); return; }
    selectedGeniusCourse.exercises = selectedGeniusCourse.exercises || [];
    selectedGeniusCourse.exercises.push({
      id: `ce-${Date.now()}`,
      type,
      prompt,
      answer: answerEl?.value.trim() || ""
    });
    if (promptEl) promptEl.value = "";
    if (answerEl) answerEl.value = "";
    saveWorkspaceState();
    renderGenius();
  });

  document.getElementById("btnSendWholeCourse")?.addEventListener("click", () => {
    if (!selectedGeniusCourse) { showToast("Select a course first.", "error"); return; }
    const studentVal = document.getElementById("courseSendStudentSelect")?.value.trim() || "";
    const due = document.getElementById("courseSendDueDate")?.value || "Fri 20 Nov";
    const recipients = studentVal ? [studentVal] : ["All Learners"];

    APP_STATE.learner_dispatches = APP_STATE.learner_dispatches || [];
    recipients.forEach(learner => {
      APP_STATE.learner_dispatches.unshift({
        id: `disp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        kind: "course",
        learner,
        title: selectedGeniusCourse.title,
        level: selectedGeniusCourse.level,
        program: selectedGeniusCourse.program,
        description: selectedGeniusCourse.description,
        lessons: JSON.parse(JSON.stringify(selectedGeniusCourse.lessons || [])),
        exercises: JSON.parse(JSON.stringify(selectedGeniusCourse.exercises || [])),
        dueDate: due,
        sentAt: new Date().toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })
      });
    });

    APP_STATE.notifications.unshift({
      id: `notif-${Date.now()}`,
      time: "Just now",
      title: `Full Course "${selectedGeniusCourse.title}" sent to ${recipients.join(", ")}!`,
      type: "Genius"
    });
    saveWorkspaceState();
    renderGenius();
    showToast(`Course "${selectedGeniusCourse.title}" sent to ${recipients.join(", ")}!`, "success");
  });

  // =========================================================================
  // FAITHFUL MULTI-FORMAT LESSON IMPORT (ZERO OCR) & VIDEO UPLOADER
  // =========================================================================
  async function loadPdfJsLib() {
    if (window._splusPdfJs) return window._splusPdfJs;
    const mod = await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.min.mjs");
    try {
      const workerResp = await fetch("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs");
      const workerCode = await workerResp.text();
      const workerBlob = new Blob([workerCode], { type: "application/javascript" });
      mod.GlobalWorkerOptions.workerSrc = URL.createObjectURL(workerBlob);
    } catch (_) {
      // Fallback handled by disableWorker: true in getDocument
    }
    window._splusPdfJs = mod;
    return mod;
  }

  function probeVideoDuration(blob) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const vid = document.createElement("video");
      vid.preload = "metadata";
      vid.onloadedmetadata = () => {
        const dur = formatDurationSeconds(vid.duration);
        URL.revokeObjectURL(url);
        resolve(dur);
      };
      vid.onerror = () => {
        URL.revokeObjectURL(url);
        resolve("");
      };
      vid.src = url;
    });
  }

  async function handleVideoFileSelected(file) {
    if (!file) return;
    const statusEl = document.getElementById("newLessonVideoStatus");
    const previewEl = document.getElementById("newLessonVideoPreview");
    const clearBtn = document.getElementById("btnClearLessonVideo");
    const urlInput = document.getElementById("newLessonVideoUrl");
    if (urlInput) urlInput.value = "";
    if (statusEl) { statusEl.style.display = "block"; statusEl.textContent = `Saving video "${file.name}" to IndexedDB...`; }

    const mediaId = `vid-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    await saveMediaAsset(mediaId, file, { kind: "video", fileName: file.name, mimeType: file.type });
    const duration = await probeVideoDuration(file);
    draftLessonVideo = {
      sourceType: "blob",
      mediaId,
      fileName: file.name,
      mimeType: file.type || "video/mp4",
      sizeBytes: file.size,
      duration
    };
    if (statusEl) statusEl.textContent = `✓ Video attached: ${file.name}${duration ? ` (${duration})` : ""}`;
    if (clearBtn) clearBtn.style.display = "inline-flex";
    if (previewEl) {
      previewEl.style.display = "block";
      previewEl.innerHTML = renderVideoPlayerCard(draftLessonVideo, file.name);
    }
  }

  async function handleImportFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const statusEl = document.getElementById("newLessonImportStatus");
    const previewEl = document.getElementById("newLessonFilePreview");
    const titleEl = document.getElementById("newLessonTitle");
    const formatEl = document.getElementById("newLessonFormat");
    const showStatus = (msg) => { if (statusEl) { statusEl.style.display = "block"; statusEl.textContent = msg; } };

    // Handle dropped video files seamlessly
    const videoFile = files.find(f => f.type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(f.name));
    if (videoFile) {
      await handleVideoFileSelected(videoFile);
    }
    const materialFiles = files.filter(f => f !== videoFile);
    if (!materialFiles.length) return;

    const first = materialFiles[0];
    if (titleEl && !titleEl.value.trim()) {
      titleEl.value = first.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
    }
    if (formatEl) formatEl.value = "Faithful Imported Material";

    const lowerName = first.name.toLowerCase();

    // 1. JSON Lesson Export
    if (lowerName.endsWith(".json")) {
      try {
        const parsed = JSON.parse(await first.text());
        if (titleEl && parsed.title) titleEl.value = parsed.title;
        if (parsed.level && document.getElementById("newLessonLevel")) document.getElementById("newLessonLevel").value = parsed.level;
        if (parsed.program && document.getElementById("newLessonProgram")) document.getElementById("newLessonProgram").value = parsed.program;
        if (parsed.duration && document.getElementById("newLessonDuration")) document.getElementById("newLessonDuration").value = parsed.duration;
        if (parsed.notes && document.getElementById("newLessonNotes")) document.getElementById("newLessonNotes").value = parsed.notes;
        if (Array.isArray(parsed.exercises)) {
          draftLessonExercises = parsed.exercises;
          renderNewLessonExercisesDraft();
        }
        if (parsed.attachment) draftLessonAttachment = parsed.attachment;
        if (parsed.video) draftLessonVideo = parsed.video;
        showStatus(`✓ Imported JSON lesson "${parsed.title || first.name}".`);
        if (previewEl && draftLessonAttachment) {
          previewEl.style.display = "block";
          previewEl.innerHTML = renderFaithfulMaterialViewer(draftLessonAttachment, "modal-mat-preview");
        }
      } catch (err) {
        showStatus("Could not parse JSON file.");
      }
      return;
    }

    // 2. HTML Worksheet (Sanitized iframe srcdoc)
    if (lowerName.endsWith(".html") || lowerName.endsWith(".htm")) {
      const cleanHtml = sanitizeImportedHtml(await first.text());
      const mediaId = `html-${Date.now()}`;
      await saveMediaAsset(mediaId, new Blob([cleanHtml], { type: "text/html" }), { kind: "html", fileName: first.name, textContent: cleanHtml });
      draftLessonAttachment = { kind: "html", fileName: first.name, mediaId };
      showStatus(`✓ Faithful HTML worksheet attached (${first.name}).`);
      if (previewEl) {
        previewEl.style.display = "block";
        previewEl.innerHTML = renderFaithfulMaterialViewer(draftLessonAttachment, "modal-mat-preview");
      }
      return;
    }

    // 3. Markdown / Structured Doc (Formatted S+ Sheet)
    if (lowerName.endsWith(".md") || lowerName.endsWith(".txt")) {
      const rawText = await first.text();
      const mediaId = `md-${Date.now()}`;
      await saveMediaAsset(mediaId, new Blob([rawText], { type: "text/plain" }), { kind: "markdown", fileName: first.name, textContent: rawText });
      draftLessonAttachment = { kind: "markdown", fileName: first.name, mediaId };
      showStatus(`✓ Formatted lesson sheet attached (${first.name}).`);
      if (previewEl) {
        previewEl.style.display = "block";
        previewEl.innerHTML = renderFaithfulMaterialViewer(draftLessonAttachment, "modal-mat-preview");
      }
      return;
    }

    // 4. PDF (pdfjs-dist canvas rendering up to 20 pages, with native embed fallback)
    if (lowerName.endsWith(".pdf") || first.type === "application/pdf") {
      const pdfMediaId = `pdf-${Date.now()}`;
      await saveMediaAsset(pdfMediaId, first, { kind: "pdf", fileName: first.name });
      showStatus(`Rendering PDF pages onto canvas (preserving exact layout)...`);
      try {
        const pdfjsLib = await loadPdfJsLib();
        const arrayBuf = await first.arrayBuffer();
        let pdfDoc;
        try {
          pdfDoc = await pdfjsLib.getDocument({ data: arrayBuf }).promise;
        } catch (_) {
          pdfDoc = await pdfjsLib.getDocument({ data: arrayBuf, disableWorker: true }).promise;
        }
        const maxPages = Math.min(pdfDoc.numPages, 20);
        const pageMediaIds = [];
        for (let p = 1; p <= maxPages; p++) {
          showStatus(`Rendering PDF page ${p} of ${maxPages}...`);
          const page = await pdfDoc.getPage(p);
          const viewport = page.getViewport({ scale: 1.75 });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
          const jpegBlob = await new Promise(res => canvas.toBlob(res, "image/jpeg", 0.9));
          const pageId = `pdfp-${Date.now()}-${p}`;
          await saveMediaAsset(pageId, jpegBlob, { kind: "page", fileName: `${first.name} - Page ${p}` });
          pageMediaIds.push(pageId);
        }
        draftLessonAttachment = { kind: "pages", fileName: first.name, pdfMediaId, pageMediaIds };
        showStatus(`✓ Rendered ${maxPages} faithful PDF page(s) from ${first.name}.`);
      } catch (err) {
        console.warn("PDF canvas fallback to native embed:", err);
        draftLessonAttachment = { kind: "pdf-fallback", fileName: first.name, pdfMediaId };
        showStatus(`✓ PDF attached using native browser viewer (${first.name}).`);
      }
      if (previewEl) {
        previewEl.style.display = "block";
        previewEl.innerHTML = renderFaithfulMaterialViewer(draftLessonAttachment, "modal-mat-preview");
      }
      return;
    }

    // 5. Images (1 or multiple book page photos)
    const imageFiles = materialFiles.filter(f => f.type.startsWith("image/"));
    if (imageFiles.length > 0) {
      showStatus(`Optimizing ${imageFiles.length} book page image(s)...`);
      const pageMediaIds = [];
      for (let i = 0; i < imageFiles.length; i++) {
        const imgFile = imageFiles[i];
        const pageId = `imgp-${Date.now()}-${i}`;
        await saveMediaAsset(pageId, imgFile, { kind: "page", fileName: imgFile.name });
        pageMediaIds.push(pageId);
      }
      draftLessonAttachment = {
        kind: "pages",
        fileName: imageFiles.length === 1 ? imageFiles[0].name : `${imageFiles.length} Book Pages`,
        pageMediaIds
      };
      showStatus(`✓ Attached ${pageMediaIds.length} faithful page image(s).`);
      if (previewEl) {
        previewEl.style.display = "block";
        previewEl.innerHTML = renderFaithfulMaterialViewer(draftLessonAttachment, "modal-mat-preview");
      }
    }
  }

  // Main Material Dropzone & Input
  const dropzone = document.getElementById("newLessonDropzone");
  const fileInput = document.getElementById("newLessonFileInput");
  if (fileInput) {
    fileInput.addEventListener("change", (e) => handleImportFiles(e.target.files));
  }
  if (dropzone) {
    ["dragenter", "dragover"].forEach(ev => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("is-dragover"); }));
    ["dragleave", "drop"].forEach(ev => dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("is-dragover"); }));
    dropzone.addEventListener("drop", (e) => handleImportFiles(e.dataTransfer?.files));
  }

  // Video Dropzone, Input, URL & Clear
  const vDropzone = document.getElementById("newLessonVideoDropzone");
  const vInput = document.getElementById("newLessonVideoInput");
  const vUrlInput = document.getElementById("newLessonVideoUrl");
  const vClearBtn = document.getElementById("btnClearLessonVideo");

  if (vInput) {
    vInput.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (f) handleVideoFileSelected(f);
    });
  }
  if (vDropzone) {
    ["dragenter", "dragover"].forEach(ev => vDropzone.addEventListener(ev, (e) => { e.preventDefault(); vDropzone.classList.add("is-dragover"); }));
    ["dragleave", "drop"].forEach(ev => vDropzone.addEventListener(ev, (e) => { e.preventDefault(); vDropzone.classList.remove("is-dragover"); }));
    vDropzone.addEventListener("drop", (e) => {
      const f = Array.from(e.dataTransfer?.files || []).find(x => x.type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(x.name));
      if (f) handleVideoFileSelected(f);
    });
  }
  if (vUrlInput) {
    vUrlInput.addEventListener("input", () => {
      const raw = vUrlInput.value.trim();
      const statusEl = document.getElementById("newLessonVideoStatus");
      const previewEl = document.getElementById("newLessonVideoPreview");
      if (!raw) {
        if (draftLessonVideo?.sourceType !== "blob") {
          draftLessonVideo = null;
          if (statusEl) statusEl.style.display = "none";
          if (previewEl) { previewEl.innerHTML = ""; previewEl.style.display = "none"; }
          if (vClearBtn) vClearBtn.style.display = "none";
        }
        return;
      }
      const parsed = parseSafeVideoUrl(raw);
      if (!parsed) {
        if (statusEl) { statusEl.style.display = "block"; statusEl.textContent = "Enter a valid https:// YouTube, Vimeo, or direct .mp4/.webm/.mov URL."; }
        return;
      }
      if (vInput) vInput.value = "";
      draftLessonVideo = parsed;
      if (statusEl) { statusEl.style.display = "block"; statusEl.textContent = `✓ Linked ${parsed.provider} video.`; }
      if (vClearBtn) vClearBtn.style.display = "inline-flex";
      if (previewEl) {
        previewEl.style.display = "block";
        previewEl.innerHTML = renderVideoPlayerCard(draftLessonVideo, parsed.title);
      }
    });
  }
  if (vClearBtn) {
    vClearBtn.addEventListener("click", () => {
      draftLessonVideo = null;
      if (vInput) vInput.value = "";
      if (vUrlInput) vUrlInput.value = "";
      vClearBtn.style.display = "none";
      const statusEl = document.getElementById("newLessonVideoStatus");
      const previewEl = document.getElementById("newLessonVideoPreview");
      if (statusEl) { statusEl.textContent = ""; statusEl.style.display = "none"; }
      if (previewEl) { previewEl.innerHTML = ""; previewEl.style.display = "none"; }
    });
  }

  // Add Exercise inside Create Lesson Modal
  const btnAddLessonEx = document.getElementById("btnAddLessonEx");
  if (btnAddLessonEx) {
    btnAddLessonEx.addEventListener("click", () => {
      const type = document.getElementById("lessonExType")?.value || "Multiple Choice";
      const promptEl = document.getElementById("lessonExPrompt");
      const answerEl = document.getElementById("lessonExAnswer");
      const prompt = promptEl?.value.trim();
      if (!prompt) {
        showToast("Enter an activity question or prompt.", "error");
        return;
      }
      draftLessonExercises.push({
        type,
        prompt,
        answer: answerEl?.value.trim() || ""
      });
      if (promptEl) promptEl.value = "";
      if (answerEl) answerEl.value = "";
      renderNewLessonExercisesDraft();
    });
  }

  const btnDeleteLessonCard = document.getElementById("btnDeleteLesson");
  if (btnDeleteLessonCard) {
    btnDeleteLessonCard.addEventListener("click", () => {
      if (!selectedGeniusLesson) return;
      const id = selectedGeniusLesson.id;
      const idx = APP_STATE.genius_lessons.findIndex(l => l.id === id);
      if (idx !== -1) {
        const removed = APP_STATE.genius_lessons.splice(idx, 1)[0];
        selectedGeniusLesson = APP_STATE.genius_lessons[0] || null;
        saveWorkspaceState();
        renderCurrentView();
        showToast(`Lesson "${removed.title}" deleted.`, "success");
      }
    });
  }

  // Approve All Timesheets
  const btnApproveTimesheet = document.getElementById("btnApproveTimesheet");
  if (btnApproveTimesheet) {
    btnApproveTimesheet.addEventListener("click", () => {
      let approvedCount = 0;
      Object.keys(APP_STATE.kronos_week).forEach(day => {
        APP_STATE.kronos_week[day].forEach(s => {
          if (s.status === "Pending") {
            s.status = "Confirmed";
            approvedCount++;
          }
        });
      });
      saveWorkspaceState();
      renderCurrentView();
      showToast(`Approved ${approvedCount} pending session(s). Timesheet is fully confirmed!`, "success");
    });
  }

  // Kronos Scroll & Date Navigation Buttons
  const btnScrollLeft = document.getElementById("kronosScrollLeft");
  if (btnScrollLeft) {
    btnScrollLeft.addEventListener("click", () => {
      const container = document.getElementById("kronosScrollContainer");
      if (container) container.scrollBy({ left: -420, behavior: "smooth" });
    });
  }

  const btnScrollRight = document.getElementById("kronosScrollRight");
  if (btnScrollRight) {
    btnScrollRight.addEventListener("click", () => {
      const container = document.getElementById("kronosScrollContainer");
      if (container) container.scrollBy({ left: 420, behavior: "smooth" });
    });
  }

  const btnToday = document.getElementById("kronosTodayBtn");
  if (btnToday) {
    btnToday.addEventListener("click", () => {
      kronosAnchorDate = new Date();
      renderKronos();
      setTimeout(scrollKronosToToday, 60);
    });
  }

  const jumpInput = document.getElementById("kronosJumpDate");
  if (jumpInput) {
    jumpInput.addEventListener("change", (e) => {
      const targetDate = e.target.value;
      if (!targetDate) return;
      kronosAnchorDate = new Date(targetDate + "T12:00:00");
      renderKronos();
      setTimeout(() => {
        const col = document.querySelector(`[data-kronos-col="${targetDate}"]`);
        const container = document.getElementById("kronosScrollContainer");
        if (col && container) {
          container.scrollTo({
            left: col.offsetLeft - (container.clientWidth / 2) + (col.offsetWidth / 2),
            behavior: "smooth"
          });
          col.style.boxShadow = "0 0 0 3px var(--admin-primary)";
          setTimeout(() => { col.style.boxShadow = ""; }, 1500);
        }
      }, 80);
    });
  }

  // Submit Book Session
  const formBookSession = document.getElementById("formBookSession");
  if (formBookSession) {
    formBookSession.addEventListener("submit", (e) => {
      e.preventDefault();
      const student = document.getElementById("sessionStudentName").value.trim();
      const prog = document.getElementById("sessionProgram").value.trim();
      const dateVal = document.getElementById("sessionDate").value;
      const time = document.getElementById("sessionTime").value.trim();
      const teacher = document.getElementById("sessionTeacher").value.trim() || "Chihab";

      if (dateVal < TODAY_ISO) {
        showToast("Cannot book sessions on past dates. Booking is disabled for past dates.", "error");
        return;
      }

      const newSession = {
        id: `sess-${Date.now()}`,
        time: time,
        student: student,
        program: prog,
        teacher: teacher,
        status: "Confirmed",
        date: dateVal
      };

      APP_STATE.kronos_week[dateVal] = APP_STATE.kronos_week[dateVal] || [];
      APP_STATE.kronos_week[dateVal].push(newSession);
      saveWorkspaceState();
      renderCurrentView();
      closeModal("modalBookSession");
      formBookSession.reset();
      showToast(`Session booked for ${student} on ${dateVal} at ${time}.`, "success");
    });
  }

  // Submit Edit Session
  const formEditSession = document.getElementById("formEditSession");
  if (formEditSession) {
    formEditSession.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!editingSessionContext) return;
      const { id } = editingSessionContext;
      const newDate = document.getElementById("editSessionDate").value;
      const newStudent = document.getElementById("editSessionStudent").value.trim();
      const newProg = document.getElementById("editSessionProgram").value.trim();
      const newTime = document.getElementById("editSessionTime").value.trim();
      const newStatus = document.getElementById("editSessionStatus").value;

      const found = findSessionAndBucket(id);
      if (found) {
        APP_STATE.kronos_week[found.bucket].splice(found.index, 1);
        const session = found.session;
        session.student = newStudent;
        session.program = newProg;
        session.time = newTime;
        session.status = newStatus;
        session.date = newDate;

        APP_STATE.kronos_week[newDate] = APP_STATE.kronos_week[newDate] || [];
        APP_STATE.kronos_week[newDate].push(session);

        saveWorkspaceState();
        renderCurrentView();
        closeModal("modalEditSession");
        showToast("Session updated successfully!", "success");
      }
    });
  }

  // Modal Delete Session from Edit Dialog
  const btnModalDeleteSession = document.getElementById("btnModalDeleteSession");
  if (btnModalDeleteSession) {
    btnModalDeleteSession.addEventListener("click", () => {
      if (!editingSessionContext) return;
      const { id } = editingSessionContext;
      const found = findSessionAndBucket(id);
      if (found) {
        APP_STATE.kronos_week[found.bucket].splice(found.index, 1);
        saveWorkspaceState();
        renderCurrentView();
        closeModal("modalEditSession");
        showToast("Session deleted from schedule.", "success");
      }
    });
  }

  // Submit New Lesson (with Format, Notes & Exercises)
  const formNewLesson = document.getElementById("formNewLesson");
  if (formNewLesson) {
    formNewLesson.addEventListener("submit", (e) => {
      e.preventDefault();
      const format = document.getElementById("newLessonFormat")?.value || "Structured Lesson + Exercises";
      const title = document.getElementById("newLessonTitle").value.trim();
      const level = document.getElementById("newLessonLevel").value;
      const prog = document.getElementById("newLessonProgram").value.trim();
      const duration = document.getElementById("newLessonDuration").value.trim();
      const notes = document.getElementById("newLessonNotes")?.value.trim() || "";

      const newLesson = {
        id: `les-${Date.now()}`,
        format,
        title,
        level,
        program: prog,
        duration,
        notes,
        attachment: draftLessonAttachment ? JSON.parse(JSON.stringify(draftLessonAttachment)) : null,
        video: draftLessonVideo ? JSON.parse(JSON.stringify(draftLessonVideo)) : null,
        exercises: JSON.parse(JSON.stringify(draftLessonExercises))
      };

      APP_STATE.genius_lessons.unshift(newLesson);
      selectedGeniusLesson = newLesson;
      draftLessonExercises = [];
      draftLessonAttachment = null;
      draftLessonVideo = null;
      saveWorkspaceState();
      renderCurrentView();
      closeModal("modalNewLesson");
      formNewLesson.reset();
      renderNewLessonExercisesDraft();
      showToast(`Lesson "${title}" (${newLesson.exercises.length} activit${newLesson.exercises.length === 1 ? "y" : "ies"}) added to library!`, "success");
    });
  }

  // Submit New Invoice
  const formNewInvoice = document.getElementById("formNewInvoice");
  if (formNewInvoice) {
    formNewInvoice.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("invStudentName").value.trim();
      const program = document.getElementById("invProgram").value.trim();
      const mad = Number(document.getElementById("invAmount").value) || 500;
      const due = document.getElementById("invDueDate").value.trim();

      const newInvId = `INV-00${Math.floor(48 + Math.random() * 50)}`;
      const newCustNo = `C-0000${Math.floor(25 + Math.random() * 30)}`;

      const newInv = {
        id: newInvId,
        custNo: newCustNo,
        name: name,
        program: program,
        mad: mad,
        due: due,
        status: "Sent",
        statusClass: "sent",
        address: "Casablanca, Morocco",
        phone: "+212 600 000 000",
        email: `${name.toLowerCase().replace(/\s+/g, '')}@example.com`,
        reminders: [`Invoice generated on ${new Date().toLocaleDateString('fr-FR')}`]
      };

      APP_STATE.era_invoices.unshift(newInv);
      selectedEraInvoice = newInv;
      saveWorkspaceState();
      renderCurrentView();
      closeModal("modalNewInvoice");
      formNewInvoice.reset();
      showToast(`Invoice ${newInvId} generated for ${name} (MAD ${mad})!`, "success");
    });
  }

  // Sign out button
  if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
      if (supabase) {
        await supabase.auth.signOut();
      }
      window.location.href = "admin-login.html";
    });
  }
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.hidden = false;
}

function closeModal(id) {
  pauseAllGeniusVideos();
  const el = document.getElementById(id);
  if (el) el.hidden = true;
}

// Check Supabase Auth
async function checkSupabaseAuth() {
  if (!supabase) return;
  try {
    const { data: userRes } = await supabase.auth.getUser();
    if (userRes && userRes.user) {
      if (userEmailEl) userEmailEl.textContent = userRes.user.email;
    } else {
      if (userEmailEl) userEmailEl.textContent = "admin@splusacademy.com";
    }
  } catch (err) {
    console.log("Supabase session check:", err);
  }
}

// Initial Boot
document.addEventListener("DOMContentLoaded", () => {
  setupEvents();
  renderCurrentView();
  hydrateAllMediaAssets().then(() => renderCurrentView());
  checkSupabaseAuth();
  setTimeout(scrollKronosToToday, 100);
});
