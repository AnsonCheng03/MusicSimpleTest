import React, { useEffect, useMemo, useState } from 'react';
import { createSession } from './quiz.js';
import { readMistakes, saveMistakes } from './storage.js';
import { vocabulary } from './vocabulary.js';

const languageNames = { Italian: 'ITALIAN', French: 'FRENCH', German: 'GERMAN' };
const languageCodes = { Italian: 'it', French: 'fr', German: 'de' };
const categoryNames = {
  tempo: 'TEMPO',
  expression: 'EXPRESSION',
  modifier: 'MODIFIER',
  general: 'MARKS & DYNAMICS',
};
const languageFilters = [
  { value: 'all', label: '全部' },
  { value: 'Italian', label: '義大利文' },
  { value: 'French', label: '法文' },
  { value: 'German', label: '德文' },
];
const sessionLengths = [
  { value: 10, label: '10' },
  { value: 20, label: '20' },
  { value: 'all', label: '全部' },
];

function formatDate(timestamp) {
  if (!timestamp) return '剛剛';
  const date = new Date(timestamp);
  if (date.toDateString() === new Date().toDateString()) return '今天';
  return new Intl.DateTimeFormat('zh-Hant', { month: 'numeric', day: 'numeric' }).format(date);
}

function makeInitialSession(mistakes) {
  return createSession({ vocabulary, mistakes, mode: 'normal', language: 'all', length: 10 });
}

function ChoiceButton({ option, index, selectedDefinition, answered, onChoose }) {
  let stateClass = '';
  if (answered && option.correct) stateClass = 'is-correct';
  else if (answered && option.definition === selectedDefinition) stateClass = 'is-wrong';
  else if (answered) stateClass = 'is-muted';

  return (
    <button
      className={`choice-button ${stateClass}`}
      type="button"
      disabled={answered}
      onClick={() => onChoose(option)}
      aria-pressed={option.definition === selectedDefinition}
    >
      <span className="choice-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <span className="choice-text">{option.definition}</span>
      <span className="choice-mark" aria-hidden="true">{option.correct ? '✓' : '×'}</span>
    </button>
  );
}

function MistakeCard({ item, record, onRemove }) {
  return (
    <article className="mistake-card">
      <div className="mistake-card-top">
        <span className="mistake-language">
          {languageNames[item.language] || item.language.toUpperCase()} · {categoryNames[item.category] || 'MUSIC TERMS'}
        </span>
        <span className="mistake-date">{formatDate(record.updatedAt)}</span>
      </div>
      <h3 lang={languageCodes[item.language]}>{item.term}</h3>
      <p className="mistake-definition">{item.definition}</p>
      {record.lastWrongAnswer && <p className="mistake-wrong-answer">你選了：{record.lastWrongAnswer}</p>}
      <div className="mistake-card-bottom">
        <span className="mistake-count">答錯 {record.wrongCount || 1} 次</span>
        <button
          className="remove-mistake"
          type="button"
          aria-label={`將 ${item.term} 從錯題簿移除`}
          onClick={() => onRemove(item.id)}
        >
          移除
        </button>
      </div>
    </article>
  );
}

function StaffArt() {
  return (
    <div className="staff-art" aria-hidden="true">
      <span className="staff-rule rule-one" />
      <span className="staff-rule rule-two" />
      <span className="staff-rule rule-three" />
      <span className="staff-rule rule-four" />
      <span className="staff-rule rule-five" />
      <span className="staff-note note-a">♪</span>
      <span className="staff-note note-b">♫</span>
      <span className="staff-spark">✳</span>
      <span className="staff-tag">ANDANTE<br /><small>at a walking pace</small></span>
    </div>
  );
}

export default function App() {
  const [language, setLanguage] = useState('all');
  const [length, setLength] = useState(10);
  const [mistakes, setMistakes] = useState(readMistakes);
  const [session, setSession] = useState(() => makeInitialSession(readMistakes()));
  const [questionIndex, setQuestionIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [selectedDefinition, setSelectedDefinition] = useState(null);
  const [feedback, setFeedback] = useState({ message: '', type: '' });
  const [view, setView] = useState('practice');
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstallButton, setShowInstallButton] = useState(false);

  const mistakeEntries = useMemo(() => {
    const byId = new Map(vocabulary.map((item) => [item.id, item]));
    return Object.entries(mistakes)
      .map(([id, record]) => ({ item: byId.get(id), record }))
      .filter(({ item }) => item)
      .sort((left, right) => (right.record.updatedAt || 0) - (left.record.updatedAt || 0));
  }, [mistakes]);

  const currentEntry = session.queue[questionIndex];
  const isComplete = session.queue.length > 0 && questionIndex >= session.queue.length;
  const mistakeCount = mistakeEntries.length;
  const progress = isComplete ? 100 : session.queue.length ? Math.round((questionIndex / session.queue.length) * 100) : 0;

  useEffect(() => {
    setStorageAvailable(saveMistakes(mistakes));
  }, [mistakes]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined;
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}service-worker.js`).catch(() => {});
    return undefined;
  }, []);

  useEffect(() => {
    function handleInstallPrompt(event) {
      event.preventDefault();
      setInstallPrompt(event);
      setShowInstallButton(true);
    }
    function handleInstalled() {
      setShowInstallButton(false);
      setInstallPrompt(null);
    }
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  function startSession(mode = 'normal', nextLanguage = language, nextLength = length) {
    setSession(createSession({ vocabulary, mistakes, mode, language: nextLanguage, length: nextLength }));
    setQuestionIndex(0);
    setCorrectCount(0);
    setMissedCount(0);
    setSelectedDefinition(null);
    setFeedback({ message: '', type: '' });
  }

  function handleLanguageChange(nextLanguage) {
    setLanguage(nextLanguage);
    setView('practice');
    startSession('normal', nextLanguage, length);
  }

  function handleLengthChange(nextLength) {
    setLength(nextLength);
    startSession('normal', language, nextLength);
  }

  function handleAnswer(option) {
    if (!currentEntry || selectedDefinition !== null) return;
    setSelectedDefinition(option.definition);

    if (option.correct) {
      setCorrectCount((count) => count + 1);
      if (session.mode === 'mistakes' && mistakes[currentEntry.item.id]) {
        setMistakes((previous) => {
          const next = { ...previous };
          delete next[currentEntry.item.id];
          return next;
        });
        setFeedback({ message: `答對了！「${currentEntry.item.term}」已從錯題簿移除。`, type: 'correct' });
      } else {
        setFeedback({ message: `答對了！${currentEntry.item.term} = ${currentEntry.item.definition}`, type: 'correct' });
      }
      return;
    }

    setMissedCount((count) => count + 1);
    setMistakes((previous) => ({
      ...previous,
      [currentEntry.item.id]: {
        wrongCount: (previous[currentEntry.item.id]?.wrongCount || 0) + 1,
        lastWrongAnswer: option.definition,
        updatedAt: Date.now(),
      },
    }));
    setFeedback({ message: `記下來了。正確答案是「${currentEntry.item.definition}」。`, type: 'wrong' });
  }

  function handleNext() {
    if (selectedDefinition === null) return;
    setQuestionIndex((index) => index + 1);
    setSelectedDefinition(null);
    setFeedback({ message: '', type: '' });
  }

  function handleReviewMistakes() {
    setLanguage('all');
    setView('practice');
    startSession('mistakes', 'all', length);
  }

  function handleAgain() {
    const mode = session.mode === 'mistakes' && mistakeCount === 0 ? 'normal' : session.mode;
    startSession(mode);
  }

  function handleRemoveMistake(id) {
    setMistakes((previous) => {
      const next = { ...previous };
      delete next[id];
      return next;
    });
  }

  function handleClearMistakes() {
    if (!mistakeCount || !window.confirm('確定清空整本錯題簿？')) return;
    setMistakes({});
  }

  async function handleInstall() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
    setShowInstallButton(false);
  }

  return (
    <div className="page-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="音樂術語配對首頁">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" role="img">
              <path d="M19.2 5.2v16.1a5.2 5.2 0 1 1-2.4-4.4V9.1L27 6.8v12.7a5.2 5.2 0 1 1-2.4-4.4V3.8L19.2 5.2Z" />
            </svg>
          </span>
          <span className="brand-copy">
            <span className="brand-name">Note by Note</span>
            <span className="brand-caption">MUSICAL TERMS · GRADE 5</span>
          </span>
        </a>

        <div className="topbar-actions">
          <div className="saved-note">
            <span className="saved-dot" />
            {storageAvailable ? '錯題自動儲存在這台裝置' : '目前無法儲存錯題'}
          </div>
          {showInstallButton && (
            <button className="install-button" type="button" onClick={handleInstall}>
              <span aria-hidden="true">＋</span> 安裝 App
            </button>
          )}
          <nav className="main-nav" aria-label="主要功能">
            <button
              className={`nav-button ${view === 'practice' ? 'active' : ''}`}
              type="button"
              aria-current={view === 'practice' ? 'page' : undefined}
              onClick={() => setView('practice')}
            >
              練習
            </button>
            <button
              className={`nav-button ${view === 'mistakes' ? 'active' : ''}`}
              type="button"
              aria-current={view === 'mistakes' ? 'page' : undefined}
              onClick={() => setView('mistakes')}
            >
              錯題簿 <span className="nav-count">{mistakeCount}</span>
            </button>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> A LITTLE MUSIC, EVERY DAY</p>
            <h1 id="page-title">看術語，<em>猜意思。</em></h1>
            <p className="hero-description">一題一題，把樂譜上的義大利文、法文與德文，變成你的直覺。</p>
            <div className="hero-meta">
              <span className="deck-count"><strong>{vocabulary.length}</strong> 張學習卡</span>
              <span className="meta-separator" aria-hidden="true" />
              <span>答錯的題目會留在錯題簿</span>
            </div>
          </div>
          <StaffArt />
        </section>

        {view === 'practice' ? (
          <section className="view-panel" aria-labelledby="practice-title">
            <div className="section-heading">
              <div>
                <p className="eyebrow">PRACTICE ROOM</p>
                <h2 id="practice-title">開始配對</h2>
              </div>
              <div className="session-controls" aria-label="選擇練習範圍">
                <div className="language-picker" role="group" aria-label="語言篩選">
                  {languageFilters.map((filter) => (
                    <button
                      key={filter.value}
                      className={`filter-chip ${language === filter.value ? 'selected' : ''}`}
                      type="button"
                      aria-pressed={language === filter.value}
                      onClick={() => handleLanguageChange(filter.value)}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
                <div className="length-picker" role="group" aria-label="選擇題數">
                  <span>題數</span>
                  {sessionLengths.map((option) => (
                    <button
                      key={option.label}
                      className={`length-chip ${length === option.value ? 'selected' : ''}`}
                      type="button"
                      aria-pressed={length === option.value}
                      onClick={() => handleLengthChange(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {currentEntry && !isComplete ? (
              <div className="game-layout">
                <section className="question-column" aria-label="目前術語">
                  <div className="question-progress">
                    <div className="progress-copy">
                      <span className="eyebrow">YOUR SESSION</span>
                      <span className="progress-numbers">
                        {String(questionIndex + 1).padStart(2, '0')} <span>/ {session.queue.length}</span>
                      </span>
                    </div>
                    <div
                      className="progress-track"
                      role="progressbar"
                      aria-label="練習進度"
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-valuenow={progress}
                    >
                      <span style={{ width: `${progress}%` }} />
                    </div>
                  </div>

                  <article className="question-card">
                    <div className="question-card-top">
                      <span className="card-index">CARD {String(questionIndex + 1).padStart(2, '0')}</span>
                      <span className="category-label">{categoryNames[currentEntry.item.category] || 'MUSIC TERMS'}</span>
                    </div>
                    <div className="term-wrap">
                      <span className="language-label">{languageNames[currentEntry.item.language] || currentEntry.item.language.toUpperCase()}</span>
                      <h3 lang={languageCodes[currentEntry.item.language]}>{currentEntry.item.term}</h3>
                      <span className="term-rule" />
                    </div>
                    <p className="question-hint">這個術語最接近哪個意思？</p>
                    <span className="question-corner" aria-hidden="true">♪</span>
                  </article>

                  <div className="session-stats" aria-label="本回合成績">
                    <div className="stat-box">
                      <span className="stat-icon stat-correct" aria-hidden="true">✓</span>
                      <span><strong>{correctCount}</strong><small>答對</small></span>
                    </div>
                    <div className="stat-divider" />
                    <div className="stat-box">
                      <span className="stat-icon stat-missed" aria-hidden="true">↗</span>
                      <span><strong>{missedCount}</strong><small>本回合答錯</small></span>
                    </div>
                    <button className="restart-link" type="button" onClick={() => startSession('normal')}>
                      重新抽題 <span aria-hidden="true">↻</span>
                    </button>
                  </div>
                </section>

                <section className="answer-column" aria-labelledby="answer-title">
                  <div className="answer-heading">
                    <div>
                      <span className="eyebrow">PICK THE MEANING</span>
                      <h3 id="answer-title">選一個解釋</h3>
                    </div>
                    <span className="answer-hint">點選正確答案</span>
                  </div>
                  <div className="answer-list" role="group" aria-label="四個英文解釋">
                    {currentEntry.options.map((option, index) => (
                      <ChoiceButton
                        key={`${option.definition}-${index}`}
                        option={option}
                        index={index}
                        selectedDefinition={selectedDefinition}
                        answered={selectedDefinition !== null}
                        onChoose={handleAnswer}
                      />
                    ))}
                  </div>
                  <div className={`feedback ${feedback.type}`} role="status" aria-live="polite">{feedback.message}</div>
                  <div className="answer-actions">
                    <span className="keyboard-hint">熟悉之後，試著不看提示也能回答。</span>
                    <button className="next-button" type="button" disabled={selectedDefinition === null} onClick={handleNext}>
                      {questionIndex === session.queue.length - 1 ? '完成回合' : '下一題'} <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </section>
              </div>
            ) : isComplete ? (
              <section className="completion-card" aria-live="polite">
                <span className="completion-symbol" aria-hidden="true">♬</span>
                <p className="eyebrow">SESSION COMPLETE</p>
                <h3>{session.mode === 'mistakes' ? '錯題複習完成。' : '這回合完成了。'}</h3>
                <p className="completion-copy">
                  {session.mode === 'mistakes'
                    ? `答對 ${correctCount} 題；還有 ${mistakeCount} 題留在錯題簿，下一回再挑戰。`
                    : `答對 ${correctCount} / ${session.queue.length} 題，本回合有 ${missedCount} 題需要再看一眼。`}
                </p>
                <div className="completion-actions">
                  <button className="next-button" type="button" onClick={handleAgain}>再練一回 <span aria-hidden="true">↻</span></button>
                  <button className="quiet-button" type="button" onClick={() => setView('mistakes')}>查看錯題簿 <span aria-hidden="true">→</span></button>
                </div>
              </section>
            ) : (
              <div className="empty-state">
                <span className="empty-note" aria-hidden="true">♪</span>
                <p className="eyebrow">NOTHING TO REVIEW</p>
                <h3>目前沒有錯題。</h3>
                <p>回到全部題庫繼續練習。</p>
                <button className="quiet-button" type="button" onClick={() => startSession('normal', 'all', length)}>開始練習 <span aria-hidden="true">→</span></button>
              </div>
            )}
          </section>
        ) : (
          <section className="view-panel mistakes-view" aria-labelledby="mistakes-title">
            <div className="section-heading mistakes-heading">
              <div>
                <p className="eyebrow">YOUR PERSONAL REVIEW</p>
                <h2 id="mistakes-title">錯題簿 <span className="heading-count">{mistakeCount}</span></h2>
                <p className="section-subtitle">每一次答錯，都可以成為下一次記住的線索。</p>
              </div>
              <div className="mistake-actions">
                <button className="quiet-button" type="button" disabled={!mistakeCount} onClick={handleClearMistakes}>清空錯題</button>
                <button className="next-button" type="button" disabled={!mistakeCount} onClick={handleReviewMistakes}>錯題再練 <span aria-hidden="true">→</span></button>
              </div>
            </div>
            {mistakeCount ? (
              <div className="mistake-list">
                {mistakeEntries.map(({ item, record }) => (
                  <MistakeCard key={item.id} item={item} record={record} onRemove={handleRemoveMistake} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-note" aria-hidden="true">♪</span>
                <p className="eyebrow">ALL CAUGHT UP</p>
                <h3>目前沒有錯題。</h3>
                <p>繼續練習，答錯的術語會自動收進這裡。</p>
                <button className="quiet-button" type="button" onClick={() => setView('practice')}>回到練習 <span aria-hidden="true">→</span></button>
              </div>
            )}
          </section>
        )}
        {!storageAvailable && <p className="storage-warning" role="status">瀏覽器目前無法儲存錯題，請檢查儲存空間設定。</p>}
      </main>

      <footer className="site-footer">
        <span>NOTE BY NOTE</span>
        <span>Italian · French · German</span>
        <span>學一點，記一點。</span>
      </footer>
    </div>
  );
}
