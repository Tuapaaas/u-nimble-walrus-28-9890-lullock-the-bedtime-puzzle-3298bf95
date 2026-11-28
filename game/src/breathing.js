// Lullock — the closing breathing cue: three slow breaths, in and out,
// after the last ring settles. No counting down, no hurry; the circle
// grows as the breath comes in and shrinks as it leaves.

import { CONFIG } from './config.js';

const CYCLE_SECONDS =
  CONFIG.breathInSeconds + CONFIG.breathHoldSeconds + CONFIG.breathOutSeconds;

// One breath cycle's worth of seconds in total, for the whole cue.
export function breathTotalSeconds() {
  return CYCLE_SECONDS * CONFIG.breathCycles;
}

// Smooth in-out easing, so the circle never starts or stops abruptly.
function easeInOut(t) {
  return t * t * (3 - 2 * t);
}

// The state of the breath at `elapsed` seconds into the cue:
// which part of the breath, which breath of the three, how full the lungs
// are (0 empty, 1 full), and whether the cue has run its course.
export function breathAt(elapsed) {
  const total = breathTotalSeconds();
  if (elapsed >= total) {
    return { phase: 'done', cycle: CONFIG.breathCycles, fullness: 0, label: 'good night' };
  }
  const cycle = Math.floor(elapsed / CYCLE_SECONDS) + 1;
  const within = elapsed % CYCLE_SECONDS;
  const { breathInSeconds, breathHoldSeconds, breathOutSeconds } = CONFIG;

  if (within < breathInSeconds) {
    return {
      phase: 'in',
      cycle,
      fullness: easeInOut(within / breathInSeconds),
      label: 'breathe in…',
    };
  }
  if (within < breathInSeconds + breathHoldSeconds) {
    return {
      phase: 'hold',
      cycle,
      fullness: 1,
      label: 'hold…',
    };
  }
  const outT = (within - breathInSeconds - breathHoldSeconds) / breathOutSeconds;
  return {
    phase: 'out',
    cycle,
    fullness: 1 - easeInOut(outT),
    label: 'breathe out…',
  };
}

// "breath one of three", in plain words, for the line under the cue.
export function breathCountWords(cycle) {
  const words = ['one', 'two', 'three', 'four', 'five'];
  const word = words[cycle - 1] || String(cycle);
  return `breath ${word} of ${CONFIG.breathCycles}`;
}
