import * as THREE from 'three';
import { vocabulary } from './vocabulary.js';

const COLORS = {
  ink: '#f8f2df',
  muted: '#c4c6b7',
  gold: '#f3d37e',
  mint: '#b5dbbd',
  red: '#ff9b83',
  dark: 'rgba(17, 26, 43, .76)',
  pale: '#fff3d3',
};

const appIconImage = new Image();
appIconImage.src = new URL('./icon-192.png', document.baseURI).href;

function roundedPath(context, x, y, width, height, radius) {
  const corner = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  if (typeof context.roundRect === 'function') {
    context.roundRect(x, y, width, height, corner);
    return;
  }
  context.moveTo(x + corner, y);
  context.lineTo(x + width - corner, y);
  context.quadraticCurveTo(x + width, y, x + width, y + corner);
  context.lineTo(x + width, y + height - corner);
  context.quadraticCurveTo(x + width, y + height, x + width - corner, y + height);
  context.lineTo(x + corner, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - corner);
  context.lineTo(x, y + corner);
  context.quadraticCurveTo(x, y, x + corner, y);
  context.closePath();
}

function roundedRect(context, x, y, width, height, radius, fill, stroke, lineWidth = 1) {
  roundedPath(context, x, y, width, height, radius);
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.lineWidth = lineWidth;
    context.strokeStyle = stroke;
    context.stroke();
  }
}

function drawText(context, value, x, y, options = {}) {
  const {
    size = 14,
    color = COLORS.ink,
    weight = 600,
    align = 'left',
    family = 'system-ui, -apple-system, sans-serif',
    shadow = false,
    maxWidth,
  } = options;
  context.font = weight + ' ' + size + 'px ' + family;
  context.textAlign = align;
  context.textBaseline = 'middle';
  context.fillStyle = color;
  context.shadowColor = shadow ? 'rgba(8, 13, 24, .75)' : 'transparent';
  context.shadowBlur = shadow ? 12 : 0;
  if (maxWidth) context.fillText(String(value), x, y, maxWidth);
  else context.fillText(String(value), x, y);
  context.shadowBlur = 0;
}

function wrapTextLines(context, value, width) {
  const words = String(value).trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    if (context.measureText(word).width > width) {
      if (line) {
        lines.push(line);
        line = '';
      }
      let segment = '';
      for (const character of Array.from(word)) {
        const nextSegment = segment + character;
        if (segment && context.measureText(nextSegment).width > width) {
          lines.push(segment);
          segment = character;
        } else {
          segment = nextSegment;
        }
      }
      line = segment;
      continue;
    }

    const next = line ? line + ' ' + word : word;
    if (context.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

function drawWrappedText(context, value, x, y, width, lineHeight, options = {}) {
  const { size = 14, weight = 600, family = 'system-ui, -apple-system, sans-serif' } = options;
  context.font = weight + ' ' + size + 'px ' + family;
  const lines = wrapTextLines(context, value, width);
  lines.forEach((entry, index) => drawText(context, entry, x, y + index * lineHeight, options));
  return lines.length;
}

function drawStar(context, x, y, radius, color, alpha = 1) {
  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = color;
  context.beginPath();
  for (let point = 0; point < 8; point += 1) {
    const angle = -Math.PI / 2 + point * Math.PI / 4;
    const distance = point % 2 === 0 ? radius : radius * 0.22;
    const px = x + Math.cos(angle) * distance;
    const py = y + Math.sin(angle) * distance;
    if (point === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  }
  context.closePath();
  context.fill();
  context.restore();
}

function addTarget(layout, x, y, width, height, action, id) {
  layout.targets.push({ x, y, width, height, action, id });
}

function drawIcon(context, x, y, glyph, label, active = false) {
  const color = active ? COLORS.gold : 'rgba(246, 245, 224, .88)';
  context.save();
  context.shadowColor = 'rgba(5, 9, 19, .58)';
  context.shadowBlur = 12;
  context.strokeStyle = active ? 'rgba(244, 211, 126, .82)' : 'rgba(248, 242, 223, .5)';
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(x, y, 16, 0, Math.PI * 2);
  context.stroke();
  context.restore();
  drawText(context, glyph, x, y - 1, { size: 15, color, weight: 700, align: 'center', shadow: true });
  if (label) drawText(context, label, x, y + 26, { size: 8, color: 'rgba(247, 241, 220, .8)', weight: 700, align: 'center', shadow: true });
}

function drawAppBadge(context, x, y) {
  const size = 38;
  context.save();
  context.shadowColor = 'rgba(5, 9, 19, .58)';
  context.shadowBlur = 12;
  roundedPath(context, x, y, size, size, 11);
  context.fillStyle = 'rgba(22, 32, 46, .72)';
  context.fill();
  if (appIconImage.complete && appIconImage.naturalWidth > 0) {
    roundedPath(context, x, y, size, size, 11);
    context.clip();
    context.drawImage(appIconImage, x, y, size, size);
  } else {
    drawText(context, '♪', x + size / 2, y + size / 2, { size: 23, color: COLORS.gold, family: 'Georgia, serif', align: 'center', shadow: true });
  }
  context.restore();

  context.save();
  context.strokeStyle = 'rgba(242, 213, 135, .76)';
  context.lineWidth = 1.5;
  roundedPath(context, x, y, size, size, 11);
  context.stroke();
  context.restore();
}

function drawHeader(context, width, state, layout) {
  const top = 14;
  drawAppBadge(context, 15, top + 1);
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

function drawProgress(context, width, state) {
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

function drawTerm(context, width, y, item, index, languageNames, categoryNames, state, now) {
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

function getAnswerTextLayout(context, definition, width, fontSize, minimumHeight, verticalPadding) {
  const textWidth = Math.max(20, width - 47);
  const lineHeight = fontSize + 3;
  context.font = '650 ' + fontSize + 'px system-ui, -apple-system, sans-serif';
  const lines = wrapTextLines(context, definition, textWidth);
  return {
    fontSize,
    lineHeight,
    lines,
    height: Math.max(minimumHeight, lines.length * lineHeight + verticalPadding),
  };
}

function drawAnswer(context, option, index, x, y, width, height, selected, answered, hovered, layout, textLayout) {
  const isSelected = selected === option.definition;
  const isCorrect = answered && option.correct;
  const isWrong = answered && isSelected && !option.correct;
  const keyX = x + 17;
  const centerY = y + height / 2;
  const targetId = 'choice-' + index;
  if (isCorrect) {
    context.save();
    context.shadowColor = 'rgba(165, 226, 154, .9)';
    context.shadowBlur = 22;
    context.strokeStyle = 'rgba(191, 244, 174, .96)';
  } else if (isWrong) {
    context.save();
    context.shadowColor = 'rgba(255, 124, 101, .9)';
    context.shadowBlur = 19;
    context.strokeStyle = 'rgba(255, 155, 131, .96)';
  } else if (hovered) {
    context.save();
    context.shadowColor = 'rgba(255, 227, 151, .75)';
    context.shadowBlur = 14;
    context.strokeStyle = 'rgba(248, 224, 160, .92)';
  } else {
    context.save();
    context.shadowBlur = 0;
    context.strokeStyle = 'rgba(250, 241, 213, .78)';
  }
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(keyX, centerY, 12, 0, Math.PI * 2);
  context.stroke();
  context.restore();
  drawText(context, String(index + 1), keyX, centerY, { size: 9, color: isCorrect ? '#dff7d1' : isWrong ? '#ffc0aa' : COLORS.pale, weight: 800, align: 'center', shadow: true });

  let color = 'rgba(255, 250, 231, .96)';
  if (isCorrect) color = '#dff7d1';
  else if (isWrong) color = '#ffc0aa';
  else if (answered) color = 'rgba(231, 234, 215, .56)';
  else if (hovered) color = '#ffe4a0';
  context.font = '650 ' + textLayout.fontSize + 'px system-ui, -apple-system, sans-serif';
  context.textAlign = 'left';
  context.textBaseline = 'middle';
  context.fillStyle = color;
  context.shadowColor = hovered || isCorrect || isWrong ? 'rgba(7, 11, 20, .9)' : 'rgba(8, 12, 19, .7)';
  context.shadowBlur = hovered || isCorrect || isWrong ? 13 : 7;
  const firstLineY = centerY - ((textLayout.lines.length - 1) * textLayout.lineHeight) / 2;
  textLayout.lines.forEach((line, lineIndex) => {
    context.fillText(line, x + 37, firstLineY + lineIndex * textLayout.lineHeight);
  });
  context.shadowBlur = 0;
  addTarget(layout, x, y, width, height, { type: 'choose', index }, targetId);
}

function drawFloatingButton(context, x, y, width, height, label, kind, layout, action, id, hover = false) {
  const fill = kind === 'primary' ? 'rgba(238, 204, 117, .95)' : 'rgba(18, 27, 44, .42)';
  const color = kind === 'primary' ? '#342d26' : COLORS.pale;
  const edge = kind === 'primary' ? 'rgba(255, 239, 183, .95)' : 'rgba(255, 244, 207, .7)';
  roundedRect(context, x, y, width, height, height / 2, fill, edge, 1.2);
  if (hover) {
    context.save();
    context.shadowColor = 'rgba(255, 222, 129, .9)';
    context.shadowBlur = 18;
    context.strokeStyle = 'rgba(255, 236, 177, .98)';
    context.lineWidth = 1.5;
    roundedPath(context, x, y, width, height, height / 2);
    context.stroke();
    context.restore();
  }
  drawText(context, label, x + width / 2, y + height / 2, { size: 12, color, weight: 800, align: 'center', shadow: kind !== 'primary' });
  addTarget(layout, x - 4, y - 4, width + 8, height + 8, action, id);
}

function drawPractice(context, width, height, state, layout, hovered, now) {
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

function drawTitleScreen(context, width, height, state, layout, hovered, now) {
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
  const gap = 12;
  const groupWidth = buttonWidth * 2 + gap;
  const buttonY = height * (height < 500 ? 0.73 : 0.68);
  drawFloatingButton(context, (width - groupWidth) / 2, buttonY, buttonWidth, mobile ? 42 : 46, '進入冒險  →', 'primary', layout, { type: 'enter' }, 'enter', hovered === 'enter');
  drawFloatingButton(context, (width - groupWidth) / 2 + buttonWidth + gap, buttonY, buttonWidth, mobile ? 42 : 46, '冒險筆記  ✧', 'secondary', layout, { type: 'book' }, 'book', hovered === 'book');
  drawText(context, state.mistakeCount ? '已收藏 ' + state.mistakeCount + ' 個錯題' : state.vocabularyTotal + ' 個術語，開始後從三種語言隨機相遇', width / 2, buttonY + (mobile ? 60 : 66), { size: mobile ? 8 : 10, color: 'rgba(229, 234, 213, .78)', weight: 650, align: 'center', shadow: true, maxWidth: width - 32 });
}

function formatDate(timestamp) {
  if (!timestamp) return '剛剛';
  const date = new Date(timestamp);
  if (date.toDateString() === new Date().toDateString()) return '今天';
  return new Intl.DateTimeFormat('zh-Hant', { month: 'numeric', day: 'numeric' }).format(date);
}

function drawNotebook(context, width, height, state, layout, hovered) {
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

function drawSettings(context, width, height, state, layout, hovered) {
  context.fillStyle = 'rgba(8, 13, 24, .88)';
  context.fillRect(0, 0, width, height);
  const panelWidth = Math.min(width - 34, 400);
  const panelHeight = Math.min(height - 40, state.showInstallButton ? 348 : 290);
  const x = (width - panelWidth) / 2;
  const y = Math.max(20, (height - panelHeight) / 2);
  const gradient = context.createLinearGradient(x, y, x + panelWidth, y + panelHeight);
  gradient.addColorStop(0, 'rgba(34, 48, 61, .97)');
  gradient.addColorStop(1, 'rgba(23, 31, 48, .97)');
  roundedRect(context, x, y, panelWidth, panelHeight, 22, gradient, 'rgba(240, 218, 155, .57)', 1.2);
  roundedRect(context, x + 8, y + 8, panelWidth - 16, panelHeight - 16, 17, null, 'rgba(248, 242, 223, .12)', 1);
  drawText(context, '冒險設定', width / 2, y + 38, { size: 23, color: COLORS.pale, weight: 800, align: 'center', family: 'Georgia, "Times New Roman", serif' });
  drawText(context, '選好你的旅程，再回到森林。', width / 2, y + 64, { size: 10, color: 'rgba(231, 234, 213, .82)', weight: 600, align: 'center' });

  const gap = 7;
  const lengthOptions = [
    { value: 10, label: '10 題' }, { value: 20, label: '20 題' }, { value: 'all', label: '全副牌' },
  ];
  const lengthY = y + 120;
  drawText(context, '任務長度', width / 2, lengthY - 15, { size: 9, color: COLORS.gold, weight: 800, align: 'center' });
  const lengthW = (panelWidth - 48 - gap * 2) / 3;
  lengthOptions.forEach((option, index) => {
    const cellX = x + 24 + index * (lengthW + gap);
    const active = state.length === option.value;
    roundedRect(context, cellX, lengthY, lengthW, 35, 18, active ? 'rgba(235, 203, 119, .96)' : 'rgba(248, 242, 223, .075)', active ? 'rgba(255, 238, 179, .9)' : 'rgba(248, 242, 223, .27)');
    drawText(context, option.label, cellX + lengthW / 2, lengthY + 18, { size: 10, color: active ? '#36342d' : COLORS.pale, weight: 700, align: 'center' });
    addTarget(layout, cellX, lengthY, lengthW, 35, { type: 'length', value: option.value }, 'length-' + option.value);
  });

  const actionsY = lengthY + 66;
  drawFloatingButton(context, x + 24, actionsY, panelWidth - 48, 40, '返回冒險', 'primary', layout, { type: 'close-menu' }, 'close-menu', hovered === 'close-menu');
  if (state.showInstallButton) {
    drawText(context, '將小豆加入裝置主畫面', width / 2, actionsY + 59, { size: 10, color: 'rgba(242, 222, 169, .92)', weight: 700, align: 'center' });
    addTarget(layout, x + 24, actionsY + 44, panelWidth - 48, 32, { type: 'install' }, 'install');
  }
  if (!state.storageAvailable) drawText(context, '目前無法儲存進度', width / 2, y + panelHeight - 21, { size: 9, color: '#ffb6a2', weight: 700, align: 'center' });
}

function drawClearConfirm(context, width, height, state, layout, hovered) {
  context.fillStyle = 'rgba(8, 13, 24, .88)';
  context.fillRect(0, 0, width, height);
  const panelWidth = Math.min(width - 38, 350);
  const panelHeight = 208;
  const x = (width - panelWidth) / 2;
  const y = (height - panelHeight) / 2;
  roundedRect(context, x, y, panelWidth, panelHeight, 20, 'rgba(32, 44, 58, .98)', 'rgba(241, 216, 153, .67)', 1.2);
  drawStar(context, width / 2, y + 35, 11, COLORS.gold, 0.9);
  drawText(context, '要清空所有錯題嗎？', width / 2, y + 71, { size: 18, color: COLORS.pale, weight: 800, align: 'center', family: 'Georgia, "Times New Roman", serif' });
  drawText(context, state.mistakeCount + ' 個錯題紀錄會全部移除。', width / 2, y + 103, { size: 10, color: 'rgba(232, 236, 216, .86)', weight: 600, align: 'center' });
  const buttonWidth = (panelWidth - 54) / 2;
  drawFloatingButton(context, x + 18, y + 139, buttonWidth, 39, '保留圖鑑', 'secondary', layout, { type: 'clear-cancel' }, 'clear-cancel', hovered === 'clear-cancel');
  drawFloatingButton(context, x + 36 + buttonWidth, y + 139, buttonWidth, 39, '確認清空', 'primary', layout, { type: 'clear-confirm' }, 'clear-confirm', hovered === 'clear-confirm');
}

function makeSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 8;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, '#172238');
  gradient.addColorStop(0.48, '#334762');
  gradient.addColorStop(1, '#60795f');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 8, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeHill(width, color, y, amplitude, phase) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, -6);
  shape.lineTo(-width / 2, y);
  const steps = 18;
  for (let index = 0; index <= steps; index += 1) {
    const x = -width / 2 + width * index / steps;
    const top = y + Math.sin(index * 0.58 + phase) * amplitude + Math.sin(index * 0.19 + phase) * amplitude * 0.55;
    shape.lineTo(x, top);
  }
  shape.lineTo(width / 2, -6);
  shape.closePath();
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ color, roughness: 1 }));
  mesh.position.z = -4;
  return mesh;
}

function makeTree(x, y, scale, hue) {
  const group = new THREE.Group();
  group.position.set(x, y, -2.4);
  group.scale.setScalar(scale);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 1.1, 7), new THREE.MeshStandardMaterial({ color: '#533f3a', roughness: 1 }));
  trunk.position.y = 0.36;
  group.add(trunk);
  const colors = hue ? ['#315751', '#3a665a', '#477263'] : ['#304b48', '#3c6159', '#547566'];
  const heights = [1.35, 1.15, 0.95];
  heights.forEach((height, index) => {
    const foliage = new THREE.Mesh(new THREE.ConeGeometry(0.95 - index * 0.15, height, 7), new THREE.MeshStandardMaterial({ color: colors[index], roughness: 1 }));
    foliage.position.y = 0.82 + index * 0.58;
    group.add(foliage);
  });
  return group;
}

function createHero() {
  const group = new THREE.Group();
  const robe = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 14), new THREE.MeshStandardMaterial({ color: '#5d8a70', roughness: 0.82 }));
  robe.scale.set(0.87, 0.94, 0.66);
  robe.position.y = 0.42;
  group.add(robe);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 16), new THREE.MeshStandardMaterial({ color: '#edb899', roughness: 0.88 }));
  head.position.y = 1.23;
  group.add(head);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 10), new THREE.MeshStandardMaterial({ color: '#d7856f', roughness: 0.9 }));
    ear.position.set(side * 0.49, 1.42, -0.01);
    ear.scale.set(0.62, 1.25, 0.48);
    group.add(ear);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 8), new THREE.MeshStandardMaterial({ color: '#f2c4ac', roughness: 1 }));
    inner.position.set(side * 0.5, 1.43, 0.095);
    group.add(inner);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshStandardMaterial({ color: '#34433e', roughness: 0.4 }));
    eye.position.set(side * 0.19, 1.28, 0.49);
    group.add(eye);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: '#e88475', transparent: true, opacity: 0.6 }));
    cheek.position.set(side * 0.35, 1.09, 0.44);
    cheek.scale.set(1.25, 0.55, 0.4);
    group.add(cheek);
    const arm = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: '#e9b397', roughness: 0.9 }));
    arm.position.set(side * 0.42, 0.62, 0.13);
    arm.scale.set(0.8, 1.15, 0.8);
    group.add(arm);
  }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.57, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: '#4e6655', roughness: 0.94 }));
  cap.position.y = 1.43;
  cap.scale.set(1.02, 0.78, 0.87);
  group.add(cap);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.075, 8, 24), new THREE.MeshStandardMaterial({ color: '#d9785f', roughness: 0.9 }));
  scarf.rotation.x = Math.PI / 2;
  scarf.position.set(0, 0.83, 0.03);
  group.add(scarf);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.4, 0.07), new THREE.MeshStandardMaterial({ color: '#d9785f', roughness: 0.88 }));
  scarfTail.position.set(0.2, 0.56, 0.3);
  scarfTail.rotation.z = -0.28;
  group.add(scarfTail);
  const mouthCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.09, 1.06, 0.495), new THREE.Vector3(0, 1.015, 0.52), new THREE.Vector3(0.09, 1.06, 0.495),
  ]);
  const mouth = new THREE.Mesh(new THREE.TubeGeometry(mouthCurve, 8, 0.017, 5, false), new THREE.MeshStandardMaterial({ color: '#4b3d3a' }));
  group.add(mouth);
  return group;
}

function createSlime() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 14), new THREE.MeshStandardMaterial({ color: '#a894df', roughness: 0.72, metalness: 0.02 }));
  body.scale.set(1.08, 0.84, 0.85);
  body.position.y = 0.61;
  group.add(body);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 9), new THREE.MeshStandardMaterial({ color: '#bca8ee', roughness: 0.75 }));
    ear.position.set(side * 0.48, 1.05, 0.02);
    ear.scale.set(0.65, 1.25, 0.7);
    ear.rotation.z = side * -0.38;
    group.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshStandardMaterial({ color: '#453a6e', roughness: 0.38 }));
    eye.position.set(side * 0.22, 0.71, 0.57);
    group.add(eye);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshStandardMaterial({ color: '#efa086', transparent: true, opacity: 0.65 }));
    cheek.position.set(side * 0.42, 0.5, 0.49);
    cheek.scale.set(1.1, 0.5, 0.4);
    group.add(cheek);
  }
  const mouthCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.1, 0.47, 0.59), new THREE.Vector3(0, 0.43, 0.62), new THREE.Vector3(0.1, 0.47, 0.59),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(mouthCurve, 8, 0.018, 5, false), new THREE.MeshStandardMaterial({ color: '#4c3b75' })));
  return group;
}

function createSpark(color) {
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.095, 0), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.42, roughness: 0.42, transparent: true, depthWrite: false }));
  mesh.visible = false;
  return mesh;
}

function createAttackProjectile() {
  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.2, 1),
    new THREE.MeshStandardMaterial({ color: '#ffe28a', emissive: '#ffe28a', emissiveIntensity: 2.2, roughness: 0.25 }),
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.27, 0.035, 6, 18),
    new THREE.MeshBasicMaterial({ color: '#fff3d3', transparent: true, opacity: 0.95 }),
  );
  const trail = Array.from({ length: 4 }, (_, index) => new THREE.Mesh(
    new THREE.SphereGeometry(0.09 - index * 0.012, 8, 6),
    new THREE.MeshBasicMaterial({ color: '#ffe28a', transparent: true, opacity: 0.8 - index * 0.14, depthWrite: false }),
  ));
  group.add(core, ring, ...trail);
  group.visible = false;
  return { group, core, ring, trail };
}

function createGameCanvas(container, getState, dispatch) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(container.clientWidth, container.clientHeight, false);
  renderer.autoClear = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('role', 'application');
  renderer.domElement.setAttribute('aria-label', 'Note by Note 三維音樂術語冒險。點選四個答案，或按鍵盤 1 到 4 作答。');
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.touchAction = 'none';
  container.replaceChildren(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 50);
  camera.position.set(0, 0, 20);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight('#d8e6e9', '#25372e', 2.25));
  const keyLight = new THREE.DirectionalLight('#ffdfaa', 2.6);
  keyLight.position.set(-4, 7, 9);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight('#8cacf2', 17, 18, 2);
  fillLight.position.set(4, 1.7, 5);
  scene.add(fillLight);

  const skyTexture = makeSkyTexture();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ map: skyTexture, depthWrite: false }));
  sky.position.z = -9;
  scene.add(sky);
  const stars = new THREE.Group();
  for (let index = 0; index < 85; index += 1) {
    const material = new THREE.MeshBasicMaterial({ color: index % 5 === 0 ? '#f5dc9a' : '#e1e9e9', transparent: true, opacity: 0.38 + Math.random() * 0.42 });
    const star = new THREE.Mesh(new THREE.SphereGeometry(Math.random() * 0.018 + 0.012, 5, 5), material);
    star.position.set((Math.random() - 0.5) * 14, Math.random() * 8.8 - 0.05, -7.5);
    stars.add(star);
  }
  scene.add(stars);

  const landscape = new THREE.Group();
  scene.add(landscape);
  const fireflies = new THREE.Group();
  const fireflyMeshes = [];
  for (let index = 0; index < 19; index += 1) {
    const firefly = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: index % 3 === 0 ? '#f5d477' : '#a9dfbf', transparent: true, opacity: 0.72 }));
    firefly.position.set((Math.random() - 0.5) * 11, Math.random() * 4.7 - 2.6, -1.2 + Math.random() * 1.8);
    firefly.userData.phase = Math.random() * Math.PI * 2;
    fireflies.add(firefly);
    fireflyMeshes.push(firefly);
  }
  scene.add(fireflies);

  const hero = createHero();
  hero.scale.setScalar(0.82);
  hero.position.z = 1.1;
  const slime = createSlime();
  slime.scale.setScalar(0.85);
  slime.position.z = 0.9;
  scene.add(hero, slime);
  const heroShadow = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24), new THREE.MeshBasicMaterial({ color: '#111921', transparent: true, opacity: 0.27, depthWrite: false }));
  heroShadow.scale.set(1.4, 0.35, 1);
  heroShadow.position.set(0, -0.93, 0.3);
  const slimeShadow = heroShadow.clone();
  slimeShadow.scale.set(1.15, 0.3, 1);
  slimeShadow.position.y = -0.91;
  scene.add(heroShadow, slimeShadow);

  const burst = new THREE.Group();
  const burstMeshes = [];
  for (let index = 0; index < 22; index += 1) {
    const mesh = createSpark(index % 3 === 0 ? '#ffe28a' : index % 3 === 1 ? '#c1eeb7' : '#f8f0d0');
    mesh.userData.velocity = new THREE.Vector3();
    burst.add(mesh);
    burstMeshes.push(mesh);
  }
  scene.add(burst);
  const attackProjectile = createAttackProjectile();
  scene.add(attackProjectile.group);

  const uiScene = new THREE.Scene();
  const uiCanvas = document.createElement('canvas');
  const uiContext = uiCanvas.getContext('2d');
  const uiTexture = new THREE.CanvasTexture(uiCanvas);
  uiTexture.colorSpace = THREE.SRGBColorSpace;
  uiTexture.minFilter = THREE.LinearFilter;
  uiTexture.magFilter = THREE.LinearFilter;
  uiTexture.generateMipmaps = false;
  const blurTarget = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
  blurTarget.texture.colorSpace = THREE.SRGBColorSpace;
  blurTarget.texture.generateMipmaps = false;
  const blurMaterial = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: blurTarget.texture }, uTexelSize: { value: new THREE.Vector2(1, 1) } },
    vertexShader: `varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `uniform sampler2D uMap;
      uniform vec2 uTexelSize;
      varying vec2 vUv;
      void main() {
        vec2 stepSize = uTexelSize * 6.0;
        vec4 color = texture2D(uMap, vUv) * 0.20;
        color += texture2D(uMap, vUv + vec2(stepSize.x, 0.0)) * 0.10;
        color += texture2D(uMap, vUv - vec2(stepSize.x, 0.0)) * 0.10;
        color += texture2D(uMap, vUv + vec2(0.0, stepSize.y)) * 0.10;
        color += texture2D(uMap, vUv - vec2(0.0, stepSize.y)) * 0.10;
        color += texture2D(uMap, vUv + stepSize) * 0.10;
        color += texture2D(uMap, vUv - stepSize) * 0.10;
        color += texture2D(uMap, vUv + vec2(stepSize.x, -stepSize.y)) * 0.10;
        color += texture2D(uMap, vUv + vec2(-stepSize.x, stepSize.y)) * 0.10;
        gl_FragColor = color;
      }`,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const blurredBackground = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), blurMaterial);
  blurredBackground.position.z = 9;
  blurredBackground.renderOrder = 10;
  uiScene.add(blurredBackground);
  const transitionCanvas = document.createElement('canvas');
  const transitionTexture = new THREE.CanvasTexture(transitionCanvas);
  transitionTexture.colorSpace = THREE.SRGBColorSpace;
  transitionTexture.minFilter = THREE.LinearFilter;
  transitionTexture.magFilter = THREE.LinearFilter;
  transitionTexture.generateMipmaps = false;
  const transitionLayer = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ map: transitionTexture, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }),
  );
  transitionLayer.position.z = 10.1;
  transitionLayer.renderOrder = 20;
  transitionLayer.visible = false;
  uiScene.add(transitionLayer);
  const overlay = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ map: uiTexture, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  overlay.position.z = 10;
  overlay.renderOrder = 30;
  uiScene.add(overlay);

  let width = 0;
  let height = 0;
  let dpr = 1;
  let disposed = false;
  let hoveredId = '';
  let pointer = { x: -100, y: -100 };
  let targets = [];
  let previousFeedback = '';
  let effectStartedAt = 0;
  let effectType = '';
  let effectMoveIndex = 0;
  let effectPalette = [];
  let effectPath = null;
  let impactTriggered = false;
  let lastTime = performance.now();
  let currentState = getState();
  let previousSceneKey = '';
  let previousContentKey = '';
  let previousOverlay = false;
  let transitionStartedAt = 0;
  let transitionScope = 'full';
  let transitionActive = false;
  let animationId = 0;
  let resizeFrame = 0;

  function getSceneKey(state) {
    return [state.screen, state.complete ? 'complete' : 'active', state.mode].join(':');
  }

  function getContentKey(state) {
    const question = state.currentEntry?.item?.id || '';
    const note = state.notebookEntries?.[state.mistakeCursor]?.item?.id || '';
    if (state.screen === 'practice') return 'practice:' + question;
    if (state.screen === 'mistakes') return ['mistakes', state.notebookFilter, note].join(':');
    return '';
  }

  function captureTransition(state, scope, now) {
    const transitionContext = transitionCanvas.getContext('2d');
    transitionContext.clearRect(0, 0, transitionCanvas.width, transitionCanvas.height);
    if (scope === 'content') {
      const clipTop = state.screen === 'practice' ? 108 : Math.max(116, height * 0.25);
      transitionContext.save();
      transitionContext.beginPath();
      transitionContext.rect(0, clipTop * dpr, transitionCanvas.width, Math.max(0, transitionCanvas.height - clipTop * dpr));
      transitionContext.clip();
    }
    transitionContext.drawImage(uiCanvas, 0, 0);
    if (scope === 'content') transitionContext.restore();
    transitionTexture.needsUpdate = true;
    transitionStartedAt = now;
    transitionScope = scope;
    transitionActive = true;
  }

  function resize() {
    const bounds = container.getBoundingClientRect();
    const nextWidth = Math.max(1, Math.round(bounds.width));
    const nextHeight = Math.max(1, Math.round(bounds.height));
    const nextDpr = Math.min(window.devicePixelRatio || 1, 1.6);
    if (nextWidth === width && nextHeight === height && nextDpr === dpr) return;
    width = nextWidth;
    height = nextHeight;
    dpr = nextDpr;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    uiCanvas.width = Math.round(width * dpr);
    uiCanvas.height = Math.round(height * dpr);
    transitionCanvas.width = uiCanvas.width;
    transitionCanvas.height = uiCanvas.height;
    transitionTexture.needsUpdate = true;
    transitionActive = false;
    transitionScope = 'full';
    transitionLayer.visible = false;
    transitionLayer.material.opacity = 0;
    transitionLayer.position.y = 0;
    overlay.material.opacity = 1;
    overlay.position.y = 0;
    previousSceneKey = getSceneKey(getState());
    previousContentKey = getContentKey(getState());
    previousOverlay = Boolean(getState().overlay);
    uiContext.setTransform(dpr, 0, 0, dpr, 0, 0);
    blurTarget.setSize(Math.max(1, Math.floor(width * dpr * 0.72)), Math.max(1, Math.floor(height * dpr * 0.72)));
    blurMaterial.uniforms.uTexelSize.value.set(1 / blurTarget.width, 1 / blurTarget.height);
    const aspect = width / height;
    const worldWidth = 10 * aspect;
    camera.left = -worldWidth / 2;
    camera.right = worldWidth / 2;
    camera.top = 5;
    camera.bottom = -5;
    camera.updateProjectionMatrix();
    sky.geometry.dispose();
    sky.geometry = new THREE.PlaneGeometry(worldWidth, 10);
    overlay.geometry.dispose();
    overlay.geometry = new THREE.PlaneGeometry(worldWidth, 10);
    blurredBackground.geometry.dispose();
    blurredBackground.geometry = new THREE.PlaneGeometry(worldWidth, 10);
    transitionLayer.geometry.dispose();
    transitionLayer.geometry = new THREE.PlaneGeometry(worldWidth, 10);
    landscape.clear();
    landscape.add(makeHill(worldWidth + 1.5, '#465d58', -2.05, 0.34, 0.6));
    landscape.add(makeHill(worldWidth + 1.5, '#36544c', -2.45, 0.28, 2.4));
    landscape.add(makeHill(worldWidth + 1.5, '#263e39', -2.9, 0.21, 4.4));
    const treeCount = Math.max(7, Math.ceil(worldWidth / 1.75));
    for (let index = 0; index < treeCount; index += 1) {
      const x = -worldWidth / 2 + (index + 0.5) * worldWidth / treeCount;
      if (Math.abs(x) < 1.6) continue;
      const side = Math.abs(x) / (worldWidth / 2);
      landscape.add(makeTree(x, -2.1 + (index % 2) * 0.22, 0.72 + side * 0.32, index % 2));
    }
    const actorOffset = Math.min(2.4, Math.max(0.84, worldWidth * 0.175));
    hero.position.x = -actorOffset;
    hero.position.y = -0.83;
    slime.position.x = actorOffset;
    slime.position.y = -0.89;
    heroShadow.position.x = -actorOffset;
    slimeShadow.position.x = actorOffset;
  }

  function scheduleResize() {
    if (disposed || resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      resize();
    });
  }

  function triggerEffect(type) {
    effectType = type;
    effectMoveIndex = Math.floor(Math.random() * 3);
    effectStartedAt = performance.now();
    const palettes = type === 'correct'
      ? [['#ffe28a', '#fff3d3', '#c4f0bb'], ['#b8e4ff', '#fff3d3', '#ffe28a'], ['#d8c0ff', '#ffe28a', '#fff3d3']]
      : [['#ff9b83', '#ffd6aa', '#fff3d3'], ['#ceafff', '#ffb1a0', '#ffe28a'], ['#ffcc7c', '#ffc0aa', '#d8c0ff']];
    effectPalette = palettes[effectMoveIndex];
    const attacker = type === 'correct' ? hero : slime;
    const target = type === 'correct' ? slime : hero;
    effectPath = {
      start: attacker.position.clone().add(new THREE.Vector3(0, 0.62, 0)),
      end: target.position.clone().add(new THREE.Vector3(0, 0.62, 0)),
    };
    impactTriggered = false;
    attackProjectile.group.visible = true;
    attackProjectile.core.material.color.set(effectPalette[0]);
    attackProjectile.core.material.emissive.set(effectPalette[0]);
    attackProjectile.ring.material.color.set(effectPalette[1]);
    attackProjectile.trail.forEach((mesh, index) => mesh.material.color.set(effectPalette[index % effectPalette.length]));
    burstMeshes.forEach((mesh, index) => {
      mesh.visible = false;
    });
  }

  function triggerImpact(now) {
    const target = effectPath.end;
    burstMeshes.forEach((mesh, index) => {
      const angle = index * Math.PI * 2 / burstMeshes.length + Math.random() * 0.3;
      const speed = 0.8 + Math.random() * 1.8;
      mesh.position.set(target.x, target.y, 1.8);
      mesh.scale.setScalar(0.65 + Math.random() * 0.75);
      mesh.material.color.set(effectPalette[index % effectPalette.length]);
      mesh.material.emissive.set(effectPalette[index % effectPalette.length]);
      mesh.material.opacity = 1;
      mesh.userData.bornAt = now;
      mesh.userData.velocity.set(Math.cos(angle) * speed, Math.sin(angle) * speed + 0.55, 0);
      mesh.visible = true;
    });
  }

  function getAttackPoint(progress) {
    const start = effectPath.start;
    const end = effectPath.end;
    const arc = effectMoveIndex === 1
      ? Math.sin(progress * Math.PI) * 1.05
      : effectMoveIndex === 2
        ? Math.sin(progress * Math.PI * 2) * 0.32
        : 0;
    return new THREE.Vector3(
      THREE.MathUtils.lerp(start.x, end.x, progress),
      THREE.MathUtils.lerp(start.y, end.y, progress) + arc,
      1.9,
    );
  }

  function draw() {
    if (disposed) return;
    const now = performance.now();
    currentState = getState();
    const nextSceneKey = getSceneKey(currentState);
    const nextContentKey = getContentKey(currentState);
    const popupVisible = Boolean(currentState.overlay) || previousOverlay;
    if (!popupVisible && previousSceneKey && uiCanvas.width && uiCanvas.height) {
      if (nextSceneKey !== previousSceneKey) captureTransition(currentState, 'full', now);
      else if (nextContentKey !== previousContentKey) captureTransition(currentState, 'content', now);
    }
    previousSceneKey = nextSceneKey;
    previousContentKey = nextContentKey;
    previousOverlay = Boolean(currentState.overlay);
    uiContext.clearRect(0, 0, width, height);
    const feedbackKey = currentState.answered ? currentState.questionIndex + ':' + currentState.feedback.type + ':' + currentState.selectedDefinition : '';
    if (feedbackKey && feedbackKey !== previousFeedback) triggerEffect(currentState.feedback.type);
    previousFeedback = feedbackKey;

    const delta = Math.min((now - lastTime) / 1000, 0.04);
    const elapsed = now / 1000;
    lastTime = now;
    const titleShift = currentState.screen === 'title' ? (height < 500 ? -1.35 : width < 650 ? -0.4 : -0.25) : 0;
    const compactLandscape = height < 500 && width > height * 1.35;
    const actorVerticalShift = currentState.screen === 'title' ? titleShift : compactLandscape ? -3.72 : 0;
    const heroScale = compactLandscape && currentState.screen !== 'title' ? 0.38 : 0.82;
    const slimeScale = compactLandscape && currentState.screen !== 'title' ? 0.4 : 0.85;
    const worldWidth = width / height * 10;
    const wideTitle = currentState.screen === 'title' && width > height * 1.35;
    const portraitTitle = currentState.screen === 'title' && width < height * 0.78;
    const actorOffset = wideTitle
      ? Math.min(worldWidth * 0.33, worldWidth / 2 - 1.2)
      : portraitTitle
        ? Math.min(1.45, worldWidth * 0.32)
        : Math.min(2.4, Math.max(0.84, worldWidth * 0.175));
    const heroBaseY = -0.83 + actorVerticalShift + Math.sin(elapsed * 2.4) * 0.035;
    const slimeBaseY = -0.89 + actorVerticalShift + Math.sin(elapsed * 2.8 + 1.2) * 0.055;
    const heroBaseRotation = Math.sin(elapsed * 1.6) * 0.025;
    const slimeBaseRotation = Math.sin(elapsed * 1.9 + 1) * 0.04;
    hero.position.set(-actorOffset, heroBaseY, 1.1);
    slime.position.set(actorOffset, slimeBaseY, 0.9);
    heroShadow.position.x = -actorOffset;
    slimeShadow.position.x = actorOffset;
    heroShadow.position.y = -0.93 + actorVerticalShift;
    slimeShadow.position.y = -0.91 + actorVerticalShift;
    hero.rotation.set(0, 0, heroBaseRotation);
    slime.rotation.set(0, 0, slimeBaseRotation);
    hero.scale.setScalar(heroScale);
    slime.scale.setScalar(slimeScale);
    const effectAge = (now - effectStartedAt) / 1000;
    const attackDuration = 1.02;
    const flightDuration = 0.67;
    const attackActive = (effectType === 'correct' || effectType === 'wrong') && effectPath && effectAge < attackDuration;
    if (attackActive) {
      const direction = effectType === 'correct' ? 1 : -1;
      const attacker = effectType === 'correct' ? hero : slime;
      const target = effectType === 'correct' ? slime : hero;
      const attackerScale = attacker === hero ? heroScale : slimeScale;
      const targetScale = target === hero ? heroScale : slimeScale;
      const chargeProgress = Math.min(1, effectAge / 0.28);
      const chargeBeat = Math.sin(chargeProgress * Math.PI);
      const flightProgress = Math.min(1, effectAge / flightDuration);
      const easedFlight = 1 - (1 - flightProgress) ** 2;

      if (effectMoveIndex === 0) {
        attacker.position.x += direction * 1.18 * chargeBeat;
        attacker.rotation.z -= direction * 0.3 * chargeBeat;
      } else if (effectMoveIndex === 1) {
        attacker.position.y += 0.25 * chargeBeat;
        attacker.rotation.z -= direction * 0.16 * chargeBeat;
        attacker.scale.set(attackerScale * (1 + 0.08 * chargeBeat), attackerScale * (1 - 0.08 * chargeBeat), attackerScale);
      } else {
        attacker.position.x += direction * 0.58 * chargeBeat;
        attacker.position.y += 0.2 * chargeBeat;
        attacker.rotation.z += direction * 0.42 * chargeBeat;
      }

      if (flightProgress < 1) {
        const projectilePoint = getAttackPoint(easedFlight);
        attackProjectile.group.visible = true;
        attackProjectile.group.position.copy(projectilePoint);
        attackProjectile.group.scale.setScalar(effectMoveIndex === 1 ? 1.15 : 1);
        attackProjectile.core.rotation.set(elapsed * 3, elapsed * (effectMoveIndex === 2 ? 11 : 6), elapsed * 8);
        attackProjectile.ring.rotation.z = elapsed * (effectMoveIndex === 2 ? 14 : 7);
        attackProjectile.trail.forEach((mesh, index) => {
          const trailProgress = Math.max(0, easedFlight - (index + 1) * 0.075);
          const trailPoint = getAttackPoint(trailProgress);
          mesh.position.set(trailPoint.x - projectilePoint.x, trailPoint.y - projectilePoint.y, 0);
          mesh.visible = easedFlight > 0.015;
        });
      } else {
        attackProjectile.group.visible = false;
        attackProjectile.trail.forEach((mesh) => { mesh.visible = false; });
        if (!impactTriggered) {
          triggerImpact(now);
          impactTriggered = true;
        }
        const impactProgress = Math.min(1, (effectAge - flightDuration) / (attackDuration - flightDuration));
        const impactBeat = Math.sin(impactProgress * Math.PI);
        target.position.x += direction * 0.44 * impactBeat;
        target.rotation.z += direction * 0.22 * impactBeat;
        target.scale.set(targetScale * (1 + 0.18 * impactBeat), targetScale * (1 - 0.2 * impactBeat), targetScale);
      }
    } else {
      attackProjectile.group.visible = false;
      attackProjectile.trail.forEach((mesh) => { mesh.visible = false; });
    }
    if (effectType === 'wrong' && effectAge < 0.65) {
      camera.position.x = Math.sin(effectAge * 70) * 0.06 * (1 - effectAge / 0.65);
      hero.rotation.z += Math.sin(effectAge * 42) * 0.12 * (1 - effectAge / 0.65);
    } else {
      camera.position.x = 0;
    }
    camera.updateMatrixWorld();
    fireflyMeshes.forEach((firefly) => {
      firefly.position.y += Math.sin(elapsed * 1.1 + firefly.userData.phase) * 0.001;
      firefly.material.opacity = 0.45 + (Math.sin(elapsed * 1.7 + firefly.userData.phase) + 1) * 0.24;
    });
    burstMeshes.forEach((mesh) => {
      if (!mesh.visible) return;
      mesh.position.addScaledVector(mesh.userData.velocity, delta);
      mesh.userData.velocity.y -= delta * 1.6;
      const life = Math.max(0, 1 - (now - mesh.userData.bornAt) / 520);
      mesh.material.opacity = life;
      mesh.scale.setScalar(life * 0.9);
      if (life <= 0) mesh.visible = false;
    });

    layout.targets = [];
    drawHeader(uiContext, width, currentState, layout);
    if (currentState.screen === 'title') {
      drawTitleScreen(uiContext, width, height, currentState, layout, hoveredId, now);
    } else if (currentState.screen === 'practice') {
      drawProgress(uiContext, width, currentState);
      drawPractice(uiContext, width, height, currentState, layout, hoveredId, now);
    } else {
      drawNotebook(uiContext, width, height, currentState, layout, hoveredId);
    }
    if (currentState.overlay === 'settings') drawSettings(uiContext, width, height, currentState, layout, hoveredId);
    if (currentState.overlay === 'clearConfirm') drawClearConfirm(uiContext, width, height, currentState, layout, hoveredId);
    if (currentState.storageWarning && currentState.overlay !== 'settings') drawText(uiContext, '進度無法儲存', width - 20, height - 14, { size: 8, color: '#ffb6a2', weight: 700, align: 'right', shadow: true });
    targets = layout.targets;
    uiTexture.needsUpdate = true;
    if (transitionActive) {
      const linearProgress = Math.min(1, (now - transitionStartedAt) / 480);
      const fadeOut = 1 - (1 - Math.min(1, linearProgress * 2)) ** 3;
      const fadeIn = linearProgress <= 0.5 ? 0 : 1 - (1 - (linearProgress - 0.5) * 2) ** 3;
      if (linearProgress >= 1) transitionActive = false;
      transitionLayer.visible = transitionActive && fadeOut < 1;
      transitionLayer.material.opacity = transitionLayer.visible ? 1 - fadeOut : 0;
      transitionLayer.position.y = -0.12 * fadeOut;
      overlay.material.opacity = transitionScope === 'full' && transitionActive ? fadeIn : 1;
      overlay.position.y = transitionScope === 'full' && transitionActive ? 0.12 * (1 - fadeIn) : 0;
    } else {
      transitionLayer.visible = false;
      transitionLayer.material.opacity = 0;
      transitionLayer.position.y = 0;
      overlay.material.opacity = 1;
      overlay.position.y = 0;
    }
    if (currentState.screen === 'mistakes') {
      blurredBackground.visible = true;
      renderer.setRenderTarget(blurTarget);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(uiScene, camera);
    } else {
      blurredBackground.visible = false;
      renderer.clear();
      renderer.render(scene, camera);
      renderer.clearDepth();
      renderer.render(uiScene, camera);
    }
    animationId = requestAnimationFrame(draw);
  }

  const layout = { targets: [] };
  function getPoint(event) {
    const bounds = renderer.domElement.getBoundingClientRect();
    return { x: (event.clientX - bounds.left) / bounds.width * width, y: (event.clientY - bounds.top) / bounds.height * height };
  }
  function pick(point) {
    for (let index = targets.length - 1; index >= 0; index -= 1) {
      const target = targets[index];
      if (point.x >= target.x && point.x <= target.x + target.width && point.y >= target.y && point.y <= target.y + target.height) return target;
    }
    return null;
  }
  function onPointerMove(event) {
    pointer = getPoint(event);
    const hit = pick(pointer);
    const nextId = hit ? hit.id : '';
    if (nextId !== hoveredId) {
      hoveredId = nextId;
      renderer.domElement.style.cursor = hit ? 'pointer' : 'default';
    }
  }
  function onPointerDown() {
    renderer.domElement.focus({ preventScroll: true });
  }
  function onPointerUp(event) {
    const hit = pick(getPoint(event));
    if (hit) dispatch(hit.action);
  }
  function onKeyDown(event) {
    if (event.key === 'Escape') {
      dispatch({ type: 'escape' });
      event.preventDefault();
      return;
    }
    if (currentState.overlay) return;
    if ((event.key === 'Enter' || event.key === ' ') && currentState.screen === 'title') {
      dispatch({ type: 'enter' });
      event.preventDefault();
    } else if (/^[1-4]$/.test(event.key) && currentState.screen === 'practice' && !currentState.answered && currentState.currentEntry) {
      dispatch({ type: 'choose', index: Number(event.key) - 1 });
      event.preventDefault();
    } else if ((event.key === 'Enter' || event.key === ' ') && currentState.answered) {
      dispatch({ type: 'next' });
      event.preventDefault();
    } else if (currentState.screen === 'mistakes' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      dispatch({ type: 'book-move', delta: event.key === 'ArrowRight' ? 1 : -1 });
      event.preventDefault();
    }
  }

  const observer = new ResizeObserver(scheduleResize);
  observer.observe(container);
  window.addEventListener('resize', scheduleResize);
  window.visualViewport?.addEventListener('resize', scheduleResize);
  resize();
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('keydown', onKeyDown);
  draw();

  return function dispose() {
    disposed = true;
    cancelAnimationFrame(animationId);
    cancelAnimationFrame(resizeFrame);
    observer.disconnect();
    window.removeEventListener('resize', scheduleResize);
    window.visualViewport?.removeEventListener('resize', scheduleResize);
    renderer.domElement.removeEventListener('pointermove', onPointerMove);
    renderer.domElement.removeEventListener('pointerdown', onPointerDown);
    renderer.domElement.removeEventListener('pointerup', onPointerUp);
    renderer.domElement.removeEventListener('keydown', onKeyDown);
    renderer.dispose();
    uiTexture.dispose();
    transitionTexture.dispose();
    blurMaterial.dispose();
    skyTexture.dispose();
    const disposeObject = (object) => {
      if (object.geometry && object.geometry !== overlay.geometry && object.geometry !== sky.geometry) object.geometry.dispose();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    };
    scene.traverse(disposeObject);
    uiScene.traverse(disposeObject);
    blurTarget.dispose();
  };
}

export { createGameCanvas };
