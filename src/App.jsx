import { useEffect, useMemo, useRef, useState } from 'react';
import { createGameCanvas } from './gameCanvas.js';
import { createSession, markQuestionsShown, updateQuestionResult } from './quiz.js';
import { calculateMasteryProgress, updateMemorizedTerms } from './progression.js';
import { readMistakes, readPlayer, readPresentationMode, saveMistakes, savePlayer, savePresentationMode } from './storage.js';
import { vocabulary } from './vocabulary.js';

function initialSession(mistakes, player) {
  return {
    ...createSession({
      vocabulary,
      mistakes,
      questionStats: player.questionStats,
      memorizedTermIds: player.memorizedTermIds,
      mode: 'normal',
      language: 'all',
      length: 10,
    }),
    score: 0,
    streak: 0,
  };
}

function App() {
  const gameContainer = useRef(null);
  const stateRef = useRef(null);
  const dispatchRef = useRef(() => {});
  const installPromptRef = useRef(null);
  const [length, setLength] = useState(10);
  const [mistakes, setMistakes] = useState(readMistakes);
  const [notebookFilter, setNotebookFilter] = useState('all');
  const [player, setPlayer] = useState(readPlayer);
  const [session, setSession] = useState(() => initialSession(readMistakes(), readPlayer()));
  const [questionIndex, setQuestionIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [selectedDefinition, setSelectedDefinition] = useState(null);
  const [feedback, setFeedback] = useState({ message: '', type: '' });
  const [screen, setScreen] = useState('title');
  const [presentationMode, setPresentationMode] = useState(readPresentationMode);
  const [overlay, setOverlay] = useState(null);
  const [mistakeCursor, setMistakeCursor] = useState(0);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [showInstallButton, setShowInstallButton] = useState(false);

  const mistakeEntries = useMemo(() => {
    const byId = new Map(vocabulary.map((item) => [item.id, item]));
    return Object.entries(mistakes)
      .map(([id, record]) => ({ item: byId.get(id), record }))
      .filter(({ item }) => item)
      .sort((left, right) => (right.record.updatedAt || 0) - (left.record.updatedAt || 0));
  }, [mistakes]);
  const notebookEntries = useMemo(() => {
    if (notebookFilter === 'wrong') return mistakeEntries;
    return vocabulary.map((item) => ({ item, record: mistakes[item.id] || null }));
  }, [mistakeEntries, mistakes, notebookFilter]);

  const currentEntry = session.queue[questionIndex];
  const isComplete = session.queue.length > 0 && questionIndex >= session.queue.length;
  const mistakeCount = mistakeEntries.length;
  const masteryProgress = calculateMasteryProgress(player.memorizedTermIds, vocabulary);
  const level = masteryProgress.level;
  const streak = session.streak || 0;
  const score = session.score || 0;

  useEffect(() => {
    const mistakesSaved = saveMistakes(mistakes);
    const playerSaved = savePlayer(player);
    const presentationSaved = savePresentationMode(presentationMode);
    setStorageAvailable(mistakesSaved && playerSaved && presentationSaved);
  }, [mistakes, player, presentationMode]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined;
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}service-worker.js`).catch(() => {});
    return undefined;
  }, []);

  useEffect(() => {
    function handleInstallPrompt(event) {
      event.preventDefault();
      installPromptRef.current = event;
      setShowInstallButton(true);
    }
    function handleInstalled() {
      setShowInstallButton(false);
      installPromptRef.current = null;
    }
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  useEffect(() => {
    if (!gameContainer.current) return undefined;
    return createGameCanvas(
      gameContainer.current,
      () => stateRef.current,
      (action) => dispatchRef.current(action),
    );
  }, []);

  function startSession(mode = 'normal', nextLength = length) {
    const nextSession = createSession({
      vocabulary,
      mistakes,
      questionStats: player.questionStats,
      memorizedTermIds: player.memorizedTermIds,
      mode,
      language: 'all',
      length: mode === 'mistakes' ? 'all' : nextLength,
    });
    const startedAt = Date.now();
    setSession({
      ...nextSession,
      score: 0,
      streak: 0,
      stageCompleted: false,
    });
    setPlayer((previous) => ({
      ...previous,
      questionStats: markQuestionsShown(previous.questionStats, nextSession.queue.map(({ item }) => item.id), startedAt),
    }));
    setQuestionIndex(0);
    setCorrectCount(0);
    setMissedCount(0);
    setHearts(3);
    setSelectedDefinition(null);
    setFeedback({ message: '', type: '' });
  }

  function handleLengthChange(nextLength) {
    setLength(nextLength);
    startSession('normal', nextLength);
  }

  function handleAnswer(option) {
    if (!currentEntry || selectedDefinition !== null) return;
    setSelectedDefinition(option.definition);

    if (option.correct) {
      setCorrectCount((count) => count + 1);
      const reward = 10 + Math.min(streak, 5) * 2;
      setSession((previous) => ({ ...previous, score: (previous.score || 0) + reward, streak: (previous.streak || 0) + 1 }));
      setPlayer((previous) => updateMemorizedTerms({
        ...previous,
        xp: previous.xp + reward,
        coins: previous.coins + 1,
        questionStats: updateQuestionResult(previous.questionStats, currentEntry.item.id, true),
      }, currentEntry.item.id, true));
      setHearts((previous) => Math.min(3, previous + 1));

      if (mistakes[currentEntry.item.id]) {
        setMistakes((previous) => {
          const next = { ...previous };
          delete next[currentEntry.item.id];
          return next;
        });
        setFeedback({ message: `「${currentEntry.item.term}」記牢了！`, type: 'correct', reward });
      } else {
        setFeedback({ message: `${currentEntry.item.term} = ${currentEntry.item.definition}`, type: 'correct', reward });
      }
      return;
    }

    setMissedCount((count) => count + 1);
    setHearts((previous) => Math.max(0, previous - 1));
    setSession((previous) => ({ ...previous, streak: 0 }));
    setPlayer((previous) => updateMemorizedTerms({
      ...previous,
      questionStats: updateQuestionResult(previous.questionStats, currentEntry.item.id, false),
    }, currentEntry.item.id, false));
    setMistakes((previous) => ({
      ...previous,
      [currentEntry.item.id]: {
        wrongCount: (previous[currentEntry.item.id]?.wrongCount || 0) + 1,
        lastWrongAnswer: option.definition,
        updatedAt: Date.now(),
      },
    }));
    setFeedback({ message: `被史萊姆撞了一下！正解是「${currentEntry.item.definition}」。`, type: 'wrong' });
  }

  function handleNext() {
    if (selectedDefinition === null) return;
    if (questionIndex === session.queue.length - 1 && session.mode === 'normal' && !session.stageCompleted) {
      setPlayer((previous) => ({ ...previous, clearedStages: previous.clearedStages + 1 }));
      setSession((previous) => ({ ...previous, stageCompleted: true }));
    }
    setQuestionIndex((index) => index + 1);
    setSelectedDefinition(null);
    setFeedback({ message: '', type: '' });
  }

  function handleReviewMistakes() {
    if (!mistakeCount) return;
    setNotebookFilter('wrong');
    setScreen('practice');
    setOverlay(null);
    startSession('mistakes', 'all');
  }

  function handleAgain() {
    const mode = session.mode === 'mistakes' && mistakeCount === 0 ? 'normal' : session.mode;
    setScreen('practice');
    setOverlay(null);
    startSession(mode);
  }

  function handleRemoveMistake() {
    const entry = notebookEntries[mistakeCursor];
    if (!entry || !entry.record) return;
    setMistakes((previous) => {
      const next = { ...previous };
      delete next[entry.item.id];
      return next;
    });
    if (notebookFilter === 'wrong') setMistakeCursor((index) => Math.max(0, Math.min(index, mistakeCount - 2)));
  }

  async function handleInstall() {
    const prompt = installPromptRef.current;
    if (!prompt) return;
    await prompt.prompt();
    await prompt.userChoice;
    installPromptRef.current = null;
    setShowInstallButton(false);
  }

  function handleGameAction(action) {
    if (!action) return;
    if (action.type === 'escape') {
      if (overlay === 'clearConfirm') setOverlay('settings');
      else if (overlay) setOverlay(null);
      else if (screen !== 'title') setScreen('title');
      return;
    }
    if (action.type === 'settings') {
      setOverlay((current) => current === 'settings' ? null : 'settings');
      return;
    }
    if (action.type === 'presentation-mode') {
      setPresentationMode(action.value === 'simple' ? 'simple' : 'adventure');
      const currentUrl = new URL(window.location.href);
      if (currentUrl.searchParams.has('mode')) {
        currentUrl.searchParams.delete('mode');
        window.history.replaceState(window.history.state, '', currentUrl.pathname + currentUrl.search + currentUrl.hash);
      }
      return;
    }
    if (action.type === 'book') {
      setOverlay(null);
      setNotebookFilter('all');
      setMistakeCursor(0);
      setScreen('mistakes');
      return;
    }
    if (action.type === 'home') {
      setOverlay(null);
      setScreen('title');
      return;
    }
    if (action.type === 'enter') {
      setOverlay(null);
      startSession('normal');
      setScreen('practice');
      return;
    }
    if (action.type === 'choose') {
      if (selectedDefinition !== null || !currentEntry) return;
      handleAnswer(currentEntry.options[action.index]);
      return;
    }
    if (action.type === 'next') {
      handleNext();
      return;
    }
    if (action.type === 'again') {
      handleAgain();
      return;
    }
    if (action.type === 'length') {
      handleLengthChange(action.value);
      return;
    }
    if (action.type === 'notebook-filter') {
      setNotebookFilter(action.value);
      setMistakeCursor(0);
      return;
    }
    if (action.type === 'close-menu') {
      setOverlay(null);
      return;
    }
    if (action.type === 'clear-ask') {
      setOverlay('clearConfirm');
      return;
    }
    if (action.type === 'clear-cancel') {
      setOverlay('settings');
      return;
    }
    if (action.type === 'clear-confirm') {
      setMistakes({});
      setMistakeCursor(0);
      setOverlay(null);
      return;
    }
    if (action.type === 'book-move') {
      setMistakeCursor((index) => notebookEntries.length ? (index + action.delta + notebookEntries.length) % notebookEntries.length : 0);
      return;
    }
    if (action.type === 'review') {
      handleReviewMistakes();
      return;
    }
    if (action.type === 'remove') {
      handleRemoveMistake();
      return;
    }
    if (action.type === 'install') handleInstall();
    if (action.type === 'practice') setScreen('practice');
  }

  const gameState = {
    screen,
    presentationMode,
    overlay,
    length,
    mistakeEntries,
    notebookEntries,
    notebookFilter,
    mistakeCount,
    mistakeCursor: notebookEntries.length ? Math.min(mistakeCursor, notebookEntries.length - 1) : 0,
    player,
    coins: player.coins,
    level,
    levelProgress: masteryProgress.levelProgress,
    memorizedCount: masteryProgress.memorized,
    memorizedTotal: masteryProgress.total,
    vocabularyTotal: vocabulary.length,
    stage: player.clearedStages + 1,
    session,
    mode: session.mode,
    total: session.queue.length,
    questionIndex,
    correctCount,
    missedCount,
    hearts,
    streak,
    score,
    selectedDefinition,
    answered: selectedDefinition !== null,
    currentEntry,
    complete: isComplete,
    feedback,
    storageAvailable,
    storageWarning: !storageAvailable,
    showInstallButton,
    enemyHealth: Math.max(0, 100 - Math.round((correctCount / Math.max(session.queue.length, 1)) * 100)),
  };
  stateRef.current = gameState;
  dispatchRef.current = handleGameAction;

  return <div ref={gameContainer} className="game-canvas-root" aria-label="音樂術語冒險遊戲" />;
}

export default App;
