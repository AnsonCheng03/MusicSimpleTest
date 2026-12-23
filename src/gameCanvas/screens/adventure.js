import { vocabulary } from '../../vocabulary.js';

import { COLORS, addTarget, drawIcon, drawText, drawWrappedText, drawStar, drawAnswer, drawFloatingButton, getAnswerTextLayout, roundedPath, roundedRect } from '../drawing.js';

export function drawHeader(context, width, state, layout) {
  const top = 14;
  context.save();
  context.shadowColor = 'rgba(9, 14, 23, .6)';
  context.shadowBlur = 16;
  context.fillStyle = 'rgba(22, 32, 46, .32)';
  context.beginPath();
  context.arc(34, top + 20, 19, 0, Math.PI * 2);
  context.fill();
  context.restore();
  context.strokeStyle = 'rgba(242, 213, 135, .76)';
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(34, top + 20, 19, 0, Math.PI * 2);
  context.stroke();
  drawText(context, '♪', 34, top + 18, { size: 23, color: COLORS.gold, family: 'Georgia, serif', align: 'center', shadow: true });
  addTarget(layout, 12, top - 1, 44, 42, { type: 'home' }, 'home');

  const title = state.screen === 'mistakes' ? '冒險筆記' : state.screen === 'title' ? '小豆的音樂冒險' : '迷霧森林';
  drawText(context, title, 61, top + 14, { size: width < 430 ? 12 : 15, color: COLORS.pale, weight: 800, shadow: true });
  drawText(context, 'ACT ' + String(state.stage).padStart(2, '0') + '  ·  LV.' + state.level, 61, top + 31, { size: 8, color: 'rgba(245, 226, 173, .9)', weight: 700, shadow: true });

  const iconY = top + 20;
  const gearX = width - 27;
  drawIcon(context, gearX, iconY, '⚙', '設定', state.overlay === 'settings');
  addTarget(layout, gearX - 20, top, 40, 42, { type: 'settings' }, 'settings');

  const statsRight = width - 55;
  const statsLeft = Math.max(130, statsRight - (width < 430 ? 105 : 164));
  if (width < 430) {
    drawText(context, 'LV ' + state.level, statsLeft, top + 12, { size: 8, color: COLORS.gold, weight: 800, shadow: true });
    const barX = statsLeft;
    const barY = top + 26;
    const barWidth = width < 360 ? 51 : 63;
    drawText(context, state.memorizedCount + '/' + state.memorizedTotal, barX + barWidth, top + 12, { size: width < 360 ? 7 : 8, color: 'rgba(242, 233, 206, .88)', weight: 700, align: 'right', shadow: true });
    roundedRect(context, barX, barY, barWidth, 4, 3, 'rgba(18, 30, 40, .78)', 'rgba(251, 239, 195, .45)');
    if (state.levelProgress > 0) roundedRect(context, barX, barY, Math.max(3, barWidth * state.levelProgress / 100), 4, 3, COLORS.gold, null);
    drawText(context, state.coins + ' ✦', statsRight - 4, top + 23, { size: 9, color: COLORS.gold, weight: 800, align: 'right', shadow: true });
  } else {
    drawText(context, 'LV ' + state.level, statsLeft, top + 11, { size: 10, color: COLORS.gold, weight: 800, shadow: true });
    const barX = statsLeft;
    const barY = top + 28;
    const barWidth = width < 700 ? 74 : 108;
    drawText(context, state.memorizedCount + '/' + state.memorizedTotal, barX + barWidth, top + 11, { size: 8, color: 'rgba(242, 233, 206, .88)', weight: 700, align: 'right', shadow: true });
    roundedRect(context, barX, barY, barWidth, 5, 3, 'rgba(18, 30, 40, .82)', 'rgba(251, 239, 195, .42)');
    if (state.levelProgress > 0) roundedRect(context, barX, barY, Math.max(3, barWidth * state.levelProgress / 100), 5, 3, COLORS.gold, null);
    drawText(context, state.coins + ' ✦', width - 58, top + 19, { size: 10, color: COLORS.gold, weight: 800, align: 'right', shadow: true });
  }
}

export function drawProgress(context, width, state) {
  const total = state.total || 0;
  const done = state.complete ? total : Math.min(total, state.questionIndex + (state.answered ? 1 : 0));
  const label = state.mode === 'mistakes' ? '封印複習' : '旋律碎片';
  const y = 73;
  drawText(context, label, 22, y, { size: 9, color: 'rgba(247, 238, 210, .86)', weight: 700, shadow: true });
  drawText(context, total ? String(done).padStart(2, '0') + ' / ' + String(total).padStart(2, '0') : '準備出發', width - 22, y, { size: 9, color: COLORS.gold, weight: 800, align: 'right', shadow: true });
  const x = 95;
  const barWidth = Math.max(25, width - x - 105);
  roundedRect(context, x, y - 2, barWidth, 4, 4, 'rgba(20, 30, 40, .55)', 'rgba(255, 244, 210, .24)');
  if (total) roundedRect(context, x, y - 2, Math.max(4, barWidth * done / total), 4, 4, 'rgba(237, 211, 126, .96)', null);
  if (state.currentEntry && !state.complete) {
    drawText(context, '小豆', 22, 99, { size: 8, color: 'rgba(242, 238, 216, .85)', weight: 700, shadow: true });
    drawText(context, '♥'.repeat(state.hearts) + '♡'.repeat(Math.max(0, 3 - state.hearts)), 49, 99, { size: 10, color: '#ffa398', weight: 800, shadow: true });
    drawText(context, '史萊姆', width - 85, 99, { size: 8, color: 'rgba(242, 238, 216, .82)', weight: 700, align: 'right', shadow: true });
    const enemyBarX = width - 78;
    const enemyBarWidth = 56;
    roundedRect(context, enemyBarX, 97, enemyBarWidth, 5, 3, 'rgba(20, 25, 39, .74)', 'rgba(255, 240, 217, .34)');
    roundedRect(context, enemyBarX, 97, enemyBarWidth * state.enemyHealth / 100, 5, 3, 'rgba(197, 149, 224, .95)', null);
  }
}

export function drawTerm(context, width, y, item, index, languageNames, categoryNames, state, now) {
  const term = item ? item.term : '準備冒險';
  drawText(context, '樂譜碎片  ' + String(index + 1).padStart(2, '0'), width / 2, y - 31, { size: 9, color: 'rgba(255, 238, 183, .88)', weight: 800, align: 'center', shadow: true });
  const pulse = 0.5 + (Math.sin(now * 0.002) + 1) * 0.05;
  context.save();
  context.shadowColor = state.feedback.type === 'correct' ? 'rgba(255, 224, 130, .9)' : 'rgba(244, 216, 164, .65)';
  context.shadowBlur = 13 + pulse * 8;
  const maxSize = width < 430 ? 41 : 57;
  let size = maxSize;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '700 ' + size + 'px Georgia, "Times New Roman", serif';
  while (context.measureText(term).width > width - 42 && size > 22) {
    size -= 2;
    context.font = '700 ' + size + 'px Georgia, "Times New Roman", serif';
  }
  context.fillStyle = COLORS.pale;
  context.fillText(term, width / 2, y, width - 42);
  context.restore();

  if (item) {
    const meta = languageNames[item.language] + '  ·  ' + categoryNames[item.category];
    drawText(context, meta, width / 2, y + 31, { size: 8, color: 'rgba(223, 229, 203, .88)', weight: 700, align: 'center', shadow: true });
  }
}

export function drawPractice(context, width, height, state, layout, hovered, now) {
  const languageNames = { Italian: 'ITALIANO', French: 'FRANÇAIS', German: 'DEUTSCH' };
  const categoryNames = { tempo: 'TEMPO', expression: 'EXPRESSION', modifier: 'MODIFIER', general: 'MARKS & DYNAMICS' };
  if (state.complete || !state.currentEntry) {
    const title = state.total ? (state.mode === 'mistakes' ? '封印解除！' : '旋律碎片找回來了！') : '圖鑑裡還沒有封印';
    drawStar(context, width / 2 - 105, height * 0.39, 14, COLORS.gold, 0.95);
    drawStar(context, width / 2 + 111, height * 0.44, 9, '#d7c3ff', 0.9);
    drawText(context, title, width / 2, height * 0.42, { size: width < 430 ? 25 : 34, color: COLORS.pale, weight: 800, align: 'center', family: 'Georgia, "Times New Roman", serif', shadow: true });
    drawText(context, '答對 ' + state.correctCount + ' 題  ·  獲得 ' + state.score + ' XP  ·  +' + state.correctCount + ' ✦', width / 2, height * 0.42 + 43, { size: width < 430 ? 10 : 13, color: 'rgba(242, 233, 206, .94)', weight: 700, align: 'center', shadow: true });
    drawFloatingButton(context, width / 2 - 73, height * 0.42 + 73, 146, 40, state.total ? '繼續冒險  →' : '開始冒險  →', 'primary', layout, { type: 'again' }, 'again', hovered === 'again');
    return;
  }

  const mobile = width < 650;
  const termY = mobile ? Math.max(145, height * 0.22) : Math.max(155, height * 0.23);
  drawTerm(context, width, termY, state.currentEntry.item, state.questionIndex, languageNames, categoryNames, state, now);
  const columnGap = mobile ? 7 : 36;
  const rowGap = 7;
  const margin = mobile ? 15 : Math.max(38, width * 0.055);
  const colWidth = (width - margin * 2 - columnGap) / 2;
  const fontSize = colWidth < 350 ? 11 : colWidth < 430 ? 12 : 14;
  const minimumRowHeight = mobile ? 43 : 48;
  const verticalPadding = mobile ? 12 : 14;
  const answerLayouts = state.currentEntry.options.map((option) => getAnswerTextLayout(
    context,
    option.definition,
    colWidth,
    fontSize,
    minimumRowHeight,
    verticalPadding,
  ));
  const rowHeights = [0, 0];
  answerLayouts.forEach((answerLayout, index) => {
    const row = Math.floor(index / 2);
    rowHeights[row] = Math.max(rowHeights[row], answerLayout.height);
  });
  const buttonY = height - (mobile ? 47 : 54);
  const feedbackY = state.answered ? buttonY - (mobile ? 20 : 23) : height - (mobile ? 17 : 18);
  const answerBottom = feedbackY - (state.answered ? 13 : 25);
  const secondY = answerBottom - rowHeights[1];
  const firstY = secondY - rowHeights[0] - rowGap;
  const rowY = [firstY, secondY];
  for (let index = 0; index < state.currentEntry.options.length; index += 1) {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = margin + column * (colWidth + columnGap);
    const y = rowY[row];
    const id = 'choice-' + index;
    drawAnswer(context, state.currentEntry.options[index], index, x, y, colWidth, rowHeights[row], state.selectedDefinition, state.answered, hovered === id, layout, answerLayouts[index]);
  }

  if (state.answered) {
    const correct = state.feedback.type === 'correct';
    drawText(context, state.feedback.message || (correct ? '旋律攻擊成功！' : '收進圖鑑，再記住它。'), width / 2, feedbackY, { size: mobile ? 9 : 11, color: correct ? '#dff7d1' : '#ffc3ad', weight: 750, align: 'center', shadow: true, maxWidth: width - 34 });
    const buttonWidth = mobile ? 104 : 118;
    drawFloatingButton(context, width / 2 - buttonWidth / 2, buttonY, buttonWidth, mobile ? 34 : 37, state.questionIndex === state.total - 1 ? '完成任務  →' : '下一回合  →', 'primary', layout, { type: 'next' }, 'next', hovered === 'next');
  } else {
    drawText(context, '點選咒語作答  ·  也可以按 1–4', width / 2, feedbackY, { size: 9, color: 'rgba(237, 238, 215, .76)', weight: 650, align: 'center', shadow: true });
  }
}

export function drawTitleScreen(context, width, height, state, layout, hovered, now) {
  const mobile = width < 650;
  const shortLandscape = height < 500;
  const portraitPhone = mobile && !shortLandscape;
  const brandY = shortLandscape ? height * 0.2 : portraitPhone ? height * 0.205 : height * 0.275;
  const titleY = shortLandscape ? height * 0.31 : portraitPhone ? height * 0.27 : height * 0.34;
  drawStar(context, width / 2 - (mobile ? 116 : 176), titleY + 2, mobile ? 10 : 14, COLORS.gold, 0.86 + Math.sin(now * 0.003) * 0.1);
  drawStar(context, width / 2 + (mobile ? 118 : 180), titleY - 5, mobile ? 8 : 11, '#d7c3ff', 0.82);
  drawText(context, 'NOTE BY NOTE  ·  MUSIC QUEST', width / 2, brandY, { size: mobile ? 8 : 10, color: 'rgba(248, 224, 167, .93)', weight: 850, align: 'center', shadow: true });
  drawText(context, '小豆的音樂冒險', width / 2, titleY, { size: mobile ? 28 : 42, color: COLORS.pale, weight: 800, align: 'center', family: 'Georgia, "Times New Roman", serif', shadow: true });
  drawText(context, '走進迷霧森林，找回失落的旋律。', width / 2, titleY + (mobile ? 38 : 49), { size: mobile ? 10 : 13, color: 'rgba(236, 239, 218, .92)', weight: 650, align: 'center', shadow: true });
  drawText(context, 'ITALIANO   ·   FRANÇAIS   ·   DEUTSCH', width / 2, titleY + (mobile ? (shortLandscape ? 57 : 60) : 82), { size: mobile ? 8 : 10, color: 'rgba(238, 217, 157, .9)', weight: 800, align: 'center', shadow: true });

  const buttonWidth = Math.min(mobile ? 148 : 174, (width - 48) / 2);
  const gap = 10;
  const groupWidth = buttonWidth * 2 + gap;
  const buttonHeight = mobile ? 39 : 44;
  const buttonY = height * (height < 500 ? 0.58 : 0.62);
  const startX = (width - groupWidth) / 2;
  drawFloatingButton(context, startX, buttonY, buttonWidth, buttonHeight, '開始答題  →', 'primary', layout, { type: 'enter' }, 'enter', hovered === 'enter');
  drawFloatingButton(context, startX + buttonWidth + gap, buttonY, buttonWidth, buttonHeight, '冒險筆記  ✧', 'secondary', layout, { type: 'book' }, 'book', hovered === 'book');
  drawText(context, state.mistakeCount ? '已收藏 ' + state.mistakeCount + ' 個錯題' : state.vocabularyTotal + ' 個術語，涵蓋義大利文、法文與德文', width / 2, buttonY + (mobile ? 59 : 65), { size: mobile ? 8 : 10, color: 'rgba(229, 234, 213, .78)', weight: 650, align: 'center', shadow: true, maxWidth: width - 32 });
}

export function formatDate(timestamp) {
  if (!timestamp) return '剛剛';
  const date = new Date(timestamp);
  if (date.toDateString() === new Date().toDateString()) return '今天';
  return new Intl.DateTimeFormat('zh-Hant', { month: 'numeric', day: 'numeric' }).format(date);
}

export function drawNotebook(context, width, height, state, layout, hovered) {
  const entries = state.notebookEntries;
  const compact = height < 500;
  const tabY = height * 0.19;
  drawText(context, '小豆的冒險筆記', width / 2, height * 0.145, { size: 10, color: 'rgba(245, 224, 166, .94)', weight: 800, align: 'center', shadow: true });
  const tabsWidth = Math.min(width - 40, 320);
  const tabGap = 10;
  const tabWidth = (tabsWidth - tabGap) / 2;
  const tabs = [
    { value: 'all', label: '全部術語  ·  ' + vocabulary.length },
    { value: 'wrong', label: '只看錯題  ·  ' + state.mistakeCount },
  ];
  tabs.forEach((tab, index) => {
    const x = (width - tabsWidth) / 2 + index * (tabWidth + tabGap);
    const active = state.notebookFilter === tab.value;
    roundedRect(context, x, tabY, tabWidth, 31, 16, active ? 'rgba(235, 203, 119, .9)' : 'rgba(248, 242, 223, .09)', active ? 'rgba(255, 238, 179, .9)' : 'rgba(248, 242, 223, .4)');
    drawText(context, tab.label, x + tabWidth / 2, tabY + 16, { size: width < 380 ? 9 : 10, color: active ? '#36342d' : COLORS.pale, weight: 750, align: 'center' });
    addTarget(layout, x, tabY, tabWidth, 31, { type: 'notebook-filter', value: tab.value }, 'filter-' + tab.value);
  });

  if (!entries.length) {
    drawText(context, '還沒有錯題紀錄', width / 2, height * 0.42, { size: width < 430 ? 25 : 32, color: COLORS.pale, weight: 800, align: 'center', family: 'Georgia, "Times New Roman", serif', shadow: true });
    drawText(context, '答錯的術語會自動收藏在這裡。', width / 2, height * 0.42 + 42, { size: 11, color: 'rgba(235, 236, 215, .9)', weight: 600, align: 'center', shadow: true });
    drawFloatingButton(context, width / 2 - 76, height * 0.42 + 75, 152, 39, '返回主畫面  →', 'primary', layout, { type: 'home' }, 'home', hovered === 'home');
    return;
  }

  const entry = entries[state.mistakeCursor % entries.length];
  const languageNames = { Italian: 'ITALIANO', French: 'FRANÇAIS', German: 'DEUTSCH' };
  const categoryNames = { tempo: 'TEMPO', expression: 'EXPRESSION', modifier: 'MODIFIER', general: 'MARKS & DYNAMICS' };
  const centerY = compact ? Math.max(136, height * 0.40) : height * (width < 650 ? 0.43 : 0.46);
  const availableWidth = Math.min(width - 48, 620);
  const categoryY = compact ? tabY + 40 : centerY - 69;
  const termY = compact ? categoryY + 29 : centerY - 21;
  const definitionY = compact ? termY + 28 : centerY + 27;
  const definitionLineHeight = compact ? 15 : 21;
  drawText(context, languageNames[entry.item.language] + '  ·  ' + categoryNames[entry.item.category], width / 2, categoryY, { size: compact ? 8 : 9, color: 'rgba(244, 218, 147, .95)', weight: 800, align: 'center', shadow: true });
  drawText(context, entry.item.term, width / 2, termY, { size: compact ? (width < 430 ? 30 : 38) : width < 430 ? 37 : 48, color: COLORS.pale, weight: 700, align: 'center', family: 'Georgia, "Times New Roman", serif', shadow: true, maxWidth: width - 42 });
  const definitionLines = drawWrappedText(context, entry.item.definition, width / 2, definitionY, availableWidth - 40, definitionLineHeight, { size: compact ? (width < 430 ? 11 : 13) : width < 430 ? 13 : 16, color: '#e5f0d7', weight: 650, align: 'center', shadow: true });
  const recordDetail = entry.record
    ? '答錯 ' + (entry.record.wrongCount || 1) + ' 次  ·  ' + formatDate(entry.record.updatedAt) + (entry.record.lastWrongAnswer ? '  ·  上次選「' + entry.record.lastWrongAnswer + '」' : '')
    : '尚未答錯';
  const arrowY = compact
    ? Math.min(height - 100, definitionY + definitionLines * definitionLineHeight + 35)
    : centerY + 142;
  const recordY = compact
    ? Math.min(arrowY - 28, definitionY + (definitionLines - 1) * definitionLineHeight + 20)
    : Math.max(centerY + 76, definitionY + definitionLines * definitionLineHeight + 4);
  const counterY = compact ? arrowY - 12 : Math.max(centerY + 98, recordY + 22);
  drawText(context, recordDetail, width / 2, recordY, { size: width < 430 ? 8 : 10, color: entry.record ? 'rgba(255, 196, 169, .94)' : 'rgba(231, 235, 213, .78)', weight: 650, align: 'center', shadow: true, maxWidth: width - 38 });
  drawText(context, (state.mistakeCursor + 1) + ' / ' + entries.length, width / 2, counterY, { size: 9, color: 'rgba(231, 235, 213, .78)', weight: 600, align: 'center', shadow: true });

  drawIcon(context, width / 2 - 92, arrowY, '‹', '', false);
  drawIcon(context, width / 2 + 92, arrowY, '›', '', false);
  addTarget(layout, width / 2 - 119, arrowY - 22, 54, 46, { type: 'book-move', delta: -1 }, 'book-prev');
  addTarget(layout, width / 2 + 65, arrowY - 22, 54, 46, { type: 'book-move', delta: 1 }, 'book-next');
  const buttonY = arrowY + (compact ? 32 : 38);
  const buttonHeight = compact ? 32 : 39;
  const buttonGap = 10;
  const actionWidth = Math.min(148, (width - 50 - buttonGap) / 2);
  const leftX = width / 2 - actionWidth - buttonGap / 2;
  const rightX = width / 2 + buttonGap / 2;
  const inWrongFilter = state.notebookFilter === 'wrong';
  const primaryLabel = inWrongFilter ? '重新挑戰' : '開始冒險';
  const primaryAction = inWrongFilter ? { type: 'review' } : { type: 'enter' };
  drawFloatingButton(context, leftX, buttonY, actionWidth, buttonHeight, primaryLabel, 'primary', layout, primaryAction, primaryAction.type, hovered === primaryAction.type);
  const rightLabel = inWrongFilter && entry.record ? '移出錯題' : '返回主畫面';
  const rightAction = inWrongFilter && entry.record ? { type: 'remove' } : { type: 'home' };
  drawFloatingButton(context, rightX, buttonY, actionWidth, buttonHeight, rightLabel, 'secondary', layout, rightAction, rightAction.type, hovered === rightAction.type);
  if (state.mistakeCount) {
    if (compact) {
      const clearTargetY = Math.min(buttonY + buttonHeight + 8, height - 32);
      drawText(context, '清空錯題', width / 2, clearTargetY + 14, { size: 9, color: 'rgba(249, 218, 166, .82)', weight: 700, align: 'center', shadow: true });
      addTarget(layout, width / 2 - 52, clearTargetY, 104, 28, { type: 'clear-ask' }, 'clear-ask');
    } else {
      const clearY = buttonY + 57;
      drawText(context, '清空錯題', width / 2, clearY, { size: 9, color: 'rgba(249, 218, 166, .82)', weight: 700, align: 'center', shadow: true });
      addTarget(layout, width / 2 - 52, clearY - 14, 104, 28, { type: 'clear-ask' }, 'clear-ask');
    }
  }
}
