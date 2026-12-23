import * as THREE from 'three';
import { drawHeader, drawProgress, drawPractice, drawTitleScreen, drawNotebook } from './screens/adventure.js';
import { drawSimplePractice, drawSimpleTitle, drawSimpleNotebook } from './screens/simple.js';
import { drawSettings, drawClearConfirm } from './screens/overlays.js';
import { makeHill, makeTree } from './scene.js';
import { createAdventureWorld } from './world.js';
import { createUiScene } from './uiScene.js';
import { bindCanvasInput } from './input.js';
import { drawText } from './drawing.js';

export function createGameCanvas(container, getState, dispatch) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(container.clientWidth, container.clientHeight, false);
  renderer.autoClear = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('role', 'application');
  renderer.domElement.setAttribute('aria-label', 'Note by Note 音樂術語遊戲，可選擇冒險模式或簡單答題。點選四個答案，或按鍵盤 1 到 4 作答。');
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.touchAction = 'none';
  container.replaceChildren(renderer.domElement);

  const { scene, camera, skyTexture, sky, landscape, fireflyMeshes, hero, slime, heroShadow, slimeShadow, burstMeshes, attackProjectile } = createAdventureWorld();
  const uiLayers = createUiScene();
  const { uiScene, uiCanvas, uiContext, blurTarget, blurMaterial, blurredBackground, transitionCanvas, transitionLayer, overlay, resizeTextures } = uiLayers;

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
  let previousPresentation = 'adventure';
  let previousOverlay = false;
  let transitionStartedAt = 0;
  let transitionScope = 'full';
  let transitionActive = false;
  let animationId = 0;
  let resizeFrame = 0;

  function getSceneKey(state) {
    return [state.screen, state.complete ? 'complete' : 'active', state.mode, state.presentationMode].join(':');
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
    uiLayers.transitionTexture.needsUpdate = true;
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
    renderer.setRenderTarget(null);
    renderer.setViewport(0, 0, width, height);
    renderer.setScissorTest(false);
    renderer.clear(true, true, true);
    resizeTextures(width, height, dpr);
    transitionActive = false;
    transitionScope = 'full';
    transitionLayer.visible = false;
    transitionLayer.material.opacity = 0;
    transitionLayer.position.y = 0;
    overlay.material.opacity = 1;
    overlay.position.y = 0;
    previousSceneKey = getSceneKey(getState());
    previousContentKey = getContentKey(getState());
    previousPresentation = getState().presentationMode || 'adventure';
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
    const simpleMode = currentState.presentationMode === 'simple';
    const popupVisible = Boolean(currentState.overlay) || previousOverlay;
    const allowTransitions = currentState.presentationMode !== 'simple' && previousPresentation !== 'simple';
    const switchedFromSimple = previousPresentation === 'simple' && currentState.presentationMode !== 'simple';
    if (!allowTransitions) {
      transitionActive = false;
      transitionLayer.visible = false;
      transitionLayer.material.opacity = 0;
    } else if (!popupVisible && previousSceneKey && uiCanvas.width && uiCanvas.height) {
      if (nextSceneKey !== previousSceneKey) captureTransition(currentState, 'full', now);
      else if (nextContentKey !== previousContentKey) captureTransition(currentState, 'content', now);
    }
    previousSceneKey = nextSceneKey;
    previousContentKey = nextContentKey;
    previousPresentation = currentState.presentationMode || 'adventure';
    previousOverlay = Boolean(currentState.overlay);
    uiContext.clearRect(0, 0, width, height);
    const feedbackKey = currentState.answered ? currentState.questionIndex + ':' + currentState.feedback.type + ':' + currentState.selectedDefinition : '';
    if (!simpleMode && !switchedFromSimple && feedbackKey && feedbackKey !== previousFeedback) triggerEffect(currentState.feedback.type);
    previousFeedback = simpleMode ? '' : feedbackKey;

    if (!simpleMode) {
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
    } else {
      camera.position.x = 0;
      camera.updateMatrixWorld();
    }

    layout.targets = [];
    if (simpleMode) {
      if (currentState.screen === 'title') {
        drawSimpleTitle(uiContext, width, height, currentState, layout, hoveredId);
      } else if (currentState.screen === 'practice') {
        drawSimplePractice(uiContext, width, height, currentState, layout, hoveredId);
      } else {
        drawSimpleNotebook(uiContext, width, height, currentState, layout, hoveredId);
      }
      if (currentState.overlay === 'settings') drawSettings(uiContext, width, height, currentState, layout, hoveredId);
      if (currentState.overlay === 'clearConfirm') drawClearConfirm(uiContext, width, height, currentState, layout, hoveredId);
      if (currentState.storageWarning && currentState.overlay !== 'settings') drawText(uiContext, '進度無法儲存', width - 18, height - 14, { size: 8, color: '#b3443d', weight: 650, align: 'right' });
    } else {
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
    }
    targets = layout.targets;
    uiLayers.uiTexture.needsUpdate = true;
    if (simpleMode) {
      transitionLayer.visible = false;
      transitionLayer.material.opacity = 0;
      overlay.material.opacity = 1;
      overlay.position.y = 0;
    } else if (transitionActive) {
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
    if (simpleMode) {
      blurredBackground.visible = false;
      renderer.setRenderTarget(null);
      renderer.setViewport(0, 0, width, height);
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.render(uiScene, camera);
    } else if (currentState.screen === 'mistakes') {
      blurredBackground.visible = true;
      renderer.setRenderTarget(blurTarget);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.setViewport(0, 0, width, height);
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.render(uiScene, camera);
    } else {
      blurredBackground.visible = false;
      renderer.setRenderTarget(null);
      renderer.setViewport(0, 0, width, height);
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.clearDepth();
      renderer.render(uiScene, camera);
    }
    animationId = requestAnimationFrame(draw);
  }

  const layout = { targets: [] };
  const unbindInput = bindCanvasInput({
    canvas: renderer.domElement,
    getState: () => currentState,
    getTargets: () => targets,
    getViewport: () => ({ width, height }),
    dispatch,
    onHoverChange: (id) => { hoveredId = id; },
  });

  const observer = new ResizeObserver(scheduleResize);
  observer.observe(container);
  window.addEventListener('resize', scheduleResize);
  window.visualViewport?.addEventListener('resize', scheduleResize);
  resize();
  draw();

  return function dispose() {
    disposed = true;
    cancelAnimationFrame(animationId);
    cancelAnimationFrame(resizeFrame);
    observer.disconnect();
    window.removeEventListener('resize', scheduleResize);
    window.visualViewport?.removeEventListener('resize', scheduleResize);
    unbindInput();
    renderer.dispose();
    uiLayers.uiTexture.dispose();
    uiLayers.transitionTexture.dispose();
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
