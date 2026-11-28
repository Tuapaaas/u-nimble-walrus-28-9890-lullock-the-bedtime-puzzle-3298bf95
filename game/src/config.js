// Lullock — one place for the numbers that shape the night: the rings, the
// dusk palette, the breathing pace and the fixed seed behind the stars.

export const CONFIG = {
  // Three rings around the moon, each with its own turning speed and glow.
  rings: [
    { radius: 96,  fireflies: 5, speed: 1.0,  name: 'the inner ring' },
    { radius: 158, fireflies: 7, speed: 0.8,  name: 'the middle ring' },
    { radius: 220, fireflies: 9, speed: 0.65, name: 'the outer ring' },
  ],
  // How close a star must be to the moonbeam (radians) to settle, and how
  // close before the ring starts drifting gently toward the beam on its own.
  settleTolerance: 0.11,
  magnetTolerance: 0.3,
  // A drag turns the ring at this fraction of the pointer's own turning.
  dragGain: 1.0,
  // Arrow keys nudge the chosen ring this far per press (radians).
  keyStep: 0.045,
  // Dusk deepens with settled rings; a slow ambient drift adds the rest.
  ambientDuskPerSecond: 0.0016,
  ambientDuskCap: 0.18,
  // The breathing cue: three slow breaths, then good night.
  breathInSeconds: 4,
  breathHoldSeconds: 1.5,
  breathOutSeconds: 6,
  breathCycles: 3,
  // The moonbeam the stars must rest in sits at the top of the circle.
  beamAngle: -Math.PI / 2,
  // Fixed seed so every fresh night starts from the same sky.
  seed: 20261129,
};

// A small deterministic random source, so staged screenshots render the
// same stars every time. mulberry32, written here for the game.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The sky's colours at a given dusk level, 0 for early evening and 1 for
// the deep night the breathing cue arrives in. Each stop is lerped by hand.
const SKY_STOPS = [
  { dusk: 0.0, top: [58, 66, 104], mid: [96, 84, 116], low: [150, 118, 128] },
  { dusk: 0.5, top: [36, 42, 74], mid: [62, 56, 92], low: [104, 82, 104] },
  { dusk: 1.0, top: [12, 16, 38], mid: [22, 28, 56], low: [44, 44, 78] },
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpColor(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
}

export function skyColors(dusk) {
  const clamped = Math.max(0, Math.min(1, dusk));
  let lower = SKY_STOPS[0];
  let upper = SKY_STOPS[SKY_STOPS.length - 1];
  for (let i = 0; i < SKY_STOPS.length - 1; i++) {
    if (clamped >= SKY_STOPS[i].dusk && clamped <= SKY_STOPS[i + 1].dusk) {
      lower = SKY_STOPS[i];
      upper = SKY_STOPS[i + 1];
      break;
    }
  }
  const span = upper.dusk - lower.dusk || 1;
  const t = (clamped - lower.dusk) / span;
  return {
    top: lerpColor(lower.top, upper.top, t),
    mid: lerpColor(lower.mid, upper.mid, t),
    low: lerpColor(lower.low, upper.low, t),
  };
}

export function rgb(color, alpha = 1) {
  const [r, g, b] = color.map((v) => Math.round(v));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
