import { DIMENSIONS, validateAnswers, WORK_SCENARIOS } from "./questions.js";

export const ARCHETYPES = {
  I: "智力开采者",
  A: "灵感制造机",
  S: "人类连接器",
  E: "野心操盘手",
  C: "秩序建筑师",
  R: "现实问题终结者",
};

const round = n => Math.round(n * 10) / 10;

/**
 * Answers 1–30 use a 1–5 interest scale; answers 31–36 use 1–4
 * categorical choices. Scenario answers are deliberately NOT added
 * to the RIASEC interest scores.
 */
export function calculateCareerProfile(answers) {
  if (!validateAnswers(answers)) {
    throw new TypeError("需要36个有效答案：前30题为1–5，后6题为1–4。");
  }

  const scores = Object.fromEntries(DIMENSIONS.map(({ key }) => [key, 0]));
  for (let i = 0; i < 30; i++) scores[DIMENSIONS.find(d => d.key === QUESTIONS_DIMENSION[i]).key] += answers[i];

  const normalized = Object.fromEntries(
    DIMENSIONS.map(({ key }) => [key, round(((scores[key] - 5) / 20) * 100)])
  );
  const sorted = [...DIMENSIONS]
    .map(d => ({ ...d, raw: scores[d.key], score: normalized[d.key] }))
    .sort((a, b) => b.score - a.score);
  const max = sorted[0].score;
  const leading = sorted.filter(d => d.score >= 60 && max - d.score <= 5);
  const high = sorted.filter(d => d.score >= 60);
  const min = sorted[sorted.length - 1].score;
  const topThreeAverage = sorted.slice(0, 3).reduce((sum, d) => sum + d.score, 0) / 3;

  const prefs = answers.slice(30);
  const crossExplorer = high.length >= 2 && topThreeAverage >= 70 &&
    max - min <= 25 && (prefs[5] === 4 || prefs[3] >= 3);
  const independent = max >= 65 && prefs[0] === 2 &&
    prefs[2] === 4 && prefs[5] === 3;

  let type = "探索中";
  let status = "exploring";
  if (crossExplorer) {
    type = "跨界探索者"; status = "composite";
  } else if (independent) {
    type = "独立专业玩家"; status = "composite";
  } else if (max >= 60 && leading.length > 1) {
    type = "多重主导兴趣"; status = "multiple";
  } else if (max >= 40) {
    type = ARCHETYPES[sorted[0].key]; status = max >= 60 ? "established" : "tentative";
  }

  const primaryKey = sorted[0].key;
  const secondary = sorted.filter(d => d.key !== primaryKey && d.score >= 60);
  const workPreferences = WORK_SCENARIOS.map((q, i) => ({
    question: q.prompt,
    choice: prefs[i],
    label: q.tags[prefs[i] - 1],
  }));

  return {
    type, status, scores, normalized, sorted,
    leadingInterests: leading,
    secondaryInterests: secondary,
    primaryInterest: sorted[0],
    secondaryInterest: secondary[0] ?? null,
    workPreferences,
    radarData: DIMENSIONS.map(d => ({ label: d.label, value: normalized[d.key] })),
    scoreNote: "0–100为本测评内部展示分，不是百分位，也不代表能力或职业成功概率。",
  };
}

// Keep the dimension order explicit and stable for radar rendering.
const QUESTIONS_DIMENSION = [
  "R","R","R","R","R",
  "I","I","I","I","I",
  "A","A","A","A","A",
  "S","S","S","S","S",
  "E","E","E","E","E",
  "C","C","C","C","C",
];
