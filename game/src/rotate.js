// Lullock — the rings themselves: how they turn, how they settle into the
// moonbeam, and how the night knows when a ring has come home.

import { CONFIG, seededRandom } from './config.js';

const TWO_PI = Math.PI * 2;

// The shortest signed distance between two angles, in (-PI, PI].
export function angleDistance(from, to) {
  let d = (to - from) % TWO_PI;
  if (d > Math.PI) d -= TWO_PI;
  if (d <= -Math.PI) d += TWO_PI;
  return d;
}

// Build the three rings from the fixed seed: each carries its fireflies at
// set places around it, and one key star that must rest in the moonbeam.
export function createRings() {
  const rand = seededRandom(CONFIG.seed);
  return CONFIG.rings.map((def, index) => {
    const fireflies = [];
    for (let i = 0; i < def.fireflies; i++) {
      fireflies.push({
        offset: (i / def.fireflies) * TWO_PI + rand() * 0.4,
        size: 2.2 + rand() * 2.4,
        twinkle: rand() * TWO_PI,
      });
    }
    return {
      index,
      name: def.name,
      radius: def.radius,
      speed: def.speed,
      fireflies,
      // The key star starts well away from the beam, on its own arc.
      keyOffset: rand() * TWO_PI,
      angle: (index * 2.1 + 0.7) % TWO_PI,
      settled: false,
      settleGlow: 0,
    };
  });
}

// The world angle of a ring's key star: its own turn plus where the star sits.
export function keyStarAngle(ring) {
  return ring.angle + ring.keyOffset;
}

// How far a ring's key star is from the moonbeam, in radians.
export function distanceToBeam(ring) {
  return Math.abs(angleDistance(keyStarAngle(ring), CONFIG.beamAngle));
}

export function isSettled(ring) {
  return ring.settled;
}

export function settledCount(rings) {
  return rings.filter((ring) => ring.settled).length;
}

export function allSettled(rings) {
  return rings.length > 0 && rings.every((ring) => ring.settled);
}

// Turn a ring by a delta, scaled by its own gentle speed. A settled ring
// stays where it is: it has come home and does not turn again.
export function rotateRing(ring, delta) {
  if (ring.settled) return;
  ring.angle = (ring.angle + delta * ring.speed) % TWO_PI;
}

// Each frame, a ring close to the beam drifts softly toward it, and one
// inside the settling window locks home with a small glow that fades in.
// Returns the rings that settled on this call, so the caller can chime.
export function updateRings(rings, dt) {
  const newlySettled = [];
  for (const ring of rings) {
    if (ring.settled) {
      ring.settleGlow = Math.min(1, ring.settleGlow + dt * 0.5);
      continue;
    }
    const distance = angleDistance(keyStarAngle(ring), CONFIG.beamAngle);
    if (Math.abs(distance) < CONFIG.settleTolerance) {
      ring.angle = (ring.angle + distance) % TWO_PI;
      ring.settled = true;
      ring.settleGlow = 0.2;
      newlySettled.push(ring);
    } else if (Math.abs(distance) < CONFIG.magnetTolerance) {
      // A gentle magnet: the last stretch of the turn helps itself along.
      ring.angle = (ring.angle + distance * dt * 0.9) % TWO_PI;
    }
  }
  return newlySettled;
}

// A fresh night: new angles from the same seed, nothing settled.
export function resetRings() {
  return createRings();
}
