export const MISTAKES_STORAGE_KEY = 'note-by-note-mistakes-v1';
export const PLAYER_STORAGE_KEY = 'note-by-note-player-v1';
export const PRESENTATION_MODE_STORAGE_KEY = 'note-by-note-presentation-mode-v1';

export function readPresentationMode() {
  try {
    const urlMode = new URLSearchParams(window.location.search).get('mode');
    if (urlMode === 'simple' || urlMode === 'adventure') return urlMode;
    return localStorage.getItem(PRESENTATION_MODE_STORAGE_KEY) === 'simple' ? 'simple' : 'adventure';
  } catch {
    return 'adventure';
  }
}

export function savePresentationMode(mode) {
  try {
    localStorage.setItem(PRESENTATION_MODE_STORAGE_KEY, mode === 'simple' ? 'simple' : 'adventure');
    return true;
  } catch {
    return false;
  }
}

export function readMistakes() {
  try {
    const saved = JSON.parse(localStorage.getItem(MISTAKES_STORAGE_KEY) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

export function saveMistakes(mistakes) {
  try {
    localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(mistakes));
    return true;
  } catch {
    return false;
  }
}

export function readPlayer() {
  try {
    const saved = JSON.parse(localStorage.getItem(PLAYER_STORAGE_KEY) || '{}');
    return {
      xp: Math.max(0, Number(saved.xp) || 0),
      coins: Math.max(0, Number(saved.coins) || 0),
      clearedStages: Math.max(0, Number(saved.clearedStages) || 0),
      memorizedTermIds: Array.isArray(saved.memorizedTermIds)
        ? [...new Set(saved.memorizedTermIds.filter((id) => typeof id === 'string'))]
        : [],
      questionStats: saved.questionStats && typeof saved.questionStats === 'object' && !Array.isArray(saved.questionStats)
        ? saved.questionStats
        : {},
    };
  } catch {
    return { xp: 0, coins: 0, clearedStages: 0, memorizedTermIds: [], questionStats: {} };
  }
}

export function savePlayer(player) {
  try {
    localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(player));
    return true;
  } catch {
    return false;
  }
}
