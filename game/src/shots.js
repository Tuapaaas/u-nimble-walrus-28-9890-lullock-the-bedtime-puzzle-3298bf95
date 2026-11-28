// Lullock — staged shots: ?shot=start, ?shot=dimmed and ?shot=breathing
// render fixed moments of one session, so a screenshot shows the night's
// arc without waiting for a player. Deterministic, no audio, no animation.

import { CONFIG } from './config.js';
import { createRings, keyStarAngle, angleDistance } from './rotate.js';

const TWO_PI = Math.PI * 2;

// Read the shot name from the page's own query string, if one was given.
export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === 'start' || shot === 'dimmed' || shot === 'breathing') return shot;
  return null;
}

// Put the state into the staged moment, and return true when a shot was
// staged. A shot never starts the hum and never advances the clock.
export function applyShot(state, shot) {
  if (shot === 'start') {
    state.phase = 'playing';
    state.elapsedSeconds = 2;
    state.rings = createRings();
    state.selectedRing = 1;
    return true;
  }
  if (shot === 'dimmed') {
    state.phase = 'playing';
    // Most of the evening has passed: two rings settled, one still turning.
    state.elapsedSeconds = 120;
    state.rings = createRings();
    state.selectedRing = 2;
    settleRingAtBeam(state.rings[0]);
    settleRingAtBeam(state.rings[1]);
    return true;
  }
  if (shot === 'breathing') {
    state.phase = 'breathing';
    state.elapsedSeconds = 200;
    state.breathElapsed = CONFIG.breathInSeconds * 0.55;
    state.rings = createRings();
    for (const ring of state.rings) settleRingAtBeam(ring);
    return true;
  }
  return false;
}

// Turn a ring so its key star sits exactly in the moonbeam, and mark it
// settled with a soft glow, as if the player had just brought it home.
function settleRingAtBeam(ring) {
  const distance = angleDistance(keyStarAngle(ring), CONFIG.beamAngle);
  ring.angle = (ring.angle + distance) % TWO_PI;
  ring.settled = true;
  ring.settleGlow = 0.8;
}
