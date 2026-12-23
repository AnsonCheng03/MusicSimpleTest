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

export function createSession({ vocabulary, mistakes, mode, language, length }) {
  let candidates;
  if (mode === 'mistakes') {
    const byId = new Map(vocabulary.map((item) => [item.id, item]));
    candidates = Object.keys(mistakes)
      .map((id) => byId.get(id))
      .filter((item) => item && (language === 'all' || item.language === language));
  } else {
    candidates = vocabulary.filter((item) => language === 'all' || item.language === language);
  }

  const deck = shuffle(candidates);
  const count = length === 'all' ? deck.length : Math.min(Number(length), deck.length);
  return {
    mode,
    queue: deck.slice(0, count).map((item) => ({ item, options: makeOptions(item, vocabulary) })),
  };
}
