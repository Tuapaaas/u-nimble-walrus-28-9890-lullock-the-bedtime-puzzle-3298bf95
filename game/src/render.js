// Lullock — the drawing: the night sky, the sleepy moon, the three rings
// with their fireflies and key stars, and the breathing circle. Everything
// is drawn from the state, nothing is an image file.

import { CONFIG, seededRandom, skyColors, rgb } from './config.js';
import { duskLevel, eyeCloseness } from './dimming.js';
import { keyStarAngle } from './rotate.js';
import { breathAt } from './breathing.js';

const TWO_PI = Math.PI * 2;

// The fixed stars behind the moon, placed once from the seed.
function makeStars() {
  const rand = seededRandom(CONFIG.seed + 41);
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: rand(),
      y: rand() * 0.85,
      size: 0.6 + rand() * 1.7,
      twinkle: rand() * TWO_PI,
    });
  }
  return stars;
}

const STARS = makeStars();

// A four-pointed star, the shape of a key star and of the moonbeam's tip.
function drawFourPointStar(ctx, x, y, radius, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(radius * 0.18, -radius * 0.18, radius, 0);
  ctx.quadraticCurveTo(radius * 0.18, radius * 0.18, 0, radius);
  ctx.quadraticCurveTo(-radius * 0.18, radius * 0.18, -radius, 0);
  ctx.quadraticCurveTo(-radius * 0.18, -radius * 0.18, 0, -radius);
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx, width, height, dusk, time) {
  const sky = skyColors(dusk);
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, rgb(sky.top));
  gradient.addColorStop(0.55, rgb(sky.mid));
  gradient.addColorStop(1, rgb(sky.low));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // The fixed stars, brighter as the dusk deepens, each twinkling slowly.
  const starAlpha = 0.2 + dusk * 0.8;
  for (const star of STARS) {
    const twinkle = 0.75 + 0.25 * Math.sin(time * 0.7 + star.twinkle);
    ctx.fillStyle = `rgba(240, 232, 205, ${(starAlpha * twinkle).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x * width, star.y * height, star.size, 0, TWO_PI);
    ctx.fill();
  }
}

function drawMoon(ctx, cx, cy, dusk, eyesClosed, time) {
  const radius = 62;
  // A soft halo, wider and dimmer as the night deepens.
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 3.1);
  halo.addColorStop(0, `rgba(246, 227, 180, ${0.22 - dusk * 0.08})`);
  halo.addColorStop(1, 'rgba(246, 227, 180, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 3.1, 0, TWO_PI);
  ctx.fill();

  // The moon itself, warm and pale, dimming gently with the dusk.
  const moon = ctx.createRadialGradient(cx - 18, cy - 20, 6, cx, cy, radius);
  moon.addColorStop(0, rgb([252, 240, 205], 1 - dusk * 0.18));
  moon.addColorStop(1, rgb([226, 205, 150], 1 - dusk * 0.18));
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TWO_PI);
  ctx.fill();

  // A few quiet craters, drawn as soft dimples.
  ctx.fillStyle = `rgba(198, 172, 118, ${0.35 - dusk * 0.1})`;
  for (const [dx, dy, r] of [[-26, 12, 9], [18, -26, 7], [24, 22, 11], [-8, 30, 6]]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, r, 0, TWO_PI);
    ctx.fill();
  }

  // The sleepy face: two eyes that close as the dusk deepens, and a small
  // soft mouth. Closed eyes are drawn as downward curves.
  ctx.strokeStyle = 'rgba(74, 58, 40, 0.85)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  const eyeY = cy - 8;
  for (const side of [-1, 1]) {
    const ex = cx + side * 22;
    if (eyesClosed > 0.75) {
      ctx.beginPath();
      ctx.arc(ex, eyeY + 2, 9, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      // Half-open eyes: a lid line that sinks as the eyes close.
      const lidDrop = eyesClosed * 5;
      ctx.beginPath();
      ctx.arc(ex, eyeY, 8, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ex - 8, eyeY + lidDrop);
      ctx.quadraticCurveTo(ex, eyeY - 7 + lidDrop, ex + 8, eyeY + lidDrop);
      ctx.stroke();
    }
  }
  // The mouth, a small calm curve.
  ctx.beginPath();
  ctx.arc(cx, cy + 22, 10, Math.PI * 0.2, Math.PI * 0.8);
  ctx.stroke();

  // A slow, barely-there breathing swell of the halo while the cue runs.
  void time;
}

function drawMoonbeam(ctx, cx, cy, outerRadius) {
  // The moonbeam: a small glowing notch at the top of the puzzle where
  // each key star must come to rest, with a soft vertical ray.
  const tipX = cx;
  const tipY = cy - outerRadius - 26;
  const ray = ctx.createLinearGradient(0, tipY - 34, 0, tipY + 10);
  ray.addColorStop(0, 'rgba(246, 227, 180, 0)');
  ray.addColorStop(1, 'rgba(246, 227, 180, 0.5)');
  ctx.fillStyle = ray;
  ctx.beginPath();
  ctx.moveTo(tipX - 7, tipY + 10);
  ctx.lineTo(tipX, tipY - 34);
  ctx.lineTo(tipX + 7, tipY + 10);
  ctx.closePath();
  ctx.fill();
  drawFourPointStar(ctx, tipX, tipY, 10, 'rgba(246, 227, 180, 0.95)');
}

function drawRing(ctx, cx, cy, ring, dusk, selected, time) {
  const settledGlow = ring.settleGlow;
  const trackAlpha = selected ? 0.75 : 0.42;
  ctx.strokeStyle = `rgba(214, 196, 150, ${trackAlpha})`;
  ctx.lineWidth = selected ? 3 : 2;
  ctx.beginPath();
  ctx.arc(cx, cy, ring.radius, 0, TWO_PI);
  ctx.stroke();

  // A warm arc behind the settled star, so a finished ring reads at once.
  if (ring.settled) {
    ctx.strokeStyle = `rgba(246, 214, 130, ${0.35 + settledGlow * 0.4})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, ring.radius, CONFIG.beamAngle - 0.35, CONFIG.beamAngle + 0.35);
    ctx.stroke();
  }

  // The fireflies riding the ring, each pulsing at its own pace.
  for (const fly of ring.fireflies) {
    const a = ring.angle + fly.offset;
    const x = cx + Math.cos(a) * ring.radius;
    const y = cy + Math.sin(a) * ring.radius;
    const pulse = 0.55 + 0.45 * Math.sin(time * 1.1 + fly.twinkle);
    ctx.fillStyle = `rgba(190, 230, 170, ${(0.5 * pulse + 0.2).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, fly.size, 0, TWO_PI);
    ctx.fill();
  }

  // The key star: bright gold, bigger and glowing once it has settled.
  const ka = keyStarAngle(ring);
  const kx = cx + Math.cos(ka) * ring.radius;
  const ky = cy + Math.sin(ka) * ring.radius;
  const starSize = ring.settled ? 13 : 10;
  const glow = ring.settled ? 0.5 + settledGlow * 0.5 : 0.25;
  const starGlow = ctx.createRadialGradient(kx, ky, 1, kx, ky, starSize * 2.6);
  starGlow.addColorStop(0, `rgba(246, 214, 130, ${glow})`);
  starGlow.addColorStop(1, 'rgba(246, 214, 130, 0)');
  ctx.fillStyle = starGlow;
  ctx.beginPath();
  ctx.arc(kx, ky, starSize * 2.6, 0, TWO_PI);
  ctx.fill();
  drawFourPointStar(ctx, kx, ky, starSize, ring.settled ? '#f9dd8a' : '#e8cf96');
}

// The breathing circle: it grows as the breath comes in, holds, and
// shrinks as it leaves, ringed by a faint halo of the same breath.
function drawBreathing(ctx, cx, cy, breath, minSide) {
  const base = minSide * 0.30;
  const swell = minSide * 0.14;
  const radius = base + swell * breath.fullness;
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.7, cx, cy, radius * 1.5);
  halo.addColorStop(0, `rgba(246, 227, 180, ${0.10 + breath.fullness * 0.10})`);
  halo.addColorStop(1, 'rgba(246, 227, 180, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.5, 0, TWO_PI);
  ctx.fill();

  ctx.strokeStyle = 'rgba(246, 227, 180, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TWO_PI);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(246, 227, 180, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 14, 0, TWO_PI);
  ctx.stroke();
}

// One frame of the whole scene, drawn from the session state.
export function renderScene(ctx, width, height, state, time) {
  const dusk = duskLevel(state);
  const cx = width / 2;
  const cy = height / 2 + 10;
  const minSide = Math.min(width, height);

  drawSky(ctx, width, height, dusk, time);

  const outerRadius = CONFIG.rings[CONFIG.rings.length - 1].radius;
  drawMoonbeam(ctx, cx, cy, outerRadius);

  for (const ring of state.rings) {
    drawRing(ctx, cx, cy, ring, dusk, state.selectedRing === ring.index, time);
  }

  drawMoon(ctx, cx, cy, dusk, eyeCloseness(state), time);

  if (state.phase === 'breathing') {
    const breath = breathAt(state.breathElapsed);
    drawBreathing(ctx, cx, cy, breath, minSide);
  }

  // The night itself, laid over the scene: a vignette that deepens with
  // the dusk, darkest at the edges, so the moon stays the last bright thing.
  const vignette = ctx.createRadialGradient(
    cx, cy, minSide * 0.28, cx, cy, minSide * 0.75,
  );
  vignette.addColorStop(0, 'rgba(6, 8, 20, 0)');
  vignette.addColorStop(1, `rgba(6, 8, 20, ${(dusk * 0.5).toFixed(3)})`);
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}
