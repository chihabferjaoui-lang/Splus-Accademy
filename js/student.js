import {
  backendConfigured,
  getSignedInUser,
  getSupabaseClient
} from "./supabase-client.js";
import { submitPublicRequest } from "./public-submissions.js";

const message = document.querySelector("[data-portal-message]");
const loading = document.querySelector("[data-loading]");
const dashboard = document.querySelector("[data-student-dashboard]");
const profileForm = document.querySelector("[data-profile-form]");
const learningStatus = document.querySelector("[data-learning-status]");
const localeSelect = profileForm.elements.locale;

const hasLocalApi = !window.location.hostname.endsWith(".github.io") && window.location.protocol !== "file:";

let currentUser = null;
let currentAccessToken = "";
let hasSupabaseAuth = false;
let studentModulesAvailable = false;
let supabaseSessionsCache = [];
let academyScheduleCache = [];
let academyStudentName = "";
let teacherProgressCache = [];
let teacherFluencyGradeCache = null;
let teacherFluencyHistoryCache = [];
let activeScheduleFilter = "upcoming";
let activeModuleLevelFilter = "ALL";
let activeCourseTab = "saved";
let activeModuleTrackFilter = "";
let activeQuizState = null;

// Speaking Practice Studio state
let drillInterval = null;
let drillSeconds = 0;
let mediaRecorder = null;
let recordedChunks = [];
let activeMicStream = null;
let recordedAudioUrl = "";

const LOCAL_NOTIFICATIONS_KEY = "splus_student_notifications_v1";
const LOCAL_GAMIFICATION_PREFIX = "splus_student_gamification_v1:";

const COURSE_CATALOG = [
  {
    id: "business-english",
    title: "Business English",
    category: "Professional Fluency",
    levels: "B1 – C1",
    summary: "Meetings, executive emails, presentations, and client negotiations with live coaching.",
    moduleIds: ["mod-exec-email", "mod-meeting-vocab", "mod-persuasive-pitch", "mod-exec-debate"]
  },
  {
    id: "exam-preparation",
    title: "Exam Preparation (IELTS / TOEFL)",
    category: "Target Score Track",
    levels: "B1 – C2",
    summary: "Timed speaking Part 2 storytelling, academic precision, and high-band structure drills.",
    moduleIds: ["mod-ielts-part2", "mod-c2-rhetoric"]
  },
  {
    id: "day-to-day-english",
    title: "Day-to-Day English",
    category: "Everyday Confidence",
    levels: "A1 – B1",
    summary: "Natural small talk, travel situations, café ordering, and confident real-world conversation.",
    moduleIds: ["mod-a1-greetings", "mod-fluency-cafes"]
  },
  {
    id: "speaking-accelerator",
    title: "Speaking Fluency Accelerator",
    category: "Live Voice Practice",
    levels: "A2 – C1",
    summary: "Rapid-response speaking drills, pronunciation rhythm, and conversation stamina.",
    moduleIds: ["mod-fluency-cafes", "mod-meeting-vocab", "mod-ielts-part2", "mod-persuasive-pitch"]
  },
  {
    id: "private-tutoring",
    title: "1-on-1 Private Tutoring",
    category: "Custom Coaching",
    levels: "A1 – C2",
    summary: "Tailored grammar repair, pronunciation feedback, and career-specific roleplay.",
    moduleIds: ["mod-a1-greetings", "mod-exec-email", "mod-exec-debate", "mod-c2-rhetoric"]
  }
];

const NEW_MODULES = [
  {
    id: "mod-a1-greetings",
    courseId: "day-to-day-english",
    level: "A1",
    program: "Day-to-Day English",
    title: "Confident First Introductions",
    duration: "15 min",
    xp: 90,
    summary: "Master warm greetings, names, origins, and natural follow-up questions.",
    stages: [
      {
        heading: "Stage 1 · Core Greeting Phrases",
        phrase: "Hi, I'm pleased to meet you. What brings you to Casablanca?",
        tip: "Keep your tone open and connect your greeting with one easy question.",
        task: "Say the phrase out loud twice, stressing 'pleased' and 'brings'."
      },
      {
        heading: "Stage 2 · Mini Dialogue Flow",
        phrase: "A: How is your week going so far? — B: Really well, thanks! I started a new English course.",
        tip: "Avoid stopping at just 'Fine, thank you.' Add one short detail to keep the conversation alive.",
        task: "Practice answering with your own real job or study detail."
      },
      {
        heading: "Stage 3 · Warm Sign-Off",
        phrase: "It was great talking with you. Let's catch up again soon!",
        tip: "Use a friendly falling intonation at the end of 'again soon.'",
        task: "Complete this stage to bank your full module XP."
      }
    ]
  },
  {
    id: "mod-fluency-cafes",
    courseId: "day-to-day-english",
    level: "A2",
    program: "Day-to-Day English",
    title: "Natural Café & Travel Requests",
    duration: "20 min",
    xp: 100,
    summary: "Order smoothly, ask polite follow-ups, and handle quick changes without hesitation.",
    stages: [
      {
        heading: "Stage 1 · Polite Softening",
        phrase: "Could I possibly get an iced latte with oat milk, please?",
        tip: "'Could I possibly' or 'Could I get' sounds much more natural than 'Give me.'",
        task: "Listen to the rhythm and practice making two café requests."
      },
      {
        heading: "Stage 2 · Clarifying Details",
        phrase: "Excuse me, does this sandwich come with a side salad or fries?",
        tip: "Group 'come with a' smoothly together as one connected phrase.",
        task: "Speak the question clearly at steady conversation speed."
      },
      {
        heading: "Stage 3 · Handling Mistakes Gracefully",
        phrase: "No problem at all—could we swap this for the sparkling water when you have a moment?",
        tip: "Calm, polite phrasing resolves issues effortlessly.",
        task: "Wrap up the module to claim your completion bonus."
      }
    ]
  },
  {
    id: "mod-exec-email",
    courseId: "business-english",
    level: "B1",
    program: "Business English",
    title: "Writing Clear Business Updates",
    duration: "25 min",
    xp: 120,
    summary: "Turn long, hesitant messages into crisp action-focused updates for clients and teams.",
    stages: [
      {
        heading: "Stage 1 · Direct Opening Line",
        phrase: "I am writing to share a brief update on Thursday's client timeline and next steps.",
        tip: "State your purpose in the very first sentence so busy readers immediately follow.",
        task: "Read the sentence aloud and draft a 1-line update for your own work."
      },
      {
        heading: "Stage 2 · Requesting Action Clearly",
        phrase: "Could you please confirm your availability by Wednesday at 3:00 PM?",
        tip: "Always pair requests with a clear deadline rather than writing 'as soon as possible.'",
        task: "Practice turning 'Reply fast please' into this polite professional ask."
      },
      {
        heading: "Stage 3 · Confident Closing",
        phrase: "Please let me know if any adjustments are needed before we finalize.",
        tip: "Short closings sound assured and cooperative.",
        task: "Mark this stage done to complete the module."
      }
    ]
  },
  {
    id: "mod-meeting-vocab",
    courseId: "business-english",
    level: "B1",
    program: "Business English",
    title: "High-Impact Meeting Phrases",
    duration: "25 min",
    xp: 120,
    summary: "Interrupt politely, transition topics smoothly, and summarize team decisions aloud.",
    stages: [
      {
        heading: "Stage 1 · Jumping In Politely",
        phrase: "If I could just add one quick point here before we move on...",
        tip: "Use a rising-then-level tone so teammates welcome your contribution.",
        task: "Repeat this bridge phrase three times at natural speed."
      },
      {
        heading: "Stage 2 · Aligning Decisions",
        phrase: "Just to make sure we are aligned, the product team will lead the draft and engineering will review Friday.",
        tip: "Recapping owners + dates prevents misunderstandings and shows leadership.",
        task: "Practice summarizing a real meeting task using this structure."
      },
      {
        heading: "Stage 3 · Guiding Next Steps",
        phrase: "Let's circle back on the budget figures once the updated quote arrives.",
        tip: "'Circle back' is natural everyday business English.",
        task: "Finish the final stage to unlock XP."
      }
    ]
  },
  {
    id: "mod-ielts-part2",
    courseId: "exam-preparation",
    level: "B2",
    program: "Exam Preparation",
    title: "IELTS Speaking Part 2 Storytelling",
    duration: "30 min",
    xp: 140,
    summary: "Structure a vivid 2-minute story effortlessly with strong transitions and sensory detail.",
    stages: [
      {
        heading: "Stage 1 · Instant Hook Opening",
        phrase: "One memorable experience that genuinely changed my perspective happened two summers ago.",
        tip: "Never start with 'Today I will talk about...' — open directly with vivid framing.",
        task: "Deliver your opening hook cleanly in under 5 seconds."
      },
      {
        heading: "Stage 2 · Building Rich Contrast",
        phrase: "At first I felt slightly overwhelmed; however, within an hour I found my rhythm.",
        tip: "Using contrast markers ('however', 'nevertheless') boosts Coherence & Cohesion scores.",
        task: "Speak a two-sentence contrast story from your own experience."
      },
      {
        heading: "Stage 3 · Reflective Ending",
        phrase: "Looking back, that challenge taught me why consistent practice beats last-minute cramming.",
        tip: "End calmly on a clear takeaway instead of running out of things to say.",
        task: "Complete this stage to earn full B2 storytelling credit."
      }
    ]
  },
  {
    id: "mod-persuasive-pitch",
    courseId: "speaking-accelerator",
    level: "B2",
    program: "Speaking Fluency",
    title: "Persuasive Client Proposals",
    duration: "30 min",
    xp: 140,
    summary: "Present benefits over features, handle pricing objections calmly, and win agreement.",
    stages: [
      {
        heading: "Stage 1 · Outcome-First Framing",
        phrase: "What this approach solves for your team is the three-hour weekly reporting bottleneck.",
        tip: "Anchor on the problem solved before naming any product details.",
        task: "Deliver this sentence with confident pauses around 'for your team'."
      },
      {
        heading: "Stage 2 · Responding to Objections",
        phrase: "I completely understand why timeline certainty matters most here—let's break it into weekly milestones.",
        tip: "Validate first, pivot calmly second.",
        task: "Roleplay responding to a budget or deadline question aloud."
      },
      {
        heading: "Stage 3 · Clear Call to Action",
        phrase: "Shall we lock in a 15-minute kickoff on Monday to map out week one?",
        tip: "Propose a specific, low-friction next step.",
        task: "Finish the module to bank XP."
      }
    ]
  },
  {
    id: "mod-exec-debate",
    courseId: "business-english",
    level: "C1",
    program: "Business English",
    title: "Executive Debate & Diplomatic Nuance",
    duration: "35 min",
    xp: 160,
    summary: "Disagree tactfully, hedge claims accurately, and defend complex positions under pressure.",
    stages: [
      {
        heading: "Stage 1 · Diplomatic Pushback",
        phrase: "While I see the merit in expanding immediately, the operational risk may outweigh short-term gains.",
        tip: "'While I see the merit in...' softens disagreement without weakening your argument.",
        task: "Practice delivering this pushback at a measured, composed pace."
      },
      {
        heading: "Stage 2 · Precision Hedging",
        phrase: "The data strongly suggests a correlation, though further testing is warranted before committing.",
        tip: "C1 speakers distinguish certainty from strong probability naturally.",
        task: "Replace 'definitely proves' with precise hedging language."
      },
      {
        heading: "Stage 3 · Decisive Synthesis",
        phrase: "In light of both constraints, a phased rollout strikes the most practical balance.",
        tip: "Conclude debates by synthesizing opposing views into one clear path forward.",
        task: "Complete this stage to earn C1 XP credit."
      }
    ]
  },
  {
    id: "mod-c2-rhetoric",
    courseId: "exam-preparation",
    level: "C2",
    program: "Mastery Rhetoric",
    title: "C2 Inversion, Nuance & Rhetoric",
    duration: "35 min",
    xp: 180,
    summary: "Wield negative inversion, subtle register shifts, and idiomatic precision effortlessly.",
    stages: [
      {
        heading: "Stage 1 · Emphatic Inversion",
        phrase: "Not only did the pilot exceed engagement benchmarks, but it also halved onboarding friction.",
        tip: "Use emphatic negative inversion selectively in key keynote or essay moments.",
        task: "Deliver this sentence with crisp stress on 'Not only' and 'also'."
      },
      {
        heading: "Stage 2 · Register Adaptation",
        phrase: "Should unforeseen bottlenecks arise, we retain ample contingency capacity to pivot cleanly.",
        tip: "Formal conditional inversion signals effortless command in executive settings.",
        task: "Contrast how you would phrase this casually vs formally."
      },
      {
        heading: "Stage 3 · Nuanced Conclusion",
        phrase: "Ultimately, sustainable fluency stems less from memorized rules than from deliberate daily dialogue.",
        tip: "Parallel comparisons ('less from X than from Y') create memorable rhetoric.",
        task: "Complete the final mastery module!"
      }
    ]
  }
];

const QUIZ_DECKS = [
  { id: "quiz-a1", title: "A1 Foundations Sprint", level: "A1", count: 5, xpBase: 100, description: "Core present tense, everyday vocabulary, and polite basics." },
  { id: "quiz-a2", title: "A2 Everyday Fluency Check", level: "A2", count: 5, xpBase: 110, description: "Travel, routines, simple past, and practical conversations." },
  { id: "quiz-b1", title: "B1 Real-World Builder", level: "B1", count: 5, xpBase: 120, description: "Conditionals, workplace vocabulary, and natural transitions." },
  { id: "quiz-b2", title: "B2 Fluent Precision Challenge", level: "B2", count: 5, xpBase: 140, description: "Nuanced phrasing, collocations, and complex reading logic." },
  { id: "quiz-c1", title: "C1 Executive Mastery", level: "C1", count: 5, xpBase: 160, description: "Inversion, diplomatic hedging, and high-level formal prose." },
  { id: "quiz-c2", title: "C2 Mastery Boss Round", level: "C2", count: 5, xpBase: 180, description: "Peak nuance, idioms, and precision grammar under streak pressure." }
];

const SPEAKING_PROMPTS = [
  {
    id: "sp-a2-daily",
    level: "A2",
    title: "Daily Routine & Weekend Plans",
    prompt: "Describe your typical weekday morning and one activity you are looking forward to this weekend. Aim for 4–6 connected sentences."
  },
  {
    id: "sp-b1-standup",
    level: "B1",
    title: "Work / Study Progress Update",
    prompt: "Give a 45-second spoken update on a project or skill you worked on this week: what went well, one challenge, and your next step."
  },
  {
    id: "sp-b2-pitch",
    level: "B2",
    title: "Recommending a Smart Solution",
    prompt: "Imagine a teammate wants to rush a client deliverable without testing. Explain politely why a quick review saves time overall."
  },
  {
    id: "sp-c1-debate",
    level: "C1",
    title: "Weighing Trade-Offs Diplomaticaly",
    prompt: "Argue both sides of remote vs in-person collaboration for ambitious language learners, then state your clear conclusion."
  }
];

const RANKS = [
  { level: 1, title: "Fluent Starter", minXp: 0 },
  { level: 2, title: "Active Speaker", minXp: 500 },
  { level: 3, title: "Conversation Builder", minXp: 1000 },
  { level: 4, title: "Confident Communicator", minXp: 1700 },
  { level: 5, title: "Executive Speaker", minXp: 2500 },
  { level: 6, title: "S+ Mastery Fellow", minXp: 3500 }
];

const BADGES = [
  {
    id: "badge-first-steps",
    title: "First Steps",
    desc: "Reach 300+ XP in your portal",
    check: (st) => st.xp >= 300,
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/></svg>`
  },
  {
    id: "badge-streak",
    title: "Streak Keeper",
    desc: "Maintain a 3+ day study streak",
    check: (st) => st.streakDays >= 3,
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L4 14h7l-1 8 10-12h-7z"/></svg>`
  },
  {
    id: "badge-module",
    title: "Module Finisher",
    desc: "Complete at least 1 New Module",
    check: (st) => Object.values(st.moduleProgress || {}).some((m) => m.completed),
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`
  },
  {
    id: "badge-quiz",
    title: "Quiz Ace",
    desc: "Score 80%+ on any CEFR quiz",
    check: (st) => (st.quizHistory || []).some((q) => q.score >= 80),
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg>`
  },
  {
    id: "badge-voice",
    title: "Voice Rising",
    desc: "Reach 20+ speaking minutes this week",
    check: (st) => (st.speakingMinutesWeek || 0) >= 20,
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`
  },
  {
    id: "badge-collector",
    title: "Course Collector",
    desc: "Save 2+ S+ courses to your library",
    check: (st) => (st.savedCourses || []).length >= 2,
    icon: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`
  }
];

function defaultGamificationState() {
  return {
    xp: 280,
    streakDays: 3,
    lastActivityDate: "",
    activeWeekDays: [todayDayCode()],
    savedCourses: ["business-english", "speaking-accelerator"],
    moduleProgress: {
      "mod-exec-email": { completedStages: [0, 1], completed: false },
      "mod-fluency-cafes": { completedStages: [0, 1, 2], completed: true }
    },
    quizHistory: [],
    speakingLogs: [],
    speakingMinutesWeek: 15,
    weeklySpeakingGoal: 60,
    dailyQuestsDate: getTodayIsoLocal(),
    dailyQuestsDone: [],
    checkedInSessions: [],
    completedAssignments: []
  };
}

let gamificationState = defaultGamificationState();

function todayDayCode() {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[new Date().getDay()];
}

function getTodayIsoLocal() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function showToast(text) {
  const el = document.getElementById("spToast");
  if (!el) return;
  el.textContent = text;
  el.classList.add("is-visible");
  window.clearTimeout(el._timer);
  el._timer = window.setTimeout(() => el.classList.remove("is-visible"), 2800);
}

function showMessage(text, kind = "info") {
  message.textContent = text;
  message.dataset.kind = kind;
}

function formatDate(value) {
  if (!value) return "—";
  const includesTime = value.includes("T");
  const date = new Date(includesTime ? value : `${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: includesTime ? "short" : undefined
  }).format(date);
}

function appendCell(row, value) {
  const cell = document.createElement("td");
  if (value instanceof Node) cell.append(value);
  else cell.textContent = value == null || value === "" ? "—" : String(value);
  row.append(cell);
}

function fillTable(body, rows, columnCount, emptyText) {
  if (!body) return;
  body.replaceChildren();
  if (!rows.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = columnCount;
    cell.textContent = emptyText;
    row.append(cell);
    body.append(row);
    return;
  }
  rows.forEach((values) => {
    const row = document.createElement("tr");
    values.forEach((value) => appendCell(row, value));
    body.append(row);
  });
}

function emptyPanel(container, text, kind = "empty") {
  if (!container) return;
  container.replaceChildren();
  const paragraph = document.createElement("p");
  paragraph.className = kind === "error" ? "portal-message" : "portal-empty";
  if (kind === "error") paragraph.dataset.kind = "error";
  paragraph.textContent = text;
  container.append(paragraph);
}

function emptyTable(body, columnCount, text) {
  if (!body) return;
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = columnCount;
  cell.textContent = text;
  row.append(cell);
  body.replaceChildren(row);
}

function statusBadge(status) {
  const badge = document.createElement("span");
  badge.className = "portal-status";
  badge.dataset.status = status;
  badge.textContent = status.replaceAll("_", " ");
  return badge;
}

// ============================================================
// Gamification Persistence & Reward Helpers
// ============================================================
function computeLevelInfo(xp) {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXp) current = r;
  }
  const idx = RANKS.indexOf(current);
  const next = RANKS[idx + 1];
  if (!next) {
    const extraLevel = current.level + Math.floor((xp - current.minXp) / 1000);
    const bandStart = current.minXp + (extraLevel - current.level) * 1000;
    const pct = Math.min(100, Math.round(((xp - bandStart) / 1000) * 100));
    return {
      level: extraLevel,
      title: current.title,
      pct,
      toNext: 1000 - (xp - bandStart),
      nextLevel: extraLevel + 1
    };
  }
  const span = next.minXp - current.minXp;
  const into = xp - current.minXp;
  return {
    level: current.level,
    title: current.title,
    pct: Math.min(100, Math.round((into / span) * 100)),
    toNext: Math.max(0, next.minXp - xp),
    nextLevel: next.level
  };
}

function ensureDailyQuestReset() {
  const today = getTodayIsoLocal();
  if (gamificationState.dailyQuestsDate !== today) {
    gamificationState.dailyQuestsDate = today;
    gamificationState.dailyQuestsDone = [];
  }
}

async function saveGamificationState() {
  if (currentUser?.id) {
    try {
      localStorage.setItem(`${LOCAL_GAMIFICATION_PREFIX}${currentUser.id}`, JSON.stringify(gamificationState));
    } catch {
      // Ignore storage quota issues
    }
  }
  if (hasLocalApi) {
    try {
      const headers = {
        "Content-Type": "application/json",
        "X-Requested-With": "SPlusWorkspace"
      };
      if (currentAccessToken) headers.Authorization = `Bearer ${currentAccessToken}`;
      await fetch("api/student/gamification", {
        method: "PUT",
        credentials: "same-origin",
        headers,
        body: JSON.stringify({ state: gamificationState })
      });
    } catch {
      // Offline / local fallback already saved
    }
  }
}

async function loadGamificationState() {
  let localSaved = null;
  if (currentUser?.id) {
    try {
      const raw = localStorage.getItem(`${LOCAL_GAMIFICATION_PREFIX}${currentUser.id}`);
      if (raw) localSaved = JSON.parse(raw);
    } catch {
      localSaved = null;
    }
  }

  let remoteSaved = null;
  if (hasLocalApi) {
    try {
      const headers = {};
      if (currentAccessToken) headers.Authorization = `Bearer ${currentAccessToken}`;
      const resp = await fetch("api/student/gamification", {
        credentials: "same-origin",
        cache: "no-store",
        headers
      });
      if (resp.ok) {
        const payload = await resp.json();
        if (payload?.state) remoteSaved = payload.state;
      }
    } catch {
      remoteSaved = null;
    }
  }

  const chosen = (remoteSaved && (!localSaved || (remoteSaved.xp || 0) >= (localSaved.xp || 0)))
    ? remoteSaved
    : (localSaved || defaultGamificationState());

  gamificationState = {
    ...defaultGamificationState(),
    ...chosen,
    moduleProgress: chosen.moduleProgress || defaultGamificationState().moduleProgress,
    savedCourses: Array.isArray(chosen.savedCourses) ? chosen.savedCourses : defaultGamificationState().savedCourses,
    quizHistory: Array.isArray(chosen.quizHistory) ? chosen.quizHistory : [],
    speakingLogs: Array.isArray(chosen.speakingLogs) ? chosen.speakingLogs : [],
    activeWeekDays: Array.isArray(chosen.activeWeekDays) ? chosen.activeWeekDays : [],
    dailyQuestsDone: Array.isArray(chosen.dailyQuestsDone) ? chosen.dailyQuestsDone : [],
    checkedInSessions: Array.isArray(chosen.checkedInSessions) ? chosen.checkedInSessions : [],
    completedAssignments: Array.isArray(chosen.completedAssignments) ? chosen.completedAssignments : []
  };
  ensureDailyQuestReset();
}

function markStudyActivityToday() {
  const today = getTodayIsoLocal();
  if (gamificationState.lastActivityDate !== today) {
    if (gamificationState.lastActivityDate) {
      const prev = new Date(`${gamificationState.lastActivityDate}T00:00:00`);
      const curr = new Date(`${today}T00:00:00`);
      const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
      gamificationState.streakDays = diffDays === 1 ? gamificationState.streakDays + 1 : 1;
    } else if (!gamificationState.streakDays) {
      gamificationState.streakDays = 1;
    }
    gamificationState.lastActivityDate = today;
  }
  const dayCode = todayDayCode();
  if (!gamificationState.activeWeekDays.includes(dayCode)) {
    gamificationState.activeWeekDays.push(dayCode);
  }
}

async function awardXp(amount, reason, questKey = "") {
  ensureDailyQuestReset();
  const prevLevel = computeLevelInfo(gamificationState.xp).level;
  gamificationState.xp += Math.max(0, Math.round(amount));
  markStudyActivityToday();

  let questBonus = 0;
  if (questKey && !gamificationState.dailyQuestsDone.includes(questKey)) {
    gamificationState.dailyQuestsDone.push(questKey);
    questBonus = 50;
    gamificationState.xp += questBonus;
  }

  const nextLevel = computeLevelInfo(gamificationState.xp).level;
  renderGamificationHub();
  await saveGamificationState();

  const totalGain = Math.round(amount) + questBonus;
  if (nextLevel > prevLevel) {
    showToast(`Level ${nextLevel} unlocked! +${totalGain} XP · ${reason}`);
  } else if (questBonus > 0) {
    showToast(`+${totalGain} XP (${reason} + Daily Quest Bonus)`);
  } else {
    showToast(`+${totalGain} XP · ${reason}`);
  }
}

// ============================================================
// Gamification Hub Rendering
// ============================================================
function renderGamificationHub() {
  ensureDailyQuestReset();
  const info = computeLevelInfo(gamificationState.xp);
  const rankEl = document.getElementById("spRankLabel");
  const xpTotalEl = document.getElementById("spXpTotal");
  const xpToNextEl = document.getElementById("spXpToNext");
  const xpFillEl = document.getElementById("spXpProgressFill");
  const xpTrackEl = document.getElementById("spXpProgressTrack");
  const streakEl = document.getElementById("spStreakMetric");
  const speakingEl = document.getElementById("spSpeakingWeekMetric");
  const badgesMetricEl = document.getElementById("spBadgesCountMetric");
  const firstName = (profileForm?.elements?.fullName?.value || "").trim().split(/\s+/)[0];
  const heroTitle = document.getElementById("spHeroHeading");

  if (heroTitle) {
    heroTitle.textContent = firstName ? `Welcome back, ${firstName}` : "Welcome back to your learning arena";
  }
  if (rankEl) rankEl.textContent = `Level ${info.level} · ${info.title}`;
  if (xpTotalEl) xpTotalEl.textContent = `${gamificationState.xp.toLocaleString()} XP`;
  if (xpToNextEl) xpToNextEl.textContent = `${info.toNext.toLocaleString()} XP to Level ${info.nextLevel}`;
  if (xpFillEl) xpFillEl.style.transform = `scaleX(${Math.max(0.03, info.pct / 100)})`;
  if (xpTrackEl) xpTrackEl.setAttribute("aria-valuenow", String(info.pct));
  if (streakEl) streakEl.textContent = `${gamificationState.streakDays} day${gamificationState.streakDays === 1 ? "" : "s"}`;
  if (speakingEl) speakingEl.textContent = `${gamificationState.speakingMinutesWeek || 0} / ${gamificationState.weeklySpeakingGoal || 60} min`;

  // Daily Quests
  const quests = [
    { key: "quest_live", title: "Join or check in to a Live Session", sub: "Enter a classroom or check in early", reward: "+150 XP" },
    { key: "quest_module", title: "Complete a New Module stage", sub: "Practice key phrases in any CEFR module", reward: "+120 XP" },
    { key: "quest_practice", title: "Finish a Quiz or Speaking Drill", sub: "Sharpen accuracy and voice fluency", reward: "+100 XP" }
  ];
  const doneSet = new Set(gamificationState.dailyQuestsDone || []);
  const doneCount = quests.filter((q) => doneSet.has(q.key)).length;
  const questsLabel = document.getElementById("spQuestsDoneLabel");
  if (questsLabel) questsLabel.textContent = `${doneCount} / ${quests.length} complete`;

  const questList = document.getElementById("spQuestList");
  if (questList) {
    questList.replaceChildren();
    quests.forEach((q) => {
      const done = doneSet.has(q.key);
      const item = document.createElement("div");
      item.className = `sp-quest-item${done ? " is-done" : ""}`;
      const left = document.createElement("div");
      const t = document.createElement("div");
      t.className = "sp-quest-title";
      t.textContent = q.title;
      const s = document.createElement("div");
      s.className = "sp-quest-sub";
      s.textContent = done ? "Completed today (+50 quest bonus banked)" : q.sub;
      left.append(t, s);

      const right = document.createElement("span");
      right.className = "sp-quest-reward sp-tabular";
      right.textContent = done ? "Done ✓" : q.reward;
      item.append(left, right);
      questList.append(item);
    });
  }

  // Week Strip
  const weekStrip = document.getElementById("spWeekStrip");
  if (weekStrip) {
    weekStrip.replaceChildren();
    const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const activeSet = new Set(gamificationState.activeWeekDays || []);
    weekDays.forEach((day) => {
      const cell = document.createElement("span");
      cell.className = `sp-week-day${activeSet.has(day) ? " is-active" : ""}`;
      cell.textContent = day;
      weekStrip.append(cell);
    });
  }

  // Achievement Badges
  const badgeStrip = document.getElementById("spBadgeStrip");
  let unlockedTotal = 0;
  if (badgeStrip) {
    badgeStrip.replaceChildren();
    BADGES.forEach((badge) => {
      const unlocked = badge.check(gamificationState);
      if (unlocked) unlockedTotal += 1;
      const card = document.createElement("article");
      card.className = `sp-badge-card ${unlocked ? "is-unlocked" : "is-locked"}`;

      const icon = document.createElement("div");
      icon.className = "sp-badge-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = badge.icon;

      const title = document.createElement("div");
      title.className = "sp-badge-title";
      title.textContent = badge.title;

      const desc = document.createElement("div");
      desc.className = "sp-badge-desc";
      desc.textContent = unlocked ? `Unlocked · ${badge.desc}` : `Locked · ${badge.desc}`;

      card.append(icon, title, desc);
      badgeStrip.append(card);
    });
  }
  if (badgesMetricEl) badgesMetricEl.textContent = `${unlockedTotal} / ${BADGES.length}`;
}

// ============================================================
// Live Classroom Integration (unchanged core + XP hooks)
// ============================================================
function acquireStudentLiveMediaSync() {
  if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext || window.location.protocol === "file:") {
    return Promise.resolve(null);
  }
  const pAudio = navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
  const pVideo = navigator.mediaDevices
    .getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } } })
    .catch((err) => {
      if (err?.name === "OverconstrainedError") {
        return navigator.mediaDevices.getUserMedia({ video: true }).catch(() => null);
      }
      return null;
    });
  return Promise.all([pAudio, pVideo]).then(([aStream, vStream]) => {
    const tracks = [];
    if (aStream) tracks.push(...aStream.getAudioTracks());
    if (vStream) tracks.push(...vStream.getVideoTracks());
    return tracks.length ? new MediaStream(tracks) : null;
  });
}

async function openStudentLiveClassroom(urlOrCode) {
  const initialMediaPromise = acquireStudentLiveMediaSync();
  const overlay = document.getElementById("studentLiveOverlay");
  const mountEl = document.getElementById("studentLiveMount");
  const studentName = profileForm?.elements?.fullName?.value?.trim() || currentUser?.email || "Student";

  let code = "SPLUS-LIVE";
  let roomTitle = "";
  let passedName = studentName;
  if (String(urlOrCode || "").includes("live-classroom.html")) {
    const u = new URL(urlOrCode, window.location.origin);
    code = (u.searchParams.get("room") || "SPLUS-LIVE").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24) || "SPLUS-LIVE";
    roomTitle = (u.searchParams.get("title") || "").trim();
    passedName = (u.searchParams.get("name") || studentName).trim();
  } else {
    code = String(urlOrCode || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24) || "SPLUS-LIVE";
  }

  const directUrl = new URL("live-classroom.html", window.location.href);
  directUrl.searchParams.set("room", code);
  directUrl.searchParams.set("role", "student");
  directUrl.searchParams.set("name", passedName);
  if (roomTitle) directUrl.searchParams.set("title", roomTitle);

  const initialStream = await initialMediaPromise;
  awardXp(150, `Entered Live Classroom (${code})`, "quest_live").catch(() => null);

  if (overlay && mountEl && window.SPlusLiveClassroom?.mount) {
    const directLink = document.getElementById("btnStudentOverlayOpenDirect");
    if (directLink) directLink.href = directUrl.toString();
    overlay.hidden = false;
    try {
      await window.SPlusLiveClassroom.mount(mountEl, {
        room: code,
        role: "student",
        name: passedName,
        title: roomTitle,
        initialStream,
        onClose: () => {
          closeStudentLiveClassroom();
          loadStudentLiveRooms();
        }
      });
    } catch (err) {
      showMessage(`Could not load live classroom overlay: ${err.message}`, "error");
    }
  } else {
    if (initialStream) initialStream.getTracks().forEach((t) => t.stop());
    window.location.href = directUrl.toString();
  }
}

function closeStudentLiveClassroom() {
  window.SPlusLiveClassroom?.unmount?.();
  const overlay = document.getElementById("studentLiveOverlay");
  if (overlay) overlay.hidden = true;
}

function getStudentDisplayName() {
  const fromProfile = profileForm?.elements?.fullName?.value?.trim();
  const fromMeta = currentUser?.user_metadata?.full_name?.trim();
  const fromEmail = currentUser?.email ? currentUser.email.split("@")[0].replace(/[._-]+/g, " ") : "";
  return fromProfile || academyStudentName || fromMeta || fromEmail || "Student";
}

function goToLiveClassroomsInput() {
  const section = document.getElementById("live-classroom");
  const input = document.getElementById("studentRoomCodeInput");
  if (section) {
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  window.setTimeout(() => {
    input?.focus({ preventScroll: true });
  }, 220);
}

async function loadStudentLiveRooms() {
  const container = document.querySelector("[data-student-live-rooms]");
  if (!container) return;
  try {
    let rooms = [];
    if (!window.location.hostname.endsWith(".github.io")) {
      const resp = await fetch("api/live-rooms");
      if (resp.ok) {
        const data = await resp.json();
        rooms = Array.isArray(data.rooms) ? data.rooms : [];
      } else {
        rooms = (await window.SPlusLiveClassroom?.fetchLobbyRooms?.()) || [];
      }
    } else {
      rooms = (await window.SPlusLiveClassroom?.fetchLobbyRooms?.()) || [];
    }
    container.replaceChildren();
    if (!rooms.length) {
      emptyPanel(container, "No active classroom notifications right now. Enter the room code from your teacher above when your session starts.");
      return;
    }
    rooms.forEach((room) => {
      const card = document.createElement("article");
      card.className = "sp-item-card";

      const top = document.createElement("div");
      const meta = document.createElement("div");
      meta.className = "sp-meta-line";
      const statusTxt = document.createElement("span");
      statusTxt.className = `sp-state-label ${room.status === "live" ? "is-live" : "is-upcoming"}`;
      statusTxt.textContent = room.status === "live"
        ? "Classroom Live"
        : "Classroom Scheduled";
      const progTxt = document.createElement("span");
      progTxt.textContent = `· ${room.program || "English Class"} · +150 XP`;
      meta.append(statusTxt, progTxt);

      const title = document.createElement("h3");
      title.textContent = room.title || room.program || "S+ Live Classroom";

      const host = document.createElement("p");
      host.textContent = `Teacher: ${room.hostName || "S+ Teacher"}${room.lessonTitle ? ` · Focus: ${room.lessonTitle}` : ""}`;
      top.append(meta, title, host);

      const footer = document.createElement("div");
      footer.className = "sp-item-footer";
      const codeHint = document.createElement("span");
      codeHint.className = "portal-note";
      codeHint.textContent = "Enter your teacher’s room code above to join";

      const joinBtn = document.createElement("button");
      joinBtn.type = "button";
      joinBtn.className = "portal-button-secondary sp-btn-sm";
      joinBtn.textContent = "Enter Code ↑";
      joinBtn.addEventListener("click", goToLiveClassroomsInput);

      footer.append(codeHint, joinBtn);
      card.append(top, footer);
      container.append(card);
    });
  } catch {
    emptyPanel(container, "Enter your teacher’s room code above to join your live lesson.");
  }
}

// ============================================================
// 1. Live Schedule Section (Personal Notification-Only View)
// ============================================================
function createLiveClassroomsLink(label = "Live Classrooms", className = "portal-button-secondary sp-btn-sm") {
  const link = document.createElement("a");
  link.href = "#live-classroom";
  if (className) link.className = className;
  link.textContent = label;
  link.addEventListener("click", (e) => {
    e.preventDefault();
    goToLiveClassroomsInput();
  });
  return link;
}

function showNextLesson(session) {
  const container = document.querySelector("[data-next-lesson]");
  const actionsWrap = document.getElementById("spNextActions");
  const countdownEl = document.getElementById("spNextCountdown");
  if (!container) return;
  container.replaceChildren();
  if (actionsWrap) actionsWrap.replaceChildren();

  const studentName = getStudentDisplayName();

  if (!session) {
    if (countdownEl) countdownEl.textContent = "Open";
    const note = document.createElement("p");
    note.className = "portal-note";
    note.textContent = `No upcoming session is scheduled for ${studentName} yet. Request a new slot or open Live Classrooms once your teacher shares a room code.`;
    container.append(note);
    if (actionsWrap) {
      const bookBtn = document.createElement("button");
      bookBtn.type = "button";
      bookBtn.className = "sp-btn-sm";
      bookBtn.textContent = "Request New Slot (+30 XP)";
      bookBtn.addEventListener("click", () => toggleBookDrawer(true));
      actionsWrap.append(bookBtn, createLiveClassroomsLink("Go to Live Classrooms"));
    }
    return;
  }

  const title = document.createElement("h4");
  title.style.margin = "0 0 6px";
  title.style.fontSize = "18px";
  title.textContent = session.title;

  const peopleMeta = document.createElement("p");
  peopleMeta.className = "sp-meta-line";
  peopleMeta.textContent = `Student: ${studentName} · Teacher: ${session.teacherName}`;

  const timeMeta = document.createElement("p");
  timeMeta.className = "sp-meta-line";
  timeMeta.textContent = `${session.timeLabel} · ${session.status}`;

  const notice = document.createElement("p");
  notice.className = "portal-note";
  notice.style.marginTop = "10px";
  notice.textContent = "Notification only. To enter this classroom, go to Live Classrooms and type the room code from your teacher.";

  container.append(title, peopleMeta, timeMeta, notice);

  if (countdownEl) {
    if (session.startsAtMs) {
      const diffHours = Math.max(0, Math.round((session.startsAtMs - Date.now()) / (1000 * 60 * 60)));
      countdownEl.textContent = diffHours < 1 ? "Starting soon" : diffHours < 48 ? `In ${diffHours}h` : "Notification";
    } else {
      countdownEl.textContent = session.status || "Notification";
    }
  }

  if (actionsWrap) {
    actionsWrap.append(createLiveClassroomsLink("Go to Live Classrooms", "portal-button sp-btn-sm"));

    const sessionKey = String(session.id || session.title);
    const checkedIn = (gamificationState.checkedInSessions || []).includes(sessionKey);
    const checkInBtn = document.createElement("button");
    checkInBtn.type = "button";
    checkInBtn.className = "portal-button-secondary sp-btn-sm";
    checkInBtn.disabled = checkedIn;
    checkInBtn.textContent = checkedIn ? "Notified ✓" : "Mark Ready (+40 XP)";
    checkInBtn.addEventListener("click", async () => {
      if ((gamificationState.checkedInSessions || []).includes(sessionKey)) return;
      gamificationState.checkedInSessions.push(sessionKey);
      checkInBtn.disabled = true;
      checkInBtn.textContent = "Notified ✓";
      await awardXp(40, "Confirmed next session notification", "quest_live");
    });
    actionsWrap.append(checkInBtn);
  }
}

function renderScheduleView() {
  const scheduleBody = document.querySelector("[data-schedule-body]");
  const now = Date.now();
  const studentName = getStudentDisplayName();

  const normalizedSupabase = [...new Map(supabaseSessionsCache
    .filter((s) => s.status === "scheduled" && new Date(s.starts_at).getTime() >= now)
    .map((s) => [s.id, s])).values()]
    .map((s) => {
      const dt = new Date(s.starts_at);
      const dayCode = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][dt.getDay()];
      return {
        id: s.id,
        title: s.title || s.class_slots?.programs?.name || "Live English Lesson",
        teacherName: s.teacher_name || "S+ Teacher",
        timeLabel: `${formatDate(s.starts_at)} – ${formatDate(s.ends_at)}`,
        dayCode,
        startsAtMs: dt.getTime(),
        status: "Confirmed"
      };
    });

  const normalizedAcademy = academyScheduleCache
    .filter((item) => item && item.isPersonal !== false)
    .map((item) => ({
      id: item.id,
      title: item.program || "Live English Lesson",
      teacherName: item.teacher || "S+ Teacher",
      timeLabel: item.date ? `${formatDate(item.date)} · ${item.time}` : `${String(item.bucket || "").toUpperCase()} · ${item.time}`,
      dayCode: String(item.bucket || "").toLowerCase(),
      startsAtMs: item.date ? new Date(`${item.date}T${item.time || "09:00"}`).getTime() : 0,
      status: item.status || "Confirmed"
    }));

  const combined = [...normalizedSupabase, ...normalizedAcademy]
    .sort((a, b) => (a.startsAtMs || 9e15) - (b.startsAtMs || 9e15));

  showNextLesson(normalizedSupabase[0] || normalizedAcademy[0] || null);

  const filtered = activeScheduleFilter === "upcoming"
    ? combined
    : combined.filter((row) => row.dayCode === activeScheduleFilter);

  fillTable(
    scheduleBody,
    filtered.slice(0, 20).map((item) => {
      const entryNoticeLink = createLiveClassroomsLink("Live Classrooms →", "");
      entryNoticeLink.style.fontWeight = "600";
      entryNoticeLink.style.whiteSpace = "nowrap";
      return [
        item.title,
        `${studentName} · ${item.teacherName}`,
        item.timeLabel,
        statusBadge(String(item.status || "confirmed").toLowerCase()),
        entryNoticeLink
      ];
    }),
    5,
    activeScheduleFilter === "upcoming"
      ? `No upcoming lessons scheduled for ${studentName} yet.`
      : `No lessons for ${studentName} on ${activeScheduleFilter.toUpperCase()}.`
  );
}

async function loadAcademyLiveSchedule() {
  if (!hasLocalApi) return;
  try {
    const headers = {};
    if (currentAccessToken) headers.Authorization = `Bearer ${currentAccessToken}`;
    const resp = await fetch("api/student/live-schedule", {
      credentials: "same-origin",
      cache: "no-store",
      headers
    });
    if (!resp.ok) return;
    const data = await resp.json();
    if (data?.studentName) {
      academyStudentName = String(data.studentName).trim();
    }
    academyScheduleCache = Array.isArray(data.sessions) ? data.sessions : [];
  } catch {
    academyScheduleCache = [];
  }
}

async function loadStudentFluencyGrades() {
  if (!hasLocalApi) return;
  try {
    const headers = {};
    if (currentAccessToken) headers.Authorization = `Bearer ${currentAccessToken}`;
    const resp = await fetch("api/student/fluency-grade", {
      credentials: "same-origin",
      cache: "no-store",
      headers
    });
    if (!resp.ok) return;
    const data = await resp.json();
    teacherFluencyGradeCache = data?.latestGrade || null;
    teacherFluencyHistoryCache = Array.isArray(data?.history) ? data.history : [];
  } catch {
    teacherFluencyGradeCache = null;
    teacherFluencyHistoryCache = [];
  }
}

function toggleBookDrawer(forceOpen) {
  const drawer = document.getElementById("book-class");
  if (!drawer) return;
  drawer.hidden = typeof forceOpen === "boolean" ? !forceOpen : !drawer.hidden;
  if (!drawer.hidden) {
    drawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

// ============================================================
// 2. New Interactive Modules Section & Player Modal
// ============================================================
function renderModulesGrid() {
  const grid = document.getElementById("spModulesGrid");
  if (!grid) return;
  grid.replaceChildren();

  let list = NEW_MODULES;
  if (activeModuleLevelFilter !== "ALL") {
    list = list.filter((m) => m.level === activeModuleLevelFilter);
  }
  if (activeModuleTrackFilter) {
    const byTrack = list.filter((m) => m.courseId === activeModuleTrackFilter);
    if (byTrack.length) list = byTrack;
  }

  if (!list.length) {
    emptyPanel(grid, `No interactive modules match level ${activeModuleLevelFilter}.`);
    return;
  }

  list.forEach((mod) => {
    const progress = gamificationState.moduleProgress?.[mod.id] || { completedStages: [], completed: false };
    const doneStages = progress.completedStages?.length || 0;
    const totalStages = mod.stages.length;
    const pct = Math.min(100, Math.round((doneStages / totalStages) * 100));
    const isSaved = (gamificationState.savedCourses || []).includes(mod.courseId);

    const card = document.createElement("article");
    card.className = "sp-item-card";

    const top = document.createElement("div");
    const meta = document.createElement("div");
    meta.className = "sp-meta-line sp-tabular";
    meta.innerHTML = `<strong>${mod.level}</strong><span>·</span><span>${mod.program}</span><span>·</span><span>${mod.duration}</span><span>·</span><span class="is-xp">+${mod.xp} XP</span>`;

    const title = document.createElement("h3");
    title.textContent = mod.title;

    const desc = document.createElement("p");
    desc.textContent = mod.summary;

    const progWrap = document.createElement("div");
    progWrap.style.marginTop = "12px";
    const progLabel = document.createElement("div");
    progLabel.style.display = "flex";
    progLabel.style.justifyContent = "space-between";
    progLabel.style.fontSize = "12.5px";
    progLabel.style.marginBottom = "6px";
    progLabel.style.color = progress.completed ? "var(--portal-success)" : "var(--portal-muted)";
    progLabel.className = "sp-tabular";
    progLabel.innerHTML = `<span>${progress.completed ? "Completed" : `${doneStages} of ${totalStages} stages`}</span><span>${pct}%</span>`;

    const track = document.createElement("div");
    track.className = "sp-progress-track";
    const fill = document.createElement("div");
    fill.className = `sp-progress-fill${progress.completed ? " is-emerald" : ""}`;
    fill.style.transform = `scaleX(${Math.max(0.02, pct / 100)})`;
    track.append(fill);
    progWrap.append(progLabel, track);

    top.append(meta, title, desc, progWrap);

    const footer = document.createElement("div");
    footer.className = "sp-item-footer";

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = `sp-bookmark-btn${isSaved ? " is-saved" : ""}`;
    saveBtn.textContent = isSaved ? "Saved Course ✓" : "Save Course";
    saveBtn.addEventListener("click", () => toggleSavedCourse(mod.courseId));

    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "sp-btn-sm";
    openBtn.textContent = progress.completed ? "Review Module" : doneStages > 0 ? "Continue" : "Start Module";
    openBtn.addEventListener("click", () => openModuleModal(mod.id));

    footer.append(saveBtn, openBtn);
    card.append(top, footer);
    grid.append(card);
  });
}

function speakText(text) {
  if (!("speechSynthesis" in window)) {
    showToast("Audio pronunciation preview is not available in this browser.");
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.94;
    window.speechSynthesis.speak(u);
  } catch {
    showToast("Could not play voice preview.");
  }
}

function openModuleModal(moduleId) {
  const mod = NEW_MODULES.find((m) => m.id === moduleId);
  const modal = document.getElementById("spModuleModal");
  const titleEl = document.getElementById("spModalTitle");
  const metaEl = document.getElementById("spModalMeta");
  const bodyEl = document.getElementById("spModalBody");
  if (!mod || !modal || !titleEl || !metaEl || !bodyEl) return;

  metaEl.innerHTML = `<strong>${mod.level}</strong><span>·</span><span>${mod.program}</span><span>·</span><span>${mod.duration}</span><span>·</span><span class="is-xp">+${mod.xp} XP</span>`;
  titleEl.textContent = mod.title;
  bodyEl.replaceChildren();

  const intro = document.createElement("p");
  intro.className = "portal-note";
  intro.textContent = mod.summary;
  bodyEl.append(intro);

  const stageList = document.createElement("div");
  stageList.style.display = "grid";
  stageList.style.gap = "14px";
  stageList.style.marginTop = "16px";

  const prog = gamificationState.moduleProgress?.[mod.id] || { completedStages: [], completed: false };

  mod.stages.forEach((stage, idx) => {
    const done = (prog.completedStages || []).includes(idx);
    const box = document.createElement("div");
    box.className = "portal-work-card";
    if (done) {
      box.style.background = "#f4fbf7";
      box.style.borderColor = "#bfe4cd";
    }

    const h = document.createElement("h4");
    h.textContent = stage.heading;

    const quote = document.createElement("div");
    quote.className = "sp-prompt-quote";
    quote.textContent = stage.phrase;

    const tip = document.createElement("p");
    tip.className = "portal-note";
    tip.textContent = `Coaching tip: ${stage.tip}`;

    const task = document.createElement("p");
    task.style.fontSize = "13.5px";
    task.style.fontWeight = "600";
    task.textContent = `Practice: ${stage.task}`;

    const actions = document.createElement("div");
    actions.className = "portal-actions";

    const listenBtn = document.createElement("button");
    listenBtn.type = "button";
    listenBtn.className = "portal-button-secondary sp-btn-sm";
    listenBtn.textContent = "Listen";
    listenBtn.addEventListener("click", () => speakText(stage.phrase));

    const completeBtn = document.createElement("button");
    completeBtn.type = "button";
    completeBtn.className = "sp-btn-sm";
    completeBtn.disabled = done;
    completeBtn.textContent = done ? "Stage Completed ✓" : "Complete Stage (+40 XP)";
    completeBtn.addEventListener("click", async () => {
      const entry = gamificationState.moduleProgress[mod.id] || { completedStages: [], completed: false };
      if (!entry.completedStages.includes(idx)) {
        entry.completedStages.push(idx);
      }
      const justFinished = !entry.completed && entry.completedStages.length >= mod.stages.length;
      if (justFinished) entry.completed = true;
      gamificationState.moduleProgress[mod.id] = entry;

      const xpReward = justFinished ? 40 + (mod.xp - 80) : 40;
      await awardXp(Math.max(40, xpReward), justFinished ? `Completed "${mod.title}"` : `Completed stage in "${mod.title}"`, "quest_module");
      renderModulesGrid();
      renderCoursesGrid();
      renderSpeakingSection();
      openModuleModal(mod.id);
    });

    actions.append(listenBtn, completeBtn);
    box.append(h, quote, tip, task, actions);
    stageList.append(box);
  });

  bodyEl.append(stageList);
  modal.hidden = false;
}

function closeModuleModal() {
  const modal = document.getElementById("spModuleModal");
  if (modal) modal.hidden = true;
}

// ============================================================
// 4. Saved Courses Section
// ============================================================
async function toggleSavedCourse(courseId) {
  const saved = gamificationState.savedCourses || [];
  const exists = saved.includes(courseId);
  if (exists) {
    gamificationState.savedCourses = saved.filter((id) => id !== courseId);
    await saveGamificationState();
    showToast("Course removed from Saved Courses.");
  } else {
    gamificationState.savedCourses = [...saved, courseId];
    await awardXp(25, "Saved course to learning library");
  }
  renderCoursesGrid();
  renderModulesGrid();
}

function renderCoursesGrid() {
  const grid = document.getElementById("spCoursesGrid");
  const cardsWrap = document.getElementById("spCoursesCardsWrap");
  const enrollmentsWrap = document.getElementById("spEnrollmentsWrap");
  if (!grid || !cardsWrap || !enrollmentsWrap) return;

  if (activeCourseTab === "enrollments") {
    cardsWrap.hidden = true;
    enrollmentsWrap.hidden = false;
    return;
  }
  cardsWrap.hidden = false;
  enrollmentsWrap.hidden = true;
  grid.replaceChildren();

  const savedSet = new Set(gamificationState.savedCourses || []);
  const courses = activeCourseTab === "saved"
    ? COURSE_CATALOG.filter((c) => savedSet.has(c.id))
    : COURSE_CATALOG;

  if (!courses.length) {
    emptyPanel(grid, "No courses saved yet. Switch to 'Browse Catalog' to bookmark your target English tracks.");
    return;
  }

  courses.forEach((course) => {
    const isSaved = savedSet.has(course.id);
    const totalMods = course.moduleIds.length;
    const doneMods = course.moduleIds.filter((mid) => gamificationState.moduleProgress?.[mid]?.completed).length;
    const pct = totalMods ? Math.round((doneMods / totalMods) * 100) : 0;

    const card = document.createElement("article");
    card.className = "sp-item-card";

    const top = document.createElement("div");
    const meta = document.createElement("div");
    meta.className = "sp-meta-line sp-tabular";
    meta.textContent = `${course.category} · ${course.levels} · ${totalMods} modules`;

    const title = document.createElement("h3");
    title.textContent = course.title;

    const desc = document.createElement("p");
    desc.textContent = course.summary;

    const progWrap = document.createElement("div");
    progWrap.style.marginTop = "12px";
    const progLabel = document.createElement("div");
    progLabel.className = "sp-tabular";
    progLabel.style.display = "flex";
    progLabel.style.justifyContent = "space-between";
    progLabel.style.fontSize = "12.5px";
    progLabel.style.marginBottom = "6px";
    progLabel.style.color = "var(--portal-muted)";
    progLabel.innerHTML = `<span>${doneMods} / ${totalMods} modules done</span><span>${pct}%</span>`;

    const track = document.createElement("div");
    track.className = "sp-progress-track";
    const fill = document.createElement("div");
    fill.className = `sp-progress-fill${pct === 100 ? " is-emerald" : ""}`;
    fill.style.transform = `scaleX(${Math.max(0.03, pct / 100)})`;
    track.append(fill);
    progWrap.append(progLabel, track);

    top.append(meta, title, desc, progWrap);

    const footer = document.createElement("div");
    footer.className = "sp-item-footer";

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = `sp-bookmark-btn${isSaved ? " is-saved" : ""}`;
    saveBtn.textContent = isSaved ? "Saved ✓" : "Save Track";
    saveBtn.addEventListener("click", () => toggleSavedCourse(course.id));

    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "sp-btn-sm";
    openBtn.textContent = "Open Modules";
    openBtn.addEventListener("click", () => {
      activeModuleTrackFilter = course.id;
      activeModuleLevelFilter = "ALL";
      syncSegmentedButtons("#spModuleLevelFilter", "data-level", "ALL");
      renderModulesGrid();
      const firstModId = course.moduleIds.find((mid) => !gamificationState.moduleProgress?.[mid]?.completed) || course.moduleIds[0];
      document.getElementById("new-modules")?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (firstModId) openModuleModal(firstModId);
    });

    footer.append(saveBtn, openBtn);
    card.append(top, footer);
    grid.append(card);
  });
}

// ============================================================
// 5. Assignments & Gamified Interactive Quizzes
// ============================================================
function pickQuizQuestions(level, count = 5) {
  const bank = Array.isArray(window.levelTestQuestionBank) ? window.levelTestQuestionBank : [];
  const pool = bank.filter((q) => q.level === level);
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function renderQuizDecks() {
  const grid = document.getElementById("spQuizDeckGrid");
  if (!grid) return;
  grid.replaceChildren();

  QUIZ_DECKS.forEach((deck) => {
    const attempts = (gamificationState.quizHistory || []).filter((q) => q.id === deck.id);
    const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;

    const card = document.createElement("article");
    card.className = "sp-item-card";

    const top = document.createElement("div");
    const meta = document.createElement("div");
    meta.className = "sp-meta-line sp-tabular";
    meta.innerHTML = `<strong>${deck.level}</strong><span>·</span><span>${deck.count} questions</span><span>·</span><span class="is-xp">+${deck.xpBase} XP</span>`;

    const title = document.createElement("h3");
    title.textContent = deck.title;

    const desc = document.createElement("p");
    desc.textContent = deck.description;

    top.append(meta, title, desc);

    const footer = document.createElement("div");
    footer.className = "sp-item-footer";

    const bestEl = document.createElement("span");
    bestEl.className = "portal-note sp-tabular";
    bestEl.textContent = best !== null ? `Best: ${best}%` : "Not attempted";

    const startBtn = document.createElement("button");
    startBtn.type = "button";
    startBtn.className = "sp-btn-sm";
    startBtn.textContent = best !== null ? "Play Again" : "Start Quiz";
    startBtn.addEventListener("click", () => startInteractiveQuiz(deck));

    footer.append(bestEl, startBtn);
    card.append(top, footer);
    grid.append(card);
  });
}

function startInteractiveQuiz(deck) {
  const questions = pickQuizQuestions(deck.level, deck.count);
  if (!questions.length) {
    showMessage("Quiz questions are still loading. Please try again in a moment.", "error");
    return;
  }
  activeQuizState = {
    deck,
    questions,
    index: 0,
    correct: 0,
    streak: 0,
    bestStreak: 0,
    answered: false
  };
  renderQuizRunner();
  document.getElementById("spQuizRunnerMount")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function renderQuizRunner() {
  const mount = document.getElementById("spQuizRunnerMount");
  if (!mount) return;
  mount.replaceChildren();
  if (!activeQuizState) return;

  const { deck, questions, index, correct, streak, answered } = activeQuizState;
  const runner = document.createElement("div");
  runner.className = "sp-quiz-runner";

  if (index >= questions.length) {
    const score = Math.round((correct / questions.length) * 100);
    const passed = score >= 60;
    const comboBonus = activeQuizState.bestStreak * 10;
    const earned = Math.round((deck.xpBase * (score / 100)) + comboBonus);

    const h = document.createElement("h3");
    h.style.margin = "0 0 6px";
    h.textContent = `${deck.title} — ${score}% (${correct}/${questions.length} correct)`;

    const p = document.createElement("p");
    p.className = "portal-note sp-tabular";
    p.textContent = passed
      ? `Great accuracy! Best answer combo: ${activeQuizState.bestStreak}x · +${earned} XP banked.`
      : `Keep practicing! +${earned} XP earned for effort. Score 60%+ to pass.`;

    const actions = document.createElement("div");
    actions.className = "portal-actions";
    actions.style.marginTop = "14px";

    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "sp-btn-sm";
    retryBtn.textContent = "Try Another Set";
    retryBtn.addEventListener("click", () => startInteractiveQuiz(deck));

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "portal-button-secondary sp-btn-sm";
    closeBtn.textContent = "Close Quiz";
    closeBtn.addEventListener("click", () => {
      activeQuizState = null;
      renderQuizRunner();
    });

    actions.append(retryBtn, closeBtn);
    runner.append(h, p, actions);
    mount.append(runner);
    return;
  }

  const q = questions[index];
  const header = document.createElement("div");
  header.style.display = "flex";
  header.style.justifyContent = "space-between";
  header.style.alignItems = "center";
  header.style.gap = "12px";
  header.className = "sp-tabular";

  const stepMeta = document.createElement("span");
  stepMeta.className = "portal-note";
  stepMeta.textContent = `${deck.title} · Question ${index + 1} of ${questions.length} · ${q.area}`;

  const comboMeta = document.createElement("span");
  comboMeta.className = "sp-state-label is-upcoming";
  comboMeta.textContent = streak >= 2 ? `${streak}x Answer Streak` : `Score: ${correct}/${index}`;

  header.append(stepMeta, comboMeta);

  const qText = document.createElement("h3");
  qText.style.margin = "12px 0 8px";
  qText.style.fontSize = "18px";
  qText.textContent = q.q;

  const optionsWrap = document.createElement("div");
  optionsWrap.className = "sp-quiz-options";

  q.a.forEach((choiceText, optIdx) => {
    const optBtn = document.createElement("button");
    optBtn.type = "button";
    optBtn.className = "sp-quiz-option";
    optBtn.textContent = choiceText;
    optBtn.disabled = answered;

    if (answered) {
      if (optIdx === q.c) optBtn.classList.add("is-correct");
      else if (optIdx === activeQuizState.chosenIndex) optBtn.classList.add("is-wrong");
    }

    optBtn.addEventListener("click", async () => {
      if (activeQuizState.answered) return;
      activeQuizState.answered = true;
      activeQuizState.chosenIndex = optIdx;
      if (optIdx === q.c) {
        activeQuizState.correct += 1;
        activeQuizState.streak += 1;
        if (activeQuizState.streak > activeQuizState.bestStreak) {
          activeQuizState.bestStreak = activeQuizState.streak;
        }
      } else {
        activeQuizState.streak = 0;
      }

      if (index === questions.length - 1) {
        const finalScore = Math.round((activeQuizState.correct / questions.length) * 100);
        const comboBonus = activeQuizState.bestStreak * 10;
        const earned = Math.max(30, Math.round((deck.xpBase * (finalScore / 100)) + comboBonus));
        gamificationState.quizHistory.unshift({
          id: deck.id,
          title: deck.title,
          level: deck.level,
          score: finalScore,
          correct: activeQuizState.correct,
          total: questions.length,
          xpEarned: earned,
          completedAt: new Date().toISOString()
        });
        await awardXp(earned, `${deck.title} (${finalScore}%)`, "quest_practice");
        renderQuizDecks();
        renderQuizHistoryTable();
        renderSpeakingSection();
      }
      renderQuizRunner();
    });

    optionsWrap.append(optBtn);
  });

  runner.append(header, qText, optionsWrap);

  if (answered) {
    const feedback = document.createElement("div");
    feedback.style.display = "flex";
    feedback.style.justifyContent = "space-between";
    feedback.style.alignItems = "center";
    feedback.style.gap = "12px";

    const msg = document.createElement("span");
    msg.className = `sp-state-label ${activeQuizState.chosenIndex === q.c ? "is-done" : ""}`;
    msg.style.color = activeQuizState.chosenIndex === q.c ? "var(--portal-success)" : "var(--portal-danger)";
    msg.textContent = activeQuizState.chosenIndex === q.c
      ? "Correct! Keep your streak going."
      : `Correct answer: "${q.a[q.c]}"`;

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "sp-btn-sm";
    nextBtn.textContent = index === questions.length - 1 ? "See Final Results" : "Next Question";
    nextBtn.addEventListener("click", () => {
      activeQuizState.index += 1;
      activeQuizState.answered = false;
      activeQuizState.chosenIndex = null;
      renderQuizRunner();
    });

    feedback.append(msg, nextBtn);
    runner.append(feedback);
  }

  mount.append(runner);
}

function renderQuizHistoryTable() {
  const body = document.getElementById("spQuizHistoryBody");
  const rows = (gamificationState.quizHistory || []).slice(0, 20).map((q) => [
    q.title,
    q.level,
    `${q.score}% (${q.correct}/${q.total})`,
    `+${q.xpEarned} XP`,
    formatDate(q.completedAt)
  ]);
  fillTable(
    body,
    rows,
    5,
    "Complete an interactive quiz above to start recording scores and streaks."
  );
}

// ============================================================
// 6. Speaking Progress & Interactive Fluency Studio
// ============================================================
function getGradedSpeakingSkills() {
  const grade = teacherFluencyGradeCache;
  if (!grade) return null;
  const clampPct = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
  return [
    { label: "Spoken Fluency & Flow", value: clampPct(grade.spokenFluency) },
    { label: "Pronunciation & Clarity", value: clampPct(grade.pronunciationClarity) },
    { label: "Active Vocabulary Range", value: clampPct(grade.activeVocabulary) },
    { label: "Live Interaction Confidence", value: clampPct(grade.liveConfidence) }
  ];
}

function renderSpeakingSection() {
  const minEl = document.getElementById("spSpeakingMinutesStat");
  const goalBadge = document.getElementById("spSpeakingGoalBadge");
  const mins = gamificationState.speakingMinutesWeek || 0;
  const goal = gamificationState.weeklySpeakingGoal || 60;

  if (minEl) minEl.textContent = `${mins} min`;
  if (goalBadge) goalBadge.textContent = `Weekly goal: ${mins} / ${goal} min`;

  const noteEl = document.getElementById("spFluencyBreakdownNote");
  const skillsWrap = document.getElementById("spSpeakingSkills");
  const gradedSkills = getGradedSpeakingSkills();

  if (skillsWrap) {
    skillsWrap.replaceChildren();
    if (!gradedSkills) {
      if (noteEl) {
        noteEl.textContent = "Unlocked and updated once your teacher or administrator grades your speaking fluency.";
      }
      const pendingBox = document.createElement("div");
      pendingBox.className = "portal-work-card";
      pendingBox.style.background = "#f8f9fd";
      pendingBox.style.borderStyle = "dashed";

      const title = document.createElement("h4");
      title.textContent = "Awaiting teacher fluency grading";
      const desc = document.createElement("p");
      desc.className = "portal-note";
      desc.textContent = "Your 4-part Fluency Skill Breakdown appears here after your teacher or administrator grades your fluency from a live class or speaking evaluation.";
      pendingBox.append(title, desc);
      skillsWrap.append(pendingBox);
    } else {
      if (noteEl && teacherFluencyGradeCache) {
        const byWho = teacherFluencyGradeCache.gradedByName || "your teacher";
        const gradedDate = formatDate(teacherFluencyGradeCache.gradedAt);
        noteEl.textContent = `Graded by ${byWho} (${gradedDate}) · Overall fluency: ${teacherFluencyGradeCache.overallScore}%`;
      }
      gradedSkills.forEach((skill) => {
        const row = document.createElement("div");
        row.className = "sp-skill-row";

        const label = document.createElement("div");
        label.className = "sp-skill-label sp-tabular";
        const leftSpan = document.createElement("span");
        leftSpan.textContent = skill.label;
        const rightSpan = document.createElement("span");
        rightSpan.textContent = `${skill.value}%`;
        label.append(leftSpan, rightSpan);

        const track = document.createElement("div");
        track.className = "sp-progress-track";
        const fill = document.createElement("div");
        fill.className = "sp-progress-fill is-emerald";
        fill.style.transform = `scaleX(${skill.value / 100})`;
        track.append(fill);

        row.append(label, track);
        skillsWrap.append(row);
      });

      if (teacherFluencyGradeCache?.teacherNotes) {
        const feedbackNote = document.createElement("p");
        feedbackNote.className = "portal-note";
        feedbackNote.style.marginTop = "6px";
        feedbackNote.textContent = `Teacher feedback: ${teacherFluencyGradeCache.teacherNotes}`;
        skillsWrap.append(feedbackNote);
      }
    }
  }

  // Update top speaking assessment stats combining lesson_progress and published fluency grades
  const markedProgress = teacherProgressCache.filter((item) => item.attendance !== "not_marked");
  const scoredScores = [
    ...teacherProgressCache.filter((item) => Number.isFinite(item.score)).map((item) => item.score),
    ...teacherFluencyHistoryCache.filter((g) => Number.isFinite(g.overallScore)).map((g) => g.overallScore)
  ];
  const scoreAverage = scoredScores.length
    ? Math.round(scoredScores.reduce((sum, n) => sum + n, 0) / scoredScores.length)
    : null;
  const markedEl = document.querySelector('[data-progress-stat="marked"]');
  const avgEl = document.querySelector('[data-progress-stat="average"]');
  if (markedEl) markedEl.textContent = String(markedProgress.length + teacherFluencyHistoryCache.length);
  if (avgEl) avgEl.textContent = scoreAverage === null ? "—" : `${scoreAverage}%`;

  // Merge Fluency Evaluations + Teacher Evaluations + Self Speaking Drills in the log table
  const fluencyRows = teacherFluencyHistoryCache.map((g) => [
    `Fluency Grade: ${g.sessionTitle || "Speaking Evaluation"}`,
    formatDate(g.gradedAt),
    `Graded by ${g.gradedByName || "Teacher"}`,
    `${g.overallScore}%`,
    g.teacherNotes || `Fluency ${g.spokenFluency}% · Clarity ${g.pronunciationClarity}% · Vocab ${g.activeVocabulary}% · Confidence ${g.liveConfidence}%`
  ]);
  const teacherRows = teacherProgressCache.map((item) => [
    item.class_sessions?.title || "Live Class",
    formatDate(item.class_sessions?.starts_at || item.created_at),
    String(item.attendance || "marked").replaceAll("_", " "),
    item.score == null ? "—" : `${item.score}%`,
    item.teacher_notes || "—"
  ]);
  const selfRows = (gamificationState.speakingLogs || []).slice(0, 10).map((log) => [
    `Practice: ${log.promptTitle}`,
    formatDate(log.createdAt),
    `Self-drill · ${log.minutes} min`,
    `${log.fluencyScore}%`,
    log.notes || `Confidence ${log.confidence}/5 (+${log.xpEarned} XP)`
  ]);

  fillTable(
    document.querySelector("[data-progress-body]"),
    [...fluencyRows, ...teacherRows, ...selfRows],
    5,
    "Your live teacher evaluations and completed speaking drills will appear here."
  );
}

function setupSpeakingStudio() {
  const selectEl = document.getElementById("spPromptSelect");
  const quoteEl = document.getElementById("spPromptQuote");
  const listenBtn = document.getElementById("btnListenPrompt");
  const micBtn = document.getElementById("btnToggleMicDrill");
  const timerEl = document.getElementById("spDrillTimer");
  const audioEl = document.getElementById("spRecordedPlayback");
  const hintEl = document.getElementById("spSpeechHint");
  const notesEl = document.getElementById("spSpeechNotes");
  const confEl = document.getElementById("spConfidenceRating");
  const submitBtn = document.getElementById("btnLogSpeakingDrill");
  if (!selectEl || !quoteEl) return;

  selectEl.replaceChildren();
  SPEAKING_PROMPTS.forEach((p) => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.level} · ${p.title}`;
    selectEl.append(opt);
  });

  const syncPromptText = () => {
    const chosen = SPEAKING_PROMPTS.find((p) => p.id === selectEl.value) || SPEAKING_PROMPTS[0];
    quoteEl.textContent = chosen.prompt;
  };
  selectEl.addEventListener("change", syncPromptText);
  syncPromptText();

  listenBtn?.addEventListener("click", () => speakText(quoteEl.textContent));

  const formatSec = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const stopPracticeSession = () => {
    if (drillInterval) {
      window.clearInterval(drillInterval);
      drillInterval = null;
    }
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      try { mediaRecorder.stop(); } catch { /* ignore */ }
    }
    if (activeMicStream) {
      activeMicStream.getTracks().forEach((t) => t.stop());
      activeMicStream = null;
    }
    if (micBtn) micBtn.textContent = "Start Speaking Timer";
  };

  micBtn?.addEventListener("click", async () => {
    if (drillInterval) {
      stopPracticeSession();
      return;
    }

    drillSeconds = 0;
    if (timerEl) timerEl.textContent = "00:00";
    if (audioEl) audioEl.hidden = true;
    micBtn.textContent = "Stop Recording / Timer";

    drillInterval = window.setInterval(() => {
      drillSeconds += 1;
      if (timerEl) timerEl.textContent = formatSec(drillSeconds);
    }, 1000);

    if (navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined") {
      try {
        activeMicStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recordedChunks = [];
        mediaRecorder = new MediaRecorder(activeMicStream);
        mediaRecorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
        };
        mediaRecorder.onstop = () => {
          if (recordedChunks.length && audioEl) {
            if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
            recordedAudioUrl = URL.createObjectURL(new Blob(recordedChunks, { type: "audio/webm" }));
            audioEl.src = recordedAudioUrl;
            audioEl.hidden = false;
            if (hintEl) hintEl.textContent = "Listen back to your recording, then log your drill to earn +80 XP.";
          }
        };
        mediaRecorder.start();
        if (hintEl) hintEl.textContent = "Microphone active — speak aloud clearly, then click Stop to replay.";
      } catch {
        if (hintEl) hintEl.textContent = "Timer running (microphone optional) — practice aloud, then complete drill.";
      }
    }
  });

  submitBtn?.addEventListener("click", async () => {
    stopPracticeSession();
    const chosen = SPEAKING_PROMPTS.find((p) => p.id === selectEl.value) || SPEAKING_PROMPTS[0];
    const conf = Number(confEl?.value || 4);
    const addedMinutes = Math.max(5, Math.ceil(Math.max(60, drillSeconds) / 60) * 5);
    const fluencyScore = Math.min(98, 60 + conf * 7 + (drillSeconds >= 20 ? 5 : 0));

    gamificationState.speakingMinutesWeek = (gamificationState.speakingMinutesWeek || 0) + addedMinutes;
    gamificationState.speakingLogs.unshift({
      id: `sp-${Date.now()}`,
      promptTitle: chosen.title,
      level: chosen.level,
      minutes: addedMinutes,
      confidence: conf,
      fluencyScore,
      notes: String(notesEl?.value || "").trim(),
      xpEarned: 80,
      createdAt: new Date().toISOString()
    });

    if (notesEl) notesEl.value = "";
    drillSeconds = 0;
    if (timerEl) timerEl.textContent = "00:00";

    await awardXp(80, `Speaking drill: ${chosen.title}`, "quest_practice");
    renderSpeakingSection();
  });
}

// ============================================================
// Supabase Account & Teacher Assignments Loaders
// ============================================================
function renderAssignments(container, assignments, kind) {
  if (!container) return;
  container.replaceChildren();
  if (!assignments.length) {
    emptyPanel(container, `No ${kind} have been assigned by your teacher yet. Use Interactive Quizzes or New Modules anytime!`);
    return;
  }

  assignments.forEach((assignment) => {
    const content = kind === "lessons" ? assignment.lessons : assignment.exercises;
    const article = document.createElement("article");
    article.className = "portal-work-card";

    const title = document.createElement("h4");
    title.textContent = content?.name || (kind === "lessons" ? "Lesson" : "Exercise");
    const status = statusBadge(assignment.status);
    const description = document.createElement("p");
    description.textContent = content?.description || "";
    article.append(title, status);
    if (description.textContent) article.append(description);

    const details = [];
    if (kind === "lessons" && content?.level) details.push(`Level ${content.level}`);
    if (kind === "lessons" && content?.estimated_duration_minutes) {
      details.push(`${content.estimated_duration_minutes} minutes`);
    }
    if (assignment.due_at) details.push(`Due ${formatDate(assignment.due_at)}`);
    details.push("+100 XP");

    const meta = document.createElement("p");
    meta.className = "portal-note";
    meta.textContent = details.join(" · ");
    article.append(meta);

    if (assignment.teacher_feedback) {
      const feedback = document.createElement("p");
      feedback.className = "portal-note";
      feedback.textContent = `Teacher feedback: ${assignment.teacher_feedback}`;
      article.append(feedback);
    }
    if (assignment.score !== null && assignment.score !== undefined) {
      const score = document.createElement("p");
      score.className = "portal-note";
      score.textContent = `Score: ${assignment.score}%`;
      article.append(score);
    }
    if (assignment.status !== "completed" && assignment.status !== "cancelled") {
      const actions = document.createElement("div");
      actions.className = "portal-actions";
      const completeButton = document.createElement("button");
      completeButton.type = "button";
      completeButton.className = "portal-button-secondary";
      completeButton.textContent = "Mark complete (+100 XP)";
      completeButton.addEventListener("click", async () => {
        completeButton.disabled = true;
        try {
          const rpcName = kind === "lessons"
            ? "complete_assigned_lesson"
            : "complete_assigned_exercise";
          const { error } = await getSupabaseClient().rpc(rpcName, {
            _assignment_id: assignment.id
          });
          if (error) throw error;
          await awardXp(100, `Completed ${content?.name || kind}`, "quest_practice");
          await loadAssignments();
        } catch (error) {
          showMessage(`Could not update this assignment: ${error.message}`, "error");
          completeButton.disabled = false;
        }
      });
      actions.append(completeButton);
      article.append(actions);
    }
    container.append(article);
  });
}

async function loadAssignments() {
  const supabase = getSupabaseClient();
  const [lessonResult, exerciseResult] = await Promise.all([
    supabase.from("assigned_lessons")
      .select("id,status,due_at,completed_at,score,teacher_feedback,lessons(name,description,level,estimated_duration_minutes)")
      .eq("student_id", currentUser.id)
      .neq("status", "cancelled")
      .order("due_at", { ascending: true, nullsFirst: false }),
    supabase.from("assigned_exercises")
      .select("id,status,due_at,completed_at,score,teacher_feedback,exercises(name,description)")
      .eq("student_id", currentUser.id)
      .neq("status", "cancelled")
      .order("due_at", { ascending: true, nullsFirst: false })
  ]);
  if (lessonResult.error) throw lessonResult.error;
  if (exerciseResult.error) throw exerciseResult.error;
  renderAssignments(document.querySelector("[data-assigned-lessons]"), lessonResult.data, "lessons");
  renderAssignments(document.querySelector("[data-assigned-exercises]"), exerciseResult.data, "exercises");
}

function readLocalNotifications() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_NOTIFICATIONS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalNotifications(notifications) {
  try {
    localStorage.setItem(LOCAL_NOTIFICATIONS_KEY, JSON.stringify(notifications.slice(0, 100)));
  } catch {
    // ignore
  }
}

function localNotificationsForCurrentUser() {
  const email = (currentUser?.email || "").trim().toLowerCase();
  if (!email) return [];
  return readLocalNotifications()
    .filter((notification) => (notification.email || "").trim().toLowerCase() === email)
    .map(({ id, title, body, read_at, created_at }) => ({ id, title, body, read_at, created_at }));
}

function renderNotifications(notifications) {
  const container = document.querySelector("[data-notifications]");
  if (!container) return;
  container.replaceChildren();
  const unreadCount = notifications.filter((notification) => !notification.read_at).length;
  const countBadge = document.querySelector("[data-unread-count]");
  if (countBadge) {
    countBadge.textContent = String(unreadCount);
    countBadge.hidden = unreadCount === 0;
  }
  if (!notifications.length) {
    emptyPanel(container, "You have no notifications.");
    return;
  }

  notifications.forEach((notification) => {
    const article = document.createElement("article");
    article.className = "portal-notification";
    article.dataset.read = String(Boolean(notification.read_at));
    const content = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = notification.title;
    const body = document.createElement("p");
    body.textContent = notification.body;
    const time = document.createElement("time");
    time.dateTime = notification.created_at;
    time.textContent = formatDate(notification.created_at);
    content.append(title, body, time);
    article.append(content);
    const actions = document.createElement("div");
    actions.className = "portal-notification-actions";
    if (!notification.read_at) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "portal-button-secondary";
      button.textContent = "Mark as read";
      button.addEventListener("click", async () => {
        button.disabled = true;
        try {
          if (String(notification.id).startsWith("local-")) {
            const all = readLocalNotifications();
            const item = all.find((entry) => entry.id === notification.id);
            if (item) item.read_at = new Date().toISOString();
            writeLocalNotifications(all);
          } else {
            const { error } = await getSupabaseClient()
              .from("notifications")
              .update({ read_at: new Date().toISOString() })
              .eq("id", notification.id)
              .eq("recipient_id", currentUser.id);
            if (error) throw error;
          }
          await loadNotifications();
        } catch (error) {
          showMessage(`Could not update the notification: ${error.message}`, "error");
          button.disabled = false;
        }
      });
      actions.append(button);
    }
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "portal-button-danger";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete notification: ${notification.title}`);
    deleteButton.addEventListener("click", async () => {
      if (!window.confirm("Delete this notification? This action cannot be undone.")) return;
      deleteButton.disabled = true;
      try {
        if (String(notification.id).startsWith("local-")) {
          const remaining = readLocalNotifications().filter((entry) => entry.id !== notification.id);
          writeLocalNotifications(remaining);
        } else {
          const { data, error } = await getSupabaseClient()
            .from("notifications")
            .delete()
            .eq("id", notification.id)
            .eq("recipient_id", currentUser.id)
            .eq("channel", "in_app")
            .select("id");
          if (error) throw error;
          if (!data?.length) throw new Error("The notification could not be found or deleted.");
        }
        await loadNotifications();
      } catch (error) {
        showMessage(`Could not delete the notification: ${error.message}`, "error");
        deleteButton.disabled = false;
      }
    });
    actions.append(deleteButton);
    article.append(actions);
    container.append(article);
  });
}

async function loadNotifications() {
  const { data, error } = await getSupabaseClient()
    .from("notifications")
    .select("id,title,body,read_at,created_at")
    .eq("recipient_id", currentUser.id)
    .eq("channel", "in_app")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  const merged = [...(data || []), ...localNotificationsForCurrentUser()];
  merged.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  renderNotifications(merged.slice(0, 50));
}

function invoiceItemsDetails(items) {
  const details = document.createElement("details");
  details.className = "portal-invoice-details";
  const summary = document.createElement("summary");
  summary.textContent = `${items.length} line item${items.length === 1 ? "" : "s"}`;
  const list = document.createElement("ul");
  items.forEach((item) => {
    const entry = document.createElement("li");
    entry.textContent = `${item.description} — ${item.quantity} × ${item.unit_price_mad} MAD`;
    list.append(entry);
  });
  details.append(summary, list);
  return details;
}

async function loadInvoices() {
  const { data, error } = await getSupabaseClient()
    .from("invoices")
    .select("id,invoice_number,total_mad,currency,issue_date,due_date,status,invoice_items(description,quantity,unit_price_mad),payments(amount_mad,status)")
    .order("issue_date", { ascending: false });
  if (error) throw error;

  fillTable(
    document.querySelector("[data-invoices-body]"),
    data.map((invoice) => {
      const successfulPayments = (invoice.payments || [])
        .filter((payment) => payment.status === "succeeded");
      const amountPaid = successfulPayments.reduce((total, payment) => total + payment.amount_mad, 0);
      const number = document.createElement("div");
      number.append(document.createTextNode(invoice.invoice_number));
      if (invoice.invoice_items?.length) number.append(invoiceItemsDetails(invoice.invoice_items));
      return [
        number,
        formatDate(invoice.issue_date),
        formatDate(invoice.due_date),
        `${invoice.total_mad} ${invoice.currency}`,
        `${amountPaid} ${invoice.currency}`,
        statusBadge(invoice.status)
      ];
    }),
    6,
    "No invoices are available."
  );
}

async function loadNotificationLocale() {
  const { data, error } = await getSupabaseClient()
    .from("profiles")
    .select("preferred_locale")
    .eq("id", currentUser.id)
    .maybeSingle();
  if (error) throw error;
  localeSelect.value = data?.preferred_locale || "en";
  localeSelect.disabled = false;
}

async function loadStudentModules() {
  const supabase = getSupabaseClient();
  const readiness = await supabase.from("assigned_lessons").select("id").limit(0);
  if (readiness.error) {
    if (readiness.error.status === 404 || readiness.error.code === "PGRST205" || readiness.error.code === "42P01") {
      if (learningStatus) learningStatus.textContent = "Teacher sync pending";
      const pendingMessage = "Teacher-assigned lessons appear here once assigned by your coach.";
      emptyPanel(document.querySelector("[data-assigned-lessons]"), pendingMessage);
      emptyPanel(document.querySelector("[data-assigned-exercises]"), pendingMessage);
      emptyPanel(document.querySelector("[data-notifications]"), "No notifications yet.");
      emptyTable(document.querySelector("[data-invoices-body]"), 6, "No invoices recorded yet.");
    } else {
      if (learningStatus) learningStatus.textContent = "Sync limited";
      const unavailableMessage = `Student assignments could not be checked: ${readiness.error.message}`;
      emptyPanel(document.querySelector("[data-assigned-lessons]"), unavailableMessage, "error");
      emptyPanel(document.querySelector("[data-assigned-exercises]"), unavailableMessage, "error");
      emptyPanel(document.querySelector("[data-notifications]"), unavailableMessage, "error");
      emptyTable(document.querySelector("[data-invoices-body]"), 6, unavailableMessage);
    }
    localeSelect.disabled = true;
    return;
  }

  studentModulesAvailable = true;
  if (learningStatus) learningStatus.textContent = "";
  const results = await Promise.allSettled([
    loadAssignments(),
    loadNotifications(),
    loadInvoices(),
    loadNotificationLocale()
  ]);
  const loaders = ["learning assignments", "notifications", "invoices", "notification language"];
  results.forEach((result, index) => {
    if (result.status === "rejected") {
      showMessage(`Could not load ${loaders[index]}: ${result.reason.message}`, "error");
      if (index === 0) {
        emptyPanel(document.querySelector("[data-assigned-lessons]"), "Assignments could not be loaded.", "error");
        emptyPanel(document.querySelector("[data-assigned-exercises]"), "Assignments could not be loaded.", "error");
      } else if (index === 1) {
        emptyPanel(document.querySelector("[data-notifications]"), "Notifications could not be loaded.", "error");
      } else if (index === 2) {
        emptyTable(document.querySelector("[data-invoices-body]"), 6, "Invoices could not be loaded.");
      } else {
        localeSelect.disabled = true;
      }
    }
  });
}

// ============================================================
// UI Controls & Account Bootstrap
// ============================================================
function syncSegmentedButtons(containerSelector, attrName, value) {
  const wrap = document.querySelector(containerSelector);
  if (!wrap) return;
  wrap.querySelectorAll("button").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.getAttribute(attrName) === value));
  });
}

function setupPortalInteractions() {
  // Schedule filters & booking drawer
  document.querySelectorAll("#spScheduleFilter button").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeScheduleFilter = btn.dataset.schedFilter || "upcoming";
      syncSegmentedButtons("#spScheduleFilter", "data-sched-filter", activeScheduleFilter);
      renderScheduleView();
    });
  });
  document.getElementById("btnToggleBookDrawer")?.addEventListener("click", () => toggleBookDrawer());
  document.getElementById("btnCancelBookDrawer")?.addEventListener("click", () => toggleBookDrawer(false));

  // New Modules level filters
  document.querySelectorAll("#spModuleLevelFilter button").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeModuleLevelFilter = btn.dataset.level || "ALL";
      activeModuleTrackFilter = "";
      syncSegmentedButtons("#spModuleLevelFilter", "data-level", activeModuleLevelFilter);
      renderModulesGrid();
    });
  });

  // Saved Courses tabs
  document.querySelectorAll("#spCoursesFilter button").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCourseTab = btn.dataset.courseTab || "saved";
      syncSegmentedButtons("#spCoursesFilter", "data-course-tab", activeCourseTab);
      renderCoursesGrid();
    });
  });

  // Assignments & Quizzes tabs
  document.querySelectorAll("#spWorkTabBar button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.workTab || "quizzes";
      syncSegmentedButtons("#spWorkTabBar", "data-work-tab", tab);
      document.getElementById("spQuizzesPane").hidden = tab !== "quizzes";
      document.getElementById("spAssignedPane").hidden = tab !== "assigned";
      document.getElementById("spQuizHistoryPane").hidden = tab !== "history";
    });
  });

  // Module modal close
  document.getElementById("btnCloseModuleModal")?.addEventListener("click", closeModuleModal);
  document.getElementById("spModuleModal")?.addEventListener("click", (e) => {
    if (e.target.id === "spModuleModal") closeModuleModal();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModuleModal();
  });

  // Live Classroom controls
  document.querySelector("[data-refresh-live-rooms]")?.addEventListener("click", loadStudentLiveRooms);
  const joinFromCodeInput = () => {
    const code = document.getElementById("studentRoomCodeInput")?.value.trim();
    if (!code) {
      showMessage("Please enter the classroom room code shared by your teacher.", "error");
      document.getElementById("studentRoomCodeInput")?.focus();
      return;
    }
    openStudentLiveClassroom(code);
  };
  document.getElementById("btnStudentJoinCode")?.addEventListener("click", joinFromCodeInput);
  document.getElementById("studentRoomCodeInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      joinFromCodeInput();
    }
  });
  document.getElementById("btnCloseStudentLiveOverlay")?.addEventListener("click", closeStudentLiveClassroom);
  window.addEventListener("message", (event) => {
    if (event.data && event.data.type === "splus:live-classroom-closed") {
      closeStudentLiveClassroom();
      loadStudentLiveRooms();
    }
  });
}

function setupStudentBookingForm() {
  const form = document.querySelector("[data-student-booking-form]");
  const resultBox = document.querySelector("[data-student-booking-result]");
  const tzBadge = document.getElementById("studentBookingTimezoneBadge");
  const captchaContainer = document.querySelector("[data-student-booking-captcha]");
  if (!form) return;

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Casablanca";
  if (tzBadge) tzBadge.textContent = timezone;
  if (form.elements.requestedDate) {
    form.elements.requestedDate.min = getTodayIsoLocal();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!currentUser) {
      showMessage("Please sign in to submit a booking request.", "error");
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);
    const programSlug = String(formData.get("program") || "business-english");
    const requestedDate = String(formData.get("requestedDate") || "");
    const requestedTime = String(formData.get("requestedTime") || "");
    const phone = String(formData.get("phone") || "").trim();
    const fullName = profileForm?.elements?.fullName?.value?.trim() || currentUser.user_metadata?.full_name || currentUser.email || "Student";
    const email = profileForm?.elements?.email?.value?.trim() || currentUser.email || "";

    if (!requestedDate || requestedDate < getTodayIsoLocal()) {
      showMessage("Please choose today or a future date for your class booking.", "error");
      return;
    }
    if (!requestedTime || phone.length < 5) {
      showMessage("Please enter a valid time and phone number.", "error");
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    try {
      const res = await submitPublicRequest(
        "submit-booking-request",
        {
          programSlug,
          requestedDate,
          requestedTime,
          requestedTimezone: timezone,
          fullName,
          email,
          phone
        },
        captchaContainer
      );

      if (resultBox) {
        resultBox.replaceChildren();
        const card = document.createElement("div");
        card.className = "portal-work-card";
        const heading = document.createElement("h4");
        heading.textContent = `Booking request submitted (${res.reference})`;
        const badge = statusBadge("assigned");
        badge.textContent = "Pending academy confirmation";
        const details = document.createElement("p");
        details.className = "portal-note";
        const programLabel = form.elements.program?.selectedOptions?.[0]?.textContent || programSlug;
        details.textContent = `${programLabel} · ${requestedDate} at ${requestedTime} (${timezone}). Our team will confirm your session shortly.`;
        card.append(heading, badge, details);
        resultBox.append(card);
      }

      await awardXp(30, "Submitted live class request");
      showMessage(`Booking request submitted! Reference number: ${res.reference}.`, "success");
      form.elements.requestedDate.value = "";
      form.elements.requestedTime.value = "";
      if (studentModulesAvailable) {
        await loadNotifications().catch(() => null);
      }
    } catch (error) {
      showMessage(`Could not submit booking request: ${error.message}`, "error");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

document.querySelector("[data-sign-out]").addEventListener("click", async (event) => {
  event.currentTarget.disabled = true;
  try {
    if (backendConfigured) {
      await getSupabaseClient().auth.signOut().catch(() => null);
    }
    if (hasLocalApi) {
      await fetch("api/auth/student-logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "X-Requested-With": "SPlusWorkspace" }
      }).catch(() => null);
    }
    window.location.replace(new URL("student-login.html", window.location.href).href);
  } catch (error) {
    showMessage(`Could not sign out: ${error.message}`, "error");
    event.currentTarget.disabled = false;
  }
});

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = profileForm.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const formData = new FormData(profileForm);
    const fullName = String(formData.get("fullName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const preferredLocale = String(formData.get("locale") || "en");

    if (fullName.length < 2) {
      throw new Error("Please enter your full name (at least 2 characters).");
    }

    let savedSomewhere = false;
    if (hasLocalApi) {
      const headers = {
        "Content-Type": "application/json",
        "X-Requested-With": "SPlusWorkspace"
      };
      if (currentAccessToken) headers.Authorization = `Bearer ${currentAccessToken}`;
      const resp = await fetch("api/student/profile", {
        method: "PUT",
        credentials: "same-origin",
        headers,
        body: JSON.stringify({ fullName, phone, preferredLocale })
      });
      const payload = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(payload?.error || "Could not save your profile.");
      }
      savedSomewhere = true;
    }

    if (hasSupabaseAuth) {
      const profileUpdates = {
        full_name: fullName,
        phone: phone || null,
        updated_at: new Date().toISOString()
      };
      if (studentModulesAvailable && !localeSelect.disabled) {
        profileUpdates.preferred_locale = preferredLocale;
      }
      const { error } = await getSupabaseClient()
        .from("profiles")
        .update(profileUpdates)
        .eq("id", profileForm.dataset.userId);
      if (error && !savedSomewhere) throw error;
      savedSomewhere = true;
    }

    if (!savedSomewhere) {
      throw new Error("Profile saving is unavailable offline.");
    }

    academyStudentName = fullName;
    if (currentUser) {
      currentUser.user_metadata = { ...(currentUser.user_metadata || {}), full_name: fullName };
    }
    renderGamificationHub();
    renderScheduleView();
    showMessage("Your profile was saved.", "success");
  } catch (error) {
    showMessage(`Could not save your profile: ${error.message}`, "error");
  } finally {
    button.disabled = false;
  }
});

async function fetchLocalStudentAccountSession() {
  if (!hasLocalApi) return null;
  try {
    const resp = await fetch("api/auth/student-session", {
      credentials: "same-origin",
      cache: "no-store"
    });
    if (!resp.ok) return null;
    return await resp.json();
  } catch {
    return null;
  }
}

async function syncLocalStudentCookieFromToken(token) {
  if (!hasLocalApi || !token) return;
  try {
    await fetch("api/auth/student-sync", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "SPlusWorkspace",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({})
    });
  } catch {
    // Best-effort sync
  }
}

async function loadStudentAccount() {
  if (!backendConfigured && !hasLocalApi) {
    loading.hidden = true;
    showMessage("Student accounts are not configured yet. Please contact S+ Academy.", "error");
    return;
  }

  let supabase = null;
  let supabaseUser = null;
  if (backendConfigured) {
    supabase = getSupabaseClient();
    supabaseUser = await getSignedInUser(supabase).catch(() => null);
    if (supabaseUser) {
      const { data: sessWrap } = await supabase.auth.getSession().catch(() => ({ data: null }));
      currentAccessToken = sessWrap?.session?.access_token || "";
      if (currentAccessToken) {
        await syncLocalStudentCookieFromToken(currentAccessToken);
      }
    }
  }

  const localSession = await fetchLocalStudentAccountSession();
  const hasBackendStudent = Boolean(localSession?.authenticated && localSession?.user);

  if (!supabaseUser && !hasBackendStudent) {
    window.location.replace(new URL("student-login.html", window.location.href).href);
    return;
  }

  if (supabaseUser && !supabaseUser.email_confirmed_at && !hasBackendStudent) {
    await supabase.auth.signOut().catch(() => null);
    window.location.replace(new URL("student-login.html?verify_required=1", window.location.href).href);
    return;
  }

  hasSupabaseAuth = Boolean(supabaseUser && currentAccessToken);

  const backendUser = localSession?.user || null;
  const resolvedId = backendUser?.id || supabaseUser?.id || "";
  const resolvedEmail = backendUser?.email || supabaseUser?.email || "";
  const resolvedName = backendUser?.fullName || supabaseUser?.user_metadata?.full_name || "";
  const resolvedPhone = backendUser?.phone || "";
  const resolvedLocale = backendUser?.preferredLocale || "en";

  currentUser = supabaseUser || {
    id: resolvedId,
    email: resolvedEmail,
    user_metadata: { full_name: resolvedName }
  };
  if (resolvedName) {
    academyStudentName = resolvedName;
  }

  const emailEl = document.querySelector("[data-user-email]");
  if (emailEl) emailEl.textContent = resolvedEmail;
  profileForm.dataset.userId = resolvedId;

  let profile = null;
  let memberships = [];
  let orders = [];
  let sessions = [];
  let progressRows = [];

  if (hasSupabaseAuth && supabase) {
    try {
      const [profileResult, membershipResult, orderResult] = await Promise.all([
        supabase.from("profiles").select("full_name,email,phone").eq("id", supabaseUser.id).maybeSingle(),
        supabase.from("memberships")
          .select("id,program_id,class_slot_id,status,starts_at,ends_at,programs(name)")
          .eq("student_id", supabaseUser.id)
          .order("starts_at", { ascending: false }),
        supabase.from("orders")
          .select("amount_mad,currency,status,created_at,paid_at,programs(name)")
          .eq("student_id", supabaseUser.id)
          .order("created_at", { ascending: false })
      ]);

      profile = profileResult.data || null;
      memberships = Array.isArray(membershipResult.data) ? membershipResult.data : [];
      orders = Array.isArray(orderResult.data) ? orderResult.data : [];

      const membershipIds = memberships.map((item) => item.id);
      const activeMemberships = memberships.filter((item) =>
        item.status === "active" && new Date(item.ends_at).getTime() > Date.now()
      );
      const activeSlotIds = [...new Set(activeMemberships.map((item) => item.class_slot_id))];
      const [sessionResult, progressResult] = await Promise.all([
        activeSlotIds.length
          ? supabase.from("class_sessions")
            .select("id,title,description,starts_at,ends_at,meeting_url,status,class_slots(program_id,programs(name))")
            .in("class_slot_id", activeSlotIds)
            .eq("status", "scheduled")
            .gte("starts_at", new Date().toISOString())
            .order("starts_at", { ascending: true })
            .limit(25)
          : Promise.resolve({ data: [], error: null }),
        membershipIds.length
          ? supabase.from("lesson_progress")
            .select("attendance,score,teacher_notes,created_at,class_sessions(title,starts_at)")
            .in("membership_id", membershipIds)
            .order("created_at", { ascending: false })
            .limit(200)
          : Promise.resolve({ data: [], error: null })
      ]);

      sessions = Array.isArray(sessionResult.data) ? sessionResult.data : [];
      progressRows = Array.isArray(progressResult.data) ? progressResult.data : [];

      await loadStudentModules();
      if (studentModulesAvailable) {
        try {
          const participantResult = await supabase.from("class_session_students")
            .select("class_session_id")
            .eq("student_id", supabaseUser.id);
          const participantSessionIds = (participantResult.data || []).map((item) => item.class_session_id);
          if (participantSessionIds.length) {
            const scheduledResult = await supabase.from("class_sessions")
              .select("id,title,starts_at,ends_at,meeting_url,status,class_slots(program_id,programs(name))")
              .in("id", participantSessionIds)
              .eq("status", "scheduled")
              .gte("starts_at", new Date().toISOString())
              .order("starts_at", { ascending: true })
              .limit(25);
            if (Array.isArray(scheduledResult.data)) {
              sessions = [...sessions, ...scheduledResult.data];
            }
          }
        } catch {
          // Ignore optional participant schedule errors
        }
      }
    } catch {
      // Fall back gracefully to backend session + gamification + schedule APIs
    }
  }

  if (!hasSupabaseAuth || !studentModulesAvailable) {
    const pendingMessage = "Teacher-assigned lessons appear here once assigned by your coach.";
    emptyPanel(document.querySelector("[data-assigned-lessons]"), pendingMessage);
    emptyPanel(document.querySelector("[data-assigned-exercises]"), pendingMessage);
    renderNotifications(localNotificationsForCurrentUser());
    emptyTable(document.querySelector("[data-invoices-body]"), 6, "No invoices recorded yet.");
    localeSelect.value = resolvedLocale;
    localeSelect.disabled = !hasLocalApi;
  }

  supabaseSessionsCache = sessions;
  teacherProgressCache = progressRows;

  profileForm.elements.fullName.value = profile?.full_name || resolvedName || "";
  profileForm.elements.email.value = profile?.email || resolvedEmail || "";
  profileForm.elements.phone.value = profile?.phone || resolvedPhone || "";

  const bookingForm = document.querySelector("[data-student-booking-form]");
  if (bookingForm && bookingForm.elements.phone && !bookingForm.elements.phone.value) {
    bookingForm.elements.phone.value = profile?.phone || resolvedPhone || "";
  }

  await Promise.all([
    loadGamificationState(),
    loadAcademyLiveSchedule(),
    loadStudentLiveRooms(),
    loadStudentFluencyGrades()
  ]);

  const activeMemberships = memberships.filter((item) =>
    item.status === "active" && new Date(item.ends_at).getTime() > Date.now()
  );
  const markedProgress = teacherProgressCache.filter((item) => item.attendance !== "not_marked");
  const attendedCount = markedProgress.filter((item) => item.attendance === "attended").length;
  const scoredLessons = teacherProgressCache.filter((item) => Number.isFinite(item.score));
  const scoreAverage = scoredLessons.length
    ? Math.round(scoredLessons.reduce((total, item) => total + item.score, 0) / scoredLessons.length)
    : null;
  document.querySelector('[data-progress-stat="attended"]').textContent = String(attendedCount);
  document.querySelector('[data-progress-stat="marked"]').textContent = String(markedProgress.length);
  document.querySelector('[data-progress-stat="average"]').textContent = scoreAverage === null ? "—" : `${scoreAverage}%`;

  const contactText = activeMemberships[0]?.programs?.name || "my S+ Academy course";
  document.querySelector("[data-teacher-contact]").href =
    `https://wa.me/212718613036?text=${encodeURIComponent(`Hello, I am a student in ${contactText} and would like to contact my teacher.`)}`;

  fillTable(
    document.querySelector("[data-memberships-body]"),
    memberships.map((item) => [
      item.programs?.name || "Course",
      item.status,
      `${formatDate(item.starts_at)} – ${formatDate(item.ends_at)}`
    ]),
    3,
    "No course access has been recorded yet."
  );
  fillTable(
    document.querySelector("[data-orders-body]"),
    orders.map((item) => [
      item.programs?.name || "Course",
      `${item.amount_mad} ${item.currency}`,
      item.status,
      formatDate(item.paid_at || item.created_at)
    ]),
    4,
    "No enrollment or payment records are available."
  );

  document.querySelector("[data-refresh-notifications]")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      if (hasSupabaseAuth && studentModulesAvailable) {
        await loadNotifications();
      } else {
        renderNotifications(localNotificationsForCurrentUser());
      }
    } catch (error) {
      showMessage(`Could not refresh notifications: ${error.message}`, "error");
    } finally {
      button.disabled = false;
    }
  });

  renderGamificationHub();
  renderScheduleView();
  renderModulesGrid();
  renderCoursesGrid();
  renderQuizDecks();
  renderQuizHistoryTable();
  renderSpeakingSection();

  loading.hidden = true;
  dashboard.hidden = false;

  const params = new URLSearchParams(window.location.search);
  if (params.get("book") === "1" || window.location.hash === "#book-class") {
    toggleBookDrawer(true);
  }
}

setupPortalInteractions();
setupSpeakingStudio();
setupStudentBookingForm();

try {
  await loadStudentAccount();
} catch (error) {
  loading.hidden = true;
  showMessage(`Could not load your account: ${error.message}`, "error");
}
