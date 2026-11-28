// Lullock — the session itself: the state machine, the frame loop, and the
// words under the moon. One session is one slow puzzle, one dimming, and
// three slow breaths at the end.

import { CONFIG } from './config.js';
import { createNightSound } from './audio.js';
import { createRings, updateRings, allSettled, resetRings } from './rotate.js';
import { duskLevel, duskWords } from './dimming.js';
import { breathAt, breathCountWords, breathTotalSeconds } from './breathing.js';
import { renderScene } from './render.js';
import { attachInput } from './input.js';
import { shotFromUrl, applyShot } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const hintEl = document.getElementById('hint');
const breathEl = document.getElementById('breath');
const breathLabelEl = document.getElementById('breath-label');
const breathCountEl = document.getElementById('breath-count');
const goodnightEl = document.getElementById('goodnight');
const beginEl = document.getElementById('begin');

const sound = createNightSound();

// The session state: the rings, the phase of the night, and the clocks.
const state = {
  rings: createRings(),
  selectedRing: 1,
  phase: 'ready', // ready | playing | breathing | goodnight
  elapsedSeconds: 0,
  breathElapsed: 0,
  breathAnnounced: false,
  shot: false,
};

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  const width = Math.floor(window.innerWidth * ratio);
  const height = Math.floor(window.innerHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

function showBeginOverlay(show) {
  beginEl.hidden = !show;
  beginEl.style.display = show ? '' : 'none';
}

function beginPlaying() {
  if (state.phase !== 'ready') return;
  state.phase = 'playing';
  showBeginOverlay(false);
  sound.begin();
}

function restartNight() {
  state.rings = resetRings();
  state.selectedRing = 1;
  state.phase = 'playing';
  state.elapsedSeconds = 0;
  state.breathElapsed = 0;
  state.breathAnnounced = false;
  breathEl.hidden = true;
  goodnightEl.hidden = true;
  showBeginOverlay(false);
  sound.setQuiet(0);
}

function updateWords() {
  if (state.phase === 'breathing') {
    const breath = breathAt(state.breathElapsed);
    breathLabelEl.textContent = breath.label;
    breathCountEl.textContent = breathCountWords(breath.cycle);
    breathEl.hidden = false;
    hintEl.textContent = duskWords(state);
    goodnightEl.hidden = true;
    return;
  }
  if (state.phase === 'goodnight') {
    breathEl.hidden = true;
    goodnightEl.hidden = false;
    hintEl.textContent = 'press R to begin another quiet night';
    return;
  }
  breathEl.hidden = true;
  goodnightEl.hidden = true;
  hintEl.textContent = duskWords(state);
}

// The frame loop: advance the rings, deepen the dusk, quiet the hum, and
// step the breathing cue once the last ring has settled.
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  resizeCanvas();

  if (state.phase === 'playing' && !state.shot) {
    state.elapsedSeconds += dt;
    const newlySettled = updateRings(state.rings, dt);
    for (const ring of newlySettled) {
      void ring;
      sound.chime();
    }
    sound.setQuiet(duskLevel(state));
    if (allSettled(state.rings)) {
      state.phase = 'breathing';
      state.breathElapsed = 0;
      sound.lowChime();
    }
  } else if (state.phase === 'breathing' && !state.shot) {
    state.breathElapsed += dt;
    sound.setQuiet(1);
    if (state.breathElapsed >= breathTotalSeconds()) {
      state.phase = 'goodnight';
    }
  }

  updateWords();
  renderScene(ctx, canvas.width, canvas.height, state, now / 1000);
  requestAnimationFrame(frame);
}

// The begin button starts the night; in shot mode the night is already staged.
beginEl.addEventListener('click', () => {
  beginPlaying();
});

attachInput(canvas, state, {
  onFirstGesture() {
    beginPlaying();
  },
  onRestart() {
    restartNight();
  },
});

resizeCanvas();
const shot = shotFromUrl();
if (shot) {
  state.shot = applyShot(state, shot);
  showBeginOverlay(false);
  // A staged shot renders one fixed frame of the night, then keeps painting
  // it so the screenshot catches the scene settled and still.
  updateWords();
  renderScene(ctx, canvas.width, canvas.height, state, 3.2);
  requestAnimationFrame(frame);
} else {
  showBeginOverlay(true);
  updateWords();
  renderScene(ctx, canvas.width, canvas.height, state, 0);
  requestAnimationFrame(frame);
}
