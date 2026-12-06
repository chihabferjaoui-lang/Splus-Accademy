import { FOUNDATION_GRAMMAR_LESSONS } from "./foundation-grammar-curriculum.js?v=20261206c";
import { ELEMENTARY_TRACK_LESSONS } from "./curriculum/elementary-track.js?v=20261206c";
import { INTERMEDIATE_GRAMMAR_LESSONS } from "./curriculum/intermediate-grammar.js?v=20261206c";
import { INTERMEDIATE_SKILLS_LESSONS } from "./curriculum/intermediate-skills.js?v=20261206c";
import { ADVANCED_TRACK_LESSONS } from "./curriculum/advanced-track.js?v=20261206c";
import { formatRuleList } from "./curriculum/unit-helpers.js?v=20261206c";
import { RULES_FG } from "./curriculum/rules-fg.js?v=20261206c";
import { RULES_EG } from "./curriculum/rules-eg.js?v=20261206c";
import { RULES_EV_EP } from "./curriculum/rules-ev-ep.js?v=20261206c";
import { RULES_IG } from "./curriculum/rules-ig.js?v=20261206c";
import { RULES_IV } from "./curriculum/rules-iv.js?v=20261206c";
import { RULES_IP_II } from "./curriculum/rules-ip-ii.js?v=20261206c";
import { RULES_AG } from "./curriculum/rules-ag.js?v=20261206c";
import { RULES_AV } from "./curriculum/rules-av.js?v=20261206c";
import { RULES_AP_AI } from "./curriculum/rules-ap-ai.js?v=20261206c";

const ALL_MULTI_RULES = {
  ...RULES_FG,
  ...RULES_EG,
  ...RULES_EV_EP,
  ...RULES_IG,
  ...RULES_IV,
  ...RULES_IP_II,
  ...RULES_AG,
  ...RULES_AV,
  ...RULES_AP_AI
};

export const MASTER_COURSE_DEFS = [
  {
    id: "crs-bk-01",
    level: "A1",
    title: "American English Grammar Foundations",
    program: "Day-to-Day English",
    track: "Grammar",
    theme: "blue",
    activityCount: 4,
    description: "116 structured foundational units covering present & past tenses, modals, questions, articles, prepositions, clauses, and core phrasal verbs."
  },
  {
    id: "crs-bk-02",
    level: "A2",
    title: "Elementary Grammar Essentials",
    program: "Day-to-Day English",
    track: "Grammar",
    theme: "indigo",
    activityCount: 4,
    description: "115 elementary grammar units building confident everyday accuracy across tenses, passives, conditionals, pronouns, word order, and prepositional phrases."
  },
  {
    id: "crs-bk-03",
    level: "A2",
    title: "Elementary Vocabulary Builder",
    program: "Day-to-Day English",
    track: "Vocabulary",
    theme: "teal",
    activityCount: 4,
    description: "60 high-frequency elementary vocabulary units for daily routines, home, travel, health, jobs, shopping, and natural verb collocations."
  },
  {
    id: "crs-bk-04",
    level: "A2",
    title: "Elementary Pronunciation Studio",
    program: "Private Tutoring",
    track: "Pronunciation",
    theme: "green",
    activityCount: 3,
    description: "50 guided pronunciation units training vowel contrasts, key consonants, silent letters, word endings (-ed/-s), and clear sentence rhythm."
  },
  {
    id: "crs-bk-05",
    level: "B1",
    title: "Intermediate Grammar Mastery",
    program: "Exam Preparation",
    track: "Grammar",
    theme: "indigo",
    activityCount: 4,
    description: "145 intermediate grammar units mastering aspect contrasts, modals of deduction, reported speech, relative clauses, passives, and exam precision."
  },
  {
    id: "crs-bk-06",
    level: "B1",
    title: "Intermediate Vocabulary Builder",
    program: "Day-to-Day English",
    track: "Vocabulary",
    theme: "teal",
    activityCount: 4,
    description: "100 intermediate vocabulary units expanding expressive range across education, media, travel, work, character, science, and global topics."
  },
  {
    id: "crs-bk-07",
    level: "B1",
    title: "Intermediate Pronunciation Studio",
    program: "Private Tutoring",
    track: "Pronunciation",
    theme: "green",
    activityCount: 3,
    description: "60 intermediate pronunciation labs focusing on schwa reductions, consonant clusters, compound stress, intonation contours, and smooth speech flow."
  },
  {
    id: "crs-bk-08",
    level: "B2",
    title: "Intermediate Idioms & Expressions",
    program: "Business English",
    track: "Idioms & Collocations",
    theme: "purple",
    activityCount: 4,
    description: "60 upper-intermediate idiom and expression units for collaborative meetings, negotiation, diplomacy, contrast, and conversational agility."
  },
  {
    id: "crs-bk-09",
    level: "C1",
    title: "Advanced Grammar & Style Mastery",
    program: "Exam Preparation",
    track: "Grammar",
    theme: "amber",
    activityCount: 4,
    description: "100 advanced grammar and style units refining inversion, cleft structures, participle clauses, hedging, nominalization, and C1 exam accuracy."
  },
  {
    id: "crs-bk-10",
    level: "C1",
    title: "Advanced Vocabulary & Academic Lexis",
    program: "Business English",
    track: "Vocabulary",
    theme: "rose",
    activityCount: 4,
    description: "100 advanced academic and business lexis units building C1 precision across strategy, analysis, policy, research, and executive writing."
  },
  {
    id: "crs-bk-11",
    level: "C1",
    title: "Advanced Pronunciation & Connected Speech",
    program: "Private Tutoring",
    track: "Pronunciation",
    theme: "green",
    activityCount: 3,
    description: "60 advanced pronunciation workshops mastering assimilation, elision, contrastive focus, thought groups, and executive vocal cadence."
  },
  {
    id: "crs-bk-12",
    level: "C1",
    title: "Advanced Idioms & Executive Rhetoric",
    program: "Business English",
    track: "Idioms & Collocations",
    theme: "purple",
    activityCount: 4,
    description: "60 executive rhetoric and advanced idiom units for diplomatic disagreement, strategic framing, negotiation nuance, and persuasive leadership."
  }
];

const NORMALIZED_FOUNDATION_LESSONS = FOUNDATION_GRAMMAR_LESSONS.map((lesson) => ({
  ...lesson,
  courseId: "crs-bk-01",
  courseTitle: "American English Grammar Foundations",
  track: "Grammar",
  program: "Day-to-Day English"
}));

const RAW_MASTER_LESSONS = [
  ...NORMALIZED_FOUNDATION_LESSONS,
  ...ELEMENTARY_TRACK_LESSONS,
  ...INTERMEDIATE_GRAMMAR_LESSONS,
  ...INTERMEDIATE_SKILLS_LESSONS,
  ...ADVANCED_TRACK_LESSONS
];

export const MASTER_LESSONS = RAW_MASTER_LESSONS.map((lesson) => {
  const customRules = ALL_MULTI_RULES[lesson.id];
  if (!customRules) return lesson;
  const formatted = formatRuleList(customRules);
  const firstLine = formatted.split(/\r?\n/)[0] || formatted;
  return {
    ...lesson,
    rulesText: formatted,
    notes: lesson.rulesFormula ? `${lesson.rulesFormula} — ${firstLine}` : firstLine
  };
});

const LESSONS_BY_COURSE_ID = new Map();
MASTER_LESSONS.forEach((lesson) => {
  const list = LESSONS_BY_COURSE_ID.get(lesson.courseId) || [];
  list.push(lesson);
  LESSONS_BY_COURSE_ID.set(lesson.courseId, list);
});

function buildCuratedCourseActivities(courseDef, unitLessons) {
  const targetCount = courseDef.activityCount;
  if (!unitLessons.length) return [];
  const activities = [];
  for (let i = 0; i < targetCount; i++) {
    const unitIdx =
      targetCount === 1
        ? 0
        : Math.min(unitLessons.length - 1, Math.round((i * (unitLessons.length - 1)) / (targetCount - 1)));
    const unit = unitLessons[unitIdx];
    const unitExercises = Array.isArray(unit.exercises) ? unit.exercises : [];
    const pick = unitExercises[i % Math.max(1, unitExercises.length)];
    if (pick) {
      activities.push({
        id: `${courseDef.id}-ex-${i + 1}`,
        type: pick.type,
        prompt: pick.prompt,
        answer: pick.answer
      });
    }
  }
  return activities;
}

export const MASTER_COURSES = MASTER_COURSE_DEFS.map((def) => {
  const unitLessons = LESSONS_BY_COURSE_ID.get(def.id) || [];
  return {
    id: def.id,
    title: def.title,
    level: def.level,
    program: def.program,
    track: def.track,
    theme: def.theme,
    description: def.description,
    lessons: unitLessons.map((u) => ({
      id: `${u.id}-mod`,
      lessonId: u.id,
      title: u.title,
      duration: u.duration || "20 min"
    })),
    exercises: buildCuratedCourseActivities(def, unitLessons)
  };
});
