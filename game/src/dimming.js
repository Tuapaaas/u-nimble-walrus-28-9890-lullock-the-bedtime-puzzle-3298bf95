// Lullock — the dimming: how the evening deepens as the rings settle, and
// how the sound follows the light down. Nothing ever jumps; the night
// arrives one slow breath at a time.

import { CONFIG } from './config.js';
import { settledCount } from './rotate.js';

// The dusk level, 0 for early evening and 1 for deep night, from how much
// of the puzzle is settled and how long the player has been turning rings.
// Settled rings carry most of it; the slow ambient drift carries the rest,
// so the scene keeps deepening even while a ring is still being turned.
export function duskLevel(state) {
  const rings = state.rings;
  const settledShare = rings.length === 0 ? 0 : settledCount(rings) / rings.length;
  const ambient = Math.min(
    CONFIG.ambientDuskCap,
    state.elapsedSeconds * CONFIG.ambientDuskPerSecond,
  );
  const breathing = state.phase === 'breathing' || state.phase === 'goodnight' ? 1 : 0;
  const raw = settledShare * 0.82 + ambient + breathing * 1;
  return Math.max(0, Math.min(1, raw));
}

// How far the moon's eyes have closed, 0 wide awake to 1 fast asleep: the
// eyes follow the dusk, and close fully once the breathing cue begins.
export function eyeCloseness(state) {
  if (state.phase === 'breathing' || state.phase === 'goodnight') return 1;
  return Math.max(0, Math.min(1, duskLevel(state) * 0.9));
}

// The stars brighten as the sky darkens: their alpha follows the dusk.
export function starBrightness(state) {
  return 0.25 + duskLevel(state) * 0.75;
}

// A line of plain words for where the night is, for the hint under the moon.
export function duskWords(state) {
  const settled = settledCount(state.rings);
  if (state.phase === 'breathing') return 'the moon is asleep — breathe with it';
  if (state.phase === 'goodnight') return 'good night';
  if (settled === 0) return 'Turn each ring until its star rests in the moonbeam.';
  if (settled === 1) return 'One ring has settled — the evening deepens. Two stars left.';
  if (settled === 2) return 'Two rings settled — the night is nearly here. One star left.';
  return 'All three rings settled — the night is here.';
}
