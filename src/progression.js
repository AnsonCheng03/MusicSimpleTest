export function updateMemorizedTerms(player, termId, isMemorized) {
  const memorized = new Set(player.memorizedTermIds || []);
  if (isMemorized) memorized.add(termId);
  else memorized.delete(termId);
  return { ...player, memorizedTermIds: [...memorized] };
}

export function calculateMasteryProgress(memorizedTermIds, vocabulary) {
  const termIds = new Set(vocabulary.map((item) => item.id));
  const memorizedIds = new Set((memorizedTermIds || []).filter((id) => termIds.has(id)));
  const total = termIds.size;
  const memorized = memorizedIds.size;

  if (!total) return { level: 1, levelProgress: 0, memorized, total };
  if (memorized === total) return { level: 10, levelProgress: 100, memorized, total };

  const levelUnits = memorized / total * 9;
  const level = Math.min(9, Math.floor(levelUnits) + 1);
  const levelProgress = Math.max(0, Math.min(100, (levelUnits - (level - 1)) * 100));

  return { level, levelProgress, memorized, total };
}
