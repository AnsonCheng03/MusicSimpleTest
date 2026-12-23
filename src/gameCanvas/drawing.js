export const COLORS = {
  ink: '#f8f2df',
  muted: '#c4c6b7',
  gold: '#f3d37e',
  mint: '#b5dbbd',
  red: '#ff9b83',
  dark: 'rgba(17, 26, 43, .76)',
  pale: '#fff3d3',
};

export function roundedPath(context, x, y, width, height, radius) {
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

export function roundedRect(context, x, y, width, height, radius, fill, stroke, lineWidth = 1) {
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

export function drawText(context, value, x, y, options = {}) {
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

export function drawWrappedText(context, value, x, y, width, lineHeight, options = {}) {
  const { size = 14, weight = 600, family = 'system-ui, -apple-system, sans-serif' } = options;
  context.font = weight + ' ' + size + 'px ' + family;
  const lines = wrapTextLines(context, value, width);
  lines.forEach((entry, index) => drawText(context, entry, x, y + index * lineHeight, options));
  return lines.length;
}

export function drawStar(context, x, y, radius, color, alpha = 1) {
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

export function addTarget(layout, x, y, width, height, action, id) {
  layout.targets.push({ x, y, width, height, action, id });
}

export function drawIcon(context, x, y, glyph, label, active = false) {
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

export function getAnswerTextLayout(context, definition, width, fontSize, minimumHeight, verticalPadding) {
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

export function drawAnswer(context, option, index, x, y, width, height, selected, answered, hovered, layout, textLayout) {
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

export function drawFloatingButton(context, x, y, width, height, label, kind, layout, action, id, hover = false) {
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
