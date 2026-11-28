// Lullock — the hands: dragging a ring with the mouse, turning the chosen
// ring with the arrow keys, and picking a ring with 1, 2 or 3. Slow by
// design: nothing here moves fast.

import { CONFIG } from './config.js';
import { rotateRing } from './rotate.js';

const TWO_PI = Math.PI * 2;

// Which ring a point on the canvas belongs to: the ring whose track runs
// nearest the point, when it is close enough to grab. Returns -1 for empty sky.
function ringAtPoint(state, x, y, center) {
  const dx = x - center.x;
  const dy = y - center.y;
  const distance = Math.hypot(dx, dy);
  let best = -1;
  let bestGap = 26;
  for (const ring of state.rings) {
    const gap = Math.abs(distance - ring.radius);
    if (gap < bestGap) {
      bestGap = gap;
      best = ring.index;
    }
  }
  return best;
}

function pointerAngle(x, y, center) {
  return Math.atan2(y - center.y, x - center.x);
}

// Wire the canvas and the keyboard to the session state. `onFirstGesture`
// runs once, the first time the player touches the game, so the hum can
// start from a real gesture. `onSettled` runs each time a ring comes home.
export function attachInput(canvas, state, hooks) {
  const center = () => ({
    x: canvas.width / 2,
    y: canvas.height / 2 + 10,
  });

  let dragging = false;
  let lastAngle = 0;
  let gestureDone = false;

  function firstGesture() {
    if (gestureDone) return;
    gestureDone = true;
    hooks.onFirstGesture();
  }

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (state.phase !== 'playing') return;
    firstGesture();
    const point = canvasPoint(event);
    const hit = ringAtPoint(state, point.x, point.y, center());
    if (hit === -1) return;
    state.selectedRing = hit;
    dragging = true;
    lastAngle = pointerAngle(point.x, point.y, center());
    canvas.classList.add('dragging');
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging || state.phase !== 'playing') return;
    const point = canvasPoint(event);
    const angle = pointerAngle(point.x, point.y, center());
    let delta = angle - lastAngle;
    if (delta > Math.PI) delta -= TWO_PI;
    if (delta < -Math.PI) delta += TWO_PI;
    lastAngle = angle;
    const ring = state.rings[state.selectedRing];
    if (ring) rotateRing(ring, delta * CONFIG.dragGain);
  });

  function endDrag(event) {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove('dragging');
    if (event.pointerId !== undefined && canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // The wheel turns the chosen ring a little, for players who prefer it.
  canvas.addEventListener('wheel', (event) => {
    if (state.phase !== 'playing') return;
    event.preventDefault();
    firstGesture();
    const ring = state.rings[state.selectedRing];
    if (ring) rotateRing(ring, -event.deltaY * 0.0012);
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'r' || event.key === 'R') {
      hooks.onRestart();
      return;
    }
    if (state.phase !== 'playing') return;
    if (event.key >= '1' && event.key <= '3') {
      const index = Number(event.key) - 1;
      if (state.rings[index]) {
        state.selectedRing = index;
        firstGesture();
      }
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      firstGesture();
      const ring = state.rings[state.selectedRing];
      if (!ring) return;
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      rotateRing(ring, direction * CONFIG.keyStep);
    }
  });
}
