import { vocabulary } from '../../vocabulary.js';

import { formatDate } from './adventure.js';

import { addTarget, drawText, drawWrappedText, roundedRect, getAnswerTextLayout } from '../drawing.js';

export function drawSimpleAnswer(context, option, index, x, y, width, height, state, hovered, layout, textLayout) {
  const isSelected = state.selectedDefinition === option.definition;
  const isCorrect = state.answered && option.correct;
  const isWrong = state.answered && isSelected && !option.correct;
  const fill = isCorrect ? '#e5f3e7' : isWrong ? '#fbe8e5' : hovered ? '#f0f2f5' : '#ffffff';
  const edge = isCorrect ? '#4c9860' : isWrong ? '#ce584d' : '#d8dce2';
  roundedRect(context, x, y, width, height, 9, fill, edge, 1.25);
  roundedRect(context, x + 12, y + height / 2 - 12, 24, 24, 12, isCorrect ? '#4c9860' : isWrong ? '#ce584d' : '#eef0f3', null);
  drawText(context, String(index + 1), x + 24, y + height / 2, {
    size: 10,
    color: isCorrect || isWrong ? '#ffffff' : '#404854',
    weight: 750,
    align: 'center',
  });
  context.font = '550 ' + textLayout.fontSize + 'px system-ui, -apple-system, sans-serif';
  context.textAlign = 'left';
  context.textBaseline = 'middle';
  context.fillStyle = '#303844';
  const firstLineY = y + height / 2 - ((textLayout.lines.length - 1) * textLayout.lineHeight) / 2;
  textLayout.lines.forEach((line, lineIndex) => {
    context.fillText(line, x + 46, firstLineY + lineIndex * textLayout.lineHeight, Math.max(20, width - 58));
  });
  addTarget(layout, x, y, width, height, { type: 'choose', index }, 'simple-choice-' + index);
}

export function drawSimplePractice(context, width, height, state, layout, hovered) {
  context.fillStyle = '#f5f4f0';
  context.fillRect(0, 0, width, height);
  drawSimpleHeader(context, width, '音樂術語練習', layout, hovered);

  if (state.complete || !state.currentEntry) {
    drawText(context, '練習完成', width / 2, height * 0.39, { size: width < 430 ? 28 : 36, color: '#28313c', weight: 750, align: 'center' });
    drawText(context, '答對 ' + state.correctCount + ' / ' + state.total + ' 題', width / 2, height * 0.39 + 43, { size: 15, color: '#596473', weight: 550, align: 'center' });
    const buttonY = height * 0.39 + 82;
    const buttonWidth = Math.min(166, (width - 48) / 2);
    roundedRect(context, width / 2 - buttonWidth - 7, buttonY, buttonWidth, 40, 8, '#354b68', null);
    drawText(context, '再練習', width / 2 - buttonWidth / 2 - 7, buttonY + 20, { size: 13, color: '#ffffff', weight: 700, align: 'center' });
    addTarget(layout, width / 2 - buttonWidth - 7, buttonY, buttonWidth, 40, { type: 'again' }, 'simple-again');
    roundedRect(context, width / 2 + 7, buttonY, buttonWidth, 40, 8, '#ffffff', '#cdd2d9');
    drawText(context, '回主畫面', width / 2 + buttonWidth / 2 + 7, buttonY + 20, { size: 13, color: '#35404e', weight: 650, align: 'center' });
    addTarget(layout, width / 2 + 7, buttonY, buttonWidth, 40, { type: 'home' }, 'simple-complete-home');
    return;
  }

  const done = Math.min(state.total, state.questionIndex + (state.answered ? 1 : 0));
  drawText(context, (state.questionIndex + 1) + ' / ' + state.total, 22, 61, { size: 10, color: '#69727e', weight: 650 });
  roundedRect(context, 22, 73, width - 44, 4, 2, '#e0e2e4', null);
  roundedRect(context, 22, 73, Math.max(4, (width - 44) * done / Math.max(1, state.total)), 4, 2, '#6687ae', null);

  const mobile = width < 650;
  const margin = mobile ? 16 : Math.max(34, width * 0.06);
  const columnGap = mobile ? 8 : 14;
  const rowGap = 9;
  const columnWidth = (width - margin * 2 - columnGap) / 2;
  const fontSize = columnWidth < 160 ? 10 : columnWidth < 230 ? 11 : 13;
  const answerLayouts = state.currentEntry.options.map((option) => getAnswerTextLayout(context, option.definition, columnWidth, fontSize, mobile ? 43 : 48, 14));
  const rowHeights = [0, 0];
  answerLayouts.forEach((answerLayout, index) => {
    const row = Math.floor(index / 2);
    rowHeights[row] = Math.max(rowHeights[row], answerLayout.height);
  });
  const termY = Math.max(80, Math.min(height * 0.32, 235));
  const answerGroupHeight = rowHeights[0] + rowGap + rowHeights[1];
  const answerBottomLimit = height - (state.answered ? (mobile ? 92 : 103) : 34);
  const firstY = Math.max(95, Math.min(termY + 64, answerBottomLimit - answerGroupHeight));
  const secondY = firstY + rowHeights[0] + rowGap;
  const answerBottom = secondY + rowHeights[1];
  const feedbackY = answerBottom + (mobile ? 18 : 22);
  const buttonY = feedbackY + (mobile ? 20 : 23);
  const item = state.currentEntry.item;
  const languageNames = { Italian: 'ITALIANO', French: 'FRANÇAIS', German: 'DEUTSCH' };
  const categoryNames = { tempo: 'TEMPO', expression: 'EXPRESSION', modifier: 'MODIFIER', general: 'MARKS & DYNAMICS' };
  drawText(context, languageNames[item.language] + '  ·  ' + categoryNames[item.category], width / 2, termY - 24, { size: 9, color: '#737d89', weight: 700, align: 'center' });
  drawText(context, item.term, width / 2, termY + 4, { size: mobile ? 31 : 43, color: '#28313c', weight: 700, align: 'center', family: 'Georgia, "Times New Roman", serif', maxWidth: width - 36 });
  drawText(context, '選出正確的英文解釋', width / 2, termY + 37, { size: 10, color: '#747d87', weight: 500, align: 'center' });

  for (let index = 0; index < state.currentEntry.options.length; index += 1) {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = margin + column * (columnWidth + columnGap);
    const y = row === 0 ? firstY : secondY;
    drawSimpleAnswer(context, state.currentEntry.options[index], index, x, y, columnWidth, rowHeights[row], state, hovered === 'simple-choice-' + index, layout, answerLayouts[index]);
  }

  if (state.answered) {
    const correctDefinition = state.currentEntry.options.find((option) => option.correct)?.definition || '';
    const feedbackMessage = state.feedback.type === 'correct'
      ? '答對了！'
      : '答錯了，正確答案是「' + correctDefinition + '」。';
    drawText(context, feedbackMessage, width / 2, feedbackY, {
      size: mobile ? 10 : 12,
      color: state.feedback.type === 'correct' ? '#3d7b4e' : '#b3443d',
      weight: 650,
      align: 'center',
      maxWidth: width - 28,
    });
    const nextWidth = mobile ? 112 : 126;
    roundedRect(context, width / 2 - nextWidth / 2, buttonY, nextWidth, mobile ? 34 : 38, 8, '#354b68', null);
    drawText(context, state.questionIndex === state.total - 1 ? '完成練習' : '下一題', width / 2, buttonY + (mobile ? 17 : 19), { size: 12, color: '#ffffff', weight: 700, align: 'center' });
    addTarget(layout, width / 2 - nextWidth / 2, buttonY, nextWidth, mobile ? 34 : 38, { type: 'next' }, 'simple-next');
  } else {
    drawText(context, '也可以按 1–4 選擇答案', width / 2, answerBottom + 18, { size: 9, color: '#858c95', weight: 500, align: 'center' });
  }
}

export function drawSimpleButton(context, x, y, width, height, label, primary, layout, action, id, hovered = false) {
  const fill = primary ? '#354b68' : '#ffffff';
  const color = primary ? '#ffffff' : '#35404e';
  roundedRect(context, x, y, width, height, 8, fill, primary ? null : '#cdd2d9', 1);
  if (hovered) roundedRect(context, x, y, width, height, 8, null, '#6687ae', 1.5);
  drawText(context, label, x + width / 2, y + height / 2, { size: 12, color, weight: 650, align: 'center' });
  addTarget(layout, x, y, width, height, action, id);
}

export function drawSimpleHeader(context, width, title, layout, hovered) {
  drawText(context, title, 22, 25, { size: 15, color: '#28313c', weight: 750 });
  drawSimpleButton(context, width - 146, 10, 58, 30, '設定', false, layout, { type: 'settings' }, 'simple-settings', hovered === 'simple-settings');
  drawSimpleButton(context, width - 78, 10, 60, 30, '離開', false, layout, { type: 'home' }, 'simple-home', hovered === 'simple-home');
}

export function drawSimpleTitle(context, width, height, state, layout, hovered) {
  context.fillStyle = '#f5f4f0';
  context.fillRect(0, 0, width, height);
  drawSimpleButton(context, width - 78, 10, 60, 30, '設定', false, layout, { type: 'settings' }, 'simple-settings', hovered === 'simple-settings');
  drawText(context, 'NOTE BY NOTE', width / 2, height * 0.3, { size: 10, color: '#75808d', weight: 750, align: 'center' });
  drawText(context, '音樂術語練習', width / 2, height * 0.38, { size: width < 430 ? 29 : 38, color: '#28313c', weight: 750, align: 'center' });
  drawText(context, '義大利文、法文與德文術語，配對英文解釋。', width / 2, height * 0.38 + 42, { size: width < 430 ? 10 : 13, color: '#68727e', weight: 500, align: 'center', maxWidth: width - 40 });
  const buttonWidth = Math.min(174, (width - 48) / 2);
  const buttonGap = 10;
  const buttonY = height * (height < 500 ? 0.58 : 0.61);
  const leftX = width / 2 - buttonWidth - buttonGap / 2;
  drawSimpleButton(context, leftX, buttonY, buttonWidth, 42, '開始答題', true, layout, { type: 'enter' }, 'simple-title-enter', hovered === 'simple-title-enter');
  drawSimpleButton(context, width / 2 + buttonGap / 2, buttonY, buttonWidth, 42, '冒險筆記', false, layout, { type: 'book' }, 'simple-title-book', hovered === 'simple-title-book');
  drawText(context, state.mistakeCount ? '已收藏 ' + state.mistakeCount + ' 個錯題' : state.vocabularyTotal + ' 個術語', width / 2, buttonY + 68, { size: 10, color: '#7a838d', weight: 550, align: 'center' });
}

export function drawSimpleNotebook(context, width, height, state, layout, hovered) {
  context.fillStyle = '#f5f4f0';
  context.fillRect(0, 0, width, height);
  drawSimpleHeader(context, width, '冒險筆記', layout, hovered);
  const entries = state.notebookEntries;
  const tabsWidth = Math.min(width - 36, 330);
  const tabGap = 8;
  const tabWidth = (tabsWidth - tabGap) / 2;
  const tabY = 55;
  [
    { value: 'all', label: '全部術語 · ' + vocabulary.length },
    { value: 'wrong', label: '只看錯題 · ' + state.mistakeCount },
  ].forEach((tab, index) => {
    const x = (width - tabsWidth) / 2 + index * (tabWidth + tabGap);
    const active = state.notebookFilter === tab.value;
    roundedRect(context, x, tabY, tabWidth, 32, 7, active ? '#e5e9ef' : '#ffffff', active ? '#9aabba' : '#d8dce2');
    drawText(context, tab.label, x + tabWidth / 2, tabY + 16, { size: width < 380 ? 9 : 10, color: '#35404e', weight: 600, align: 'center' });
    addTarget(layout, x, tabY, tabWidth, 32, { type: 'notebook-filter', value: tab.value }, 'simple-filter-' + tab.value);
  });

  if (!entries.length) {
    drawText(context, '還沒有錯題紀錄', width / 2, height * 0.39, { size: width < 430 ? 23 : 29, color: '#28313c', weight: 700, align: 'center' });
    drawText(context, '答錯的術語會收藏在這裡。', width / 2, height * 0.39 + 37, { size: 12, color: '#68727e', weight: 500, align: 'center' });
    drawSimpleButton(context, width / 2 - 72, height * 0.39 + 67, 144, 39, '回主畫面', true, layout, { type: 'home' }, 'simple-notebook-home', hovered === 'simple-notebook-home');
    return;
  }

  const entry = entries[state.mistakeCursor % entries.length];
  const languageNames = { Italian: 'ITALIANO', French: 'FRANÇAIS', German: 'DEUTSCH' };
  const categoryNames = { tempo: 'TEMPO', expression: 'EXPRESSION', modifier: 'MODIFIER', general: 'MARKS & DYNAMICS' };
  const compact = height < 500;
  const centerY = compact ? height * 0.40 : height * 0.38;
  const definitionLines = drawWrappedText(context, entry.item.definition, width / 2, centerY + 39, Math.min(width - 68, 620), compact ? 17 : 21, {
    size: width < 430 ? 12 : 15,
    color: '#505b68',
    weight: 500,
    align: 'center',
  });
  drawText(context, languageNames[entry.item.language] + '  ·  ' + categoryNames[entry.item.category], width / 2, centerY - 57, { size: 9, color: '#737d89', weight: 700, align: 'center' });
  drawText(context, entry.item.term, width / 2, centerY - 15, { size: width < 430 ? 32 : 43, color: '#28313c', weight: 700, align: 'center', family: 'Georgia, "Times New Roman", serif', maxWidth: width - 36 });
  const recordDetail = entry.record
    ? '答錯 ' + (entry.record.wrongCount || 1) + ' 次 · ' + formatDate(entry.record.updatedAt) + (entry.record.lastWrongAnswer ? ' · 上次選「' + entry.record.lastWrongAnswer + '」' : '')
    : '尚未答錯';
  const recordY = centerY + 57 + (definitionLines - 1) * (compact ? 17 : 21);
  drawText(context, recordDetail, width / 2, recordY, { size: width < 430 ? 8 : 10, color: entry.record ? '#ad5147' : '#7b848e', weight: 550, align: 'center', maxWidth: width - 36 });
  drawText(context, (state.mistakeCursor + 1) + ' / ' + entries.length, width / 2, recordY + 22, { size: 9, color: '#7b848e', weight: 550, align: 'center' });

  const actionsY = Math.min(height - 79, Math.max(height * 0.58, recordY + 48));
  drawSimpleButton(context, width / 2 - 108, actionsY, 100, compact ? 34 : 40, state.notebookFilter === 'wrong' ? '重新挑戰' : '開始答題', true, layout,
    state.notebookFilter === 'wrong' ? { type: 'review' } : { type: 'enter' }, 'simple-notebook-start', hovered === 'simple-notebook-start');
  drawSimpleButton(context, width / 2 + 8, actionsY, 100, compact ? 34 : 40, state.notebookFilter === 'wrong' && entry.record ? '移出錯題' : '回主畫面', false, layout,
    state.notebookFilter === 'wrong' && entry.record ? { type: 'remove' } : { type: 'home' }, 'simple-notebook-secondary', hovered === 'simple-notebook-secondary');
  if (state.mistakeCount) {
    drawText(context, '清空錯題', width / 2, actionsY + 57, { size: 9, color: '#8a6c58', weight: 650, align: 'center' });
    addTarget(layout, width / 2 - 52, actionsY + 43, 104, 28, { type: 'clear-ask' }, 'simple-clear-ask');
  }
  const arrowY = actionsY - 18;
  drawSimpleButton(context, width / 2 - 151, arrowY, 32, 30, '‹', false, layout, { type: 'book-move', delta: -1 }, 'simple-book-prev', hovered === 'simple-book-prev');
  drawSimpleButton(context, width / 2 + 119, arrowY, 32, 30, '›', false, layout, { type: 'book-move', delta: 1 }, 'simple-book-next', hovered === 'simple-book-next');
}
