function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

function normalizeDefinition(value) {
  return value.toLocaleLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

function definitionsAreSimilar(first, second) {
  const left = normalizeDefinition(first);
  const right = normalizeDefinition(second);
  if (left === right || left.includes(right) || right.includes(left)) return true;

  const leftWords = new Set(left.split(' ').filter(Boolean));
  const rightWords = new Set(right.split(' ').filter(Boolean));
  const common = [...leftWords].filter((word) => rightWords.has(word)).length;
  return common / Math.max(1, Math.min(leftWords.size, rightWords.size)) >= 0.67;
}

function makeOptions(correctItem, vocabulary) {
  const candidates = shuffle(vocabulary.filter((item) => (
    item.category !== correctItem.category
    && !definitionsAreSimilar(item.definition, correctItem.definition)
  )));
  const uniqueDefinitions = new Map();

  for (const candidate of candidates) {
    const normalized = normalizeDefinition(candidate.definition);
    if (!uniqueDefinitions.has(normalized)) uniqueDefinitions.set(normalized, candidate.definition);
  }

  const distractors = [...uniqueDefinitions.values()].slice(0, 3);
  if (distractors.length < 3) {
    for (const candidate of shuffle(vocabulary)) {
      if (distractors.length === 3) break;
      if (candidate.id === correctItem.id) continue;
      if (definitionsAreSimilar(candidate.definition, correctItem.definition)) continue;
      if (distractors.some((definition) => normalizeDefinition(definition) === normalizeDefinition(candidate.definition))) continue;
      distractors.push(candidate.definition);
    }
  }

  return shuffle([correctItem.definition, ...distractors]).map((definition) => ({
    definition,
    correct: definition === correctItem.definition,
  }));
}

const QUESTION_COOLDOWN_MS = 3 * 60 * 1000;
const MAX_WRONG_STREAK_WEIGHT = 18;

function normalizedStats(stats = {}) {
  return {
    correctCount: Math.max(0, Number(stats.correctCount) || 0),
    wrongCount: Math.max(0, Number(stats.wrongCount) || 0),
    wrongStreak: Math.max(0, Number(stats.wrongStreak) || 0),
    reviewStage: Math.max(0, Math.min(2, Number(stats.reviewStage) || 0)),
    lastShownAt: Math.max(0, Number(stats.lastShownAt) || 0),
  };
}

function getQuestionWeight(item, questionStats, mistakes, memorizedIds) {
  const stats = normalizedStats(questionStats[item.id]);
  const mistake = mistakes[item.id];

  if (stats.reviewStage === 1 || mistake) {
    const wrongStreak = Math.max(stats.wrongStreak, Number(mistake?.wrongCount) || 1);
    return Math.min(MAX_WRONG_STREAK_WEIGHT, 6 + Math.max(0, wrongStreak - 1) * 3);
  }
  if (stats.reviewStage === 2) return 3.5;
  if (stats.correctCount > 0 || memorizedIds.has(item.id)) return 0.4;
  return 1;
}

function weightedSample(items, count, getWeight) {
  return items
    .map((item) => ({
      item,
      key: Math.log(Math.max(Number.MIN_VALUE, Math.random())) / Math.max(0.01, getWeight(item)),
    }))
    .sort((left, right) => right.key - left.key)
    .slice(0, count)
    .map(({ item }) => item);
}

function selectNormalDeck(candidates, count, questionStats, mistakes, memorizedTermIds, now) {
  const memorizedIds = new Set(memorizedTermIds);
  const ready = [];
  const cooling = [];

  candidates.forEach((item) => {
    const lastShownAt = normalizedStats(questionStats[item.id]).lastShownAt;
    if (!lastShownAt || now - lastShownAt >= QUESTION_COOLDOWN_MS) ready.push(item);
    else cooling.push(item);
  });

  const getWeight = (item) => getQuestionWeight(item, questionStats, mistakes, memorizedIds);
  const selected = weightedSample(ready, count, getWeight);
  if (selected.length >= count) return selected;

  return selected.concat(weightedSample(cooling, count - selected.length, getWeight));
}

export function updateQuestionResult(questionStats, termId, isCorrect) {
  const previous = normalizedStats(questionStats[termId]);
  const reviewStage = isCorrect
    ? (previous.reviewStage === 1 ? 2 : 0)
    : 1;

  return {
    ...questionStats,
    [termId]: {
      ...previous,
      correctCount: previous.correctCount + (isCorrect ? 1 : 0),
      wrongCount: previous.wrongCount + (isCorrect ? 0 : 1),
      wrongStreak: isCorrect ? 0 : previous.wrongStreak + 1,
      reviewStage,
    },
  };
}

export function markQuestionsShown(questionStats, termIds, now = Date.now()) {
  const next = { ...questionStats };
  termIds.forEach((termId) => {
    next[termId] = { ...normalizedStats(next[termId]), lastShownAt: now };
  });
  return next;
}

export function createSession({
  vocabulary,
  mistakes,
  questionStats = {},
  memorizedTermIds = [],
  mode,
  language,
  length,
  now = Date.now(),
}) {
  let candidates;
  if (mode === 'mistakes') {
    const byId = new Map(vocabulary.map((item) => [item.id, item]));
    candidates = Object.keys(mistakes)
      .map((id) => byId.get(id))
      .filter((item) => item && (language === 'all' || item.language === language));
  } else {
    candidates = vocabulary.filter((item) => language === 'all' || item.language === language);
  }

  const count = length === 'all' ? candidates.length : Math.min(Number(length), candidates.length);
  const deck = mode === 'mistakes'
    ? shuffle(candidates)
    : selectNormalDeck(candidates, count, questionStats, mistakes, memorizedTermIds, now);
  return {
    mode,
    queue: deck.map((item) => ({ item, options: makeOptions(item, vocabulary) })),
  };
}
