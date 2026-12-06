export function formatRuleList(rawRule) {
  if (Array.isArray(rawRule)) {
    return rawRule
      .map((entry, idx) => {
        if (Array.isArray(entry)) {
          const [label, body] = entry;
          return `${idx + 1}. ${String(label || "").trim()}: ${String(body || "").trim()}`;
        }
        return `${idx + 1}. ${String(entry || "").trim()}`;
      })
      .filter(Boolean)
      .join("\n");
  }
  return String(rawRule || "").trim();
}

export function buildUnitLessons({
  idPrefix,
  courseId,
  courseTitle,
  level,
  track,
  program,
  duration = "20 min",
  secondActivityType = "Fill in the Blank",
  specs
}) {
  return specs.map((spec) => {
    const [
      unitNumber,
      topicTitle,
      formula,
      rawRule,
      ex1Sentence,
      ex1Note,
      ex2Sentence,
      ex2Note,
      qPrompt,
      qAnswer,
      act2Prompt,
      act2Answer
    ] = spec;
    const padded = String(unitNumber).padStart(3, "0");
    const rulesText = formatRuleList(rawRule);
    const firstRuleLine = rulesText.split(/\r?\n/)[0] || rulesText;
    return {
      id: `${idPrefix}-u${padded}`,
      courseId,
      courseTitle,
      unitNumber,
      title: `Unit ${unitNumber} · ${topicTitle}`,
      level,
      track,
      program,
      duration,
      rulesFormula: formula,
      rulesText,
      notes: `${formula} — ${firstRuleLine}`,
      examples: [
        { id: `${idPrefix}-ex-${padded}-1`, sentence: ex1Sentence, note: ex1Note },
        { id: `${idPrefix}-ex-${padded}-2`, sentence: ex2Sentence, note: ex2Note }
      ],
      exercises: [
        { id: `${idPrefix}-q1-${padded}`, type: "Multiple Choice", prompt: qPrompt, answer: qAnswer },
        { id: `${idPrefix}-q2-${padded}`, type: secondActivityType, prompt: act2Prompt, answer: act2Answer }
      ]
    };
  });
}
