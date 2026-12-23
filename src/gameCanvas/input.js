export function bindCanvasInput({ canvas, getState, getTargets, getViewport, dispatch, onHoverChange }) {
  let hoveredId = '';

  function getPoint(event) {
    const bounds = canvas.getBoundingClientRect();
    const viewport = getViewport();
    return {
      x: (event.clientX - bounds.left) / bounds.width * viewport.width,
      y: (event.clientY - bounds.top) / bounds.height * viewport.height,
    };
  }

  function pick(point) {
    const targets = getTargets();
    for (let index = targets.length - 1; index >= 0; index -= 1) {
      const target = targets[index];
      if (point.x >= target.x && point.x <= target.x + target.width && point.y >= target.y && point.y <= target.y + target.height) return target;
    }
    return null;
  }

  function onPointerMove(event) {
    const hit = pick(getPoint(event));
    const nextId = hit ? hit.id : '';
    if (nextId !== hoveredId) {
      hoveredId = nextId;
      onHoverChange(nextId);
      canvas.style.cursor = hit ? 'pointer' : 'default';
    }
  }

  function onPointerDown() {
    canvas.focus({ preventScroll: true });
  }

  function onPointerUp(event) {
    const hit = pick(getPoint(event));
    if (hit) dispatch(hit.action);
  }

  function onKeyDown(event) {
    const state = getState();
    if (event.key === 'Escape') {
      dispatch({ type: 'escape' });
      event.preventDefault();
      return;
    }
    if (state.overlay) return;
    if ((event.key === 'Enter' || event.key === ' ') && state.screen === 'title') {
      dispatch({ type: 'enter' });
      event.preventDefault();
    } else if (/^[1-4]$/.test(event.key) && state.screen === 'practice' && !state.answered && state.currentEntry) {
      dispatch({ type: 'choose', index: Number(event.key) - 1 });
      event.preventDefault();
    } else if ((event.key === 'Enter' || event.key === ' ') && state.answered) {
      dispatch({ type: 'next' });
      event.preventDefault();
    } else if (state.screen === 'mistakes' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      dispatch({ type: 'book-move', delta: event.key === 'ArrowRight' ? 1 : -1 });
      event.preventDefault();
    }
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('keydown', onKeyDown);

  return function unbindCanvasInput() {
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('keydown', onKeyDown);
  };
}
