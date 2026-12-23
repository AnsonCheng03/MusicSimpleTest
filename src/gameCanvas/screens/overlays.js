import { drawSimpleButton } from './simple.js';

import { COLORS, addTarget, drawFloatingButton, drawStar, drawText, roundedRect } from '../drawing.js';

export function drawSimpleSettings(context, width, height, state, layout, hovered) {
  context.fillStyle = 'rgba(34, 39, 45, .35)';
  context.fillRect(0, 0, width, height);
  const panelWidth = Math.min(width - 30, 400);
  const panelHeight = Math.min(height - 32, state.showInstallButton ? 388 : 305);
  const x = (width - panelWidth) / 2;
  const y = Math.max(16, (height - panelHeight) / 2);
  roundedRect(context, x, y, panelWidth, panelHeight, 14, '#ffffff', '#d2d7dd', 1.2);
  drawText(context, '設定', width / 2, y + 34, { size: 22, color: '#28313c', weight: 750, align: 'center' });
  drawText(context, '顯示模式', width / 2, y + 77, { size: 10, color: '#68727e', weight: 650, align: 'center' });
  const modeGap = 8;
  const modeWidth = (panelWidth - 48 - modeGap) / 2;
  [
    { value: 'adventure', label: '冒險畫面' },
    { value: 'simple', label: '簡單答題' },
  ].forEach((option, index) => {
    const optionX = x + 24 + index * (modeWidth + modeGap);
    drawSimpleButton(context, optionX, y + 91, modeWidth, 34, option.label, state.presentationMode === option.value, layout,
      { type: 'presentation-mode', value: option.value }, 'presentation-' + option.value, hovered === 'presentation-' + option.value);
  });

  drawText(context, '每次練習題數', width / 2, y + 151, { size: 10, color: '#68727e', weight: 650, align: 'center' });
  const gap = 7;
  const lengthOptions = [
    { value: 10, label: '10 題' }, { value: 20, label: '20 題' }, { value: 'all', label: '全副牌' },
  ];
  const lengthY = y + 165;
  const lengthWidth = (panelWidth - 48 - gap * 2) / 3;
  lengthOptions.forEach((option, index) => {
    const optionX = x + 24 + index * (lengthWidth + gap);
    drawSimpleButton(context, optionX, lengthY, lengthWidth, 34, option.label, state.length === option.value, layout,
      { type: 'length', value: option.value }, 'length-' + option.value, hovered === 'length-' + option.value);
  });
  drawSimpleButton(context, x + 24, y + 222, panelWidth - 48, 38, '返回', true, layout, { type: 'close-menu' }, 'close-menu', hovered === 'close-menu');
  if (state.showInstallButton && panelHeight >= 340) {
    drawText(context, '將小豆加入裝置主畫面', width / 2, y + 285, { size: 10, color: '#68727e', weight: 600, align: 'center' });
    addTarget(layout, x + 24, y + 270, panelWidth - 48, 32, { type: 'install' }, 'install');
  }
  if (!state.storageAvailable) drawText(context, '目前無法儲存設定', width / 2, y + panelHeight - 18, { size: 9, color: '#b3443d', weight: 650, align: 'center' });
}

export function drawSettings(context, width, height, state, layout, hovered) {
  if (state.presentationMode === 'simple') {
    drawSimpleSettings(context, width, height, state, layout, hovered);
    return;
  }
  context.fillStyle = 'rgba(8, 13, 24, .88)';
  context.fillRect(0, 0, width, height);
  const panelWidth = Math.min(width - 34, 400);
  const panelHeight = Math.min(height - 40, state.showInstallButton ? 388 : 305);
  const x = (width - panelWidth) / 2;
  const y = Math.max(20, (height - panelHeight) / 2);
  const gradient = context.createLinearGradient(x, y, x + panelWidth, y + panelHeight);
  gradient.addColorStop(0, 'rgba(34, 48, 61, .97)');
  gradient.addColorStop(1, 'rgba(23, 31, 48, .97)');
  roundedRect(context, x, y, panelWidth, panelHeight, 22, gradient, 'rgba(240, 218, 155, .57)', 1.2);
  roundedRect(context, x + 8, y + 8, panelWidth - 16, panelHeight - 16, 17, null, 'rgba(248, 242, 223, .12)', 1);
  drawText(context, '遊戲設定', width / 2, y + 38, { size: 23, color: COLORS.pale, weight: 800, align: 'center', family: 'Georgia, "Times New Roman", serif' });
  drawText(context, '設定顯示模式和每次練習題數。', width / 2, y + 64, { size: 10, color: 'rgba(231, 234, 213, .82)', weight: 600, align: 'center' });

  drawText(context, '顯示模式', width / 2, y + 88, { size: 9, color: COLORS.gold, weight: 800, align: 'center' });
  const modeGap = 8;
  const modeWidth = (panelWidth - 48 - modeGap) / 2;
  [
    { value: 'adventure', label: '冒險畫面' },
    { value: 'simple', label: '簡單答題' },
  ].forEach((option, index) => {
    const cellX = x + 24 + index * (modeWidth + modeGap);
    const active = state.presentationMode === option.value;
    roundedRect(context, cellX, y + 102, modeWidth, 34, 17, active ? 'rgba(235, 203, 119, .96)' : 'rgba(248, 242, 223, .075)', active ? 'rgba(255, 238, 179, .9)' : 'rgba(248, 242, 223, .27)');
    drawText(context, option.label, cellX + modeWidth / 2, y + 119, { size: 10, color: active ? '#36342d' : COLORS.pale, weight: 700, align: 'center' });
    addTarget(layout, cellX, y + 102, modeWidth, 34, { type: 'presentation-mode', value: option.value }, 'presentation-' + option.value);
  });

  const gap = 7;
  const lengthOptions = [
    { value: 10, label: '10 題' }, { value: 20, label: '20 題' }, { value: 'all', label: '全副牌' },
  ];
  const lengthY = y + 169;
  drawText(context, '每次練習題數', width / 2, lengthY - 15, { size: 9, color: COLORS.gold, weight: 800, align: 'center' });
  const lengthW = (panelWidth - 48 - gap * 2) / 3;
  lengthOptions.forEach((option, index) => {
    const cellX = x + 24 + index * (lengthW + gap);
    const active = state.length === option.value;
    roundedRect(context, cellX, lengthY, lengthW, 35, 18, active ? 'rgba(235, 203, 119, .96)' : 'rgba(248, 242, 223, .075)', active ? 'rgba(255, 238, 179, .9)' : 'rgba(248, 242, 223, .27)');
    drawText(context, option.label, cellX + lengthW / 2, lengthY + 18, { size: 10, color: active ? '#36342d' : COLORS.pale, weight: 700, align: 'center' });
    addTarget(layout, cellX, lengthY, lengthW, 35, { type: 'length', value: option.value }, 'length-' + option.value);
  });

  const actionsY = lengthY + 59;
  drawFloatingButton(context, x + 24, actionsY, panelWidth - 48, 40, '返回', 'primary', layout, { type: 'close-menu' }, 'close-menu', hovered === 'close-menu');
  if (state.showInstallButton) {
    drawText(context, '將小豆加入裝置主畫面', width / 2, actionsY + 59, { size: 10, color: 'rgba(242, 222, 169, .92)', weight: 700, align: 'center' });
    addTarget(layout, x + 24, actionsY + 44, panelWidth - 48, 32, { type: 'install' }, 'install');
  }
  if (!state.storageAvailable) drawText(context, '目前無法儲存進度', width / 2, y + panelHeight - 21, { size: 9, color: '#ffb6a2', weight: 700, align: 'center' });
}

export function drawClearConfirm(context, width, height, state, layout, hovered) {
  if (state.presentationMode === 'simple') {
    context.fillStyle = 'rgba(34, 39, 45, .35)';
    context.fillRect(0, 0, width, height);
    const simplePanelWidth = Math.min(width - 38, 350);
    const simplePanelHeight = 188;
    const simpleX = (width - simplePanelWidth) / 2;
    const simpleY = (height - simplePanelHeight) / 2;
    roundedRect(context, simpleX, simpleY, simplePanelWidth, simplePanelHeight, 12, '#ffffff', '#d2d7dd', 1.2);
    drawText(context, '要清空所有錯題嗎？', width / 2, simpleY + 53, { size: 18, color: '#28313c', weight: 750, align: 'center' });
    drawText(context, state.mistakeCount + ' 個錯題紀錄會全部移除。', width / 2, simpleY + 84, { size: 10, color: '#68727e', weight: 550, align: 'center' });
    const simpleButtonWidth = (simplePanelWidth - 54) / 2;
    drawSimpleButton(context, simpleX + 18, simpleY + 121, simpleButtonWidth, 38, '保留圖鑑', false, layout, { type: 'clear-cancel' }, 'clear-cancel', hovered === 'clear-cancel');
    drawSimpleButton(context, simpleX + 36 + simpleButtonWidth, simpleY + 121, simpleButtonWidth, 38, '確認清空', true, layout, { type: 'clear-confirm' }, 'clear-confirm', hovered === 'clear-confirm');
    return;
  }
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
