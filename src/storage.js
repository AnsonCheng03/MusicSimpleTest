export const MISTAKES_STORAGE_KEY = 'note-by-note-mistakes-v1';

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
