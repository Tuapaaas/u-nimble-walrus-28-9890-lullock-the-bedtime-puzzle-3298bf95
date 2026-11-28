[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Tuapaaas/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Tuapaaas/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

Lullock is a slow, original bedtime puzzle for one tired adult and one
evening. Three rings turn around a sleepy moon, each carrying fireflies and
a single key star. Drag a ring — or turn the chosen ring with the arrow keys —
until each key star rests in the moonbeam at the top. As the rings settle,
the sky deepens into night and the low hum quiets with it. When the last
star comes home, the moon closes its eyes and the session ends on three
slow breaths: breathe in, hold, breathe out.

There is no score, no timer, no fail state and no fast action. The whole
point is winding down.

## How to open it

Serve `game/` with any static server and open `index.html` in desktop
Chrome. With Node, from this directory:

```sh
node serve.ts
```

then open http://localhost:8080. No install, no network: every script,
style and sound is a file under `game/` or synthesized live with WebAudio.

## How to play

- **Drag a ring** with the mouse to turn it, or press **1**, **2**, **3** to
  choose a ring and turn it with the **←** and **→** arrow keys. The mouse
  wheel turns the chosen ring too.
- A ring **settles** when its key star rests in the moonbeam; a soft bell
  marks it, and the ring stays put.
- When all three stars are home, the **breathing cue** begins: three slow
  breaths with the circle, then good night.
- Press **R** to begin another quiet night.

## The session's arc

1. **Start** — early evening, three rings turning, the moon still awake.
2. **Dimmed** — two rings settled, the sky deepened, the hum a whisper.
3. **Breathing** — all three stars home, the moon asleep, three slow breaths.

## Files

- `game/index.html` — the page; `game/style.css` — the quiet styling.
- `game/src/config.js` — rings, dusk palette, breathing pace, fixed seed.
- `game/src/rotate.js` — how the rings turn and settle.
- `game/src/dimming.js` — how the evening deepens as rings settle.
- `game/src/breathing.js` — the closing three-breath cue.
- `game/src/audio.js` — the WebAudio hum and the settling bells.
- `game/src/render.js` — the sky, the moon, the rings, the breathing circle.
- `game/src/input.js` — mouse, wheel and keyboard.
- `game/src/shots.js` — deterministic `?shot=` stages for screenshots.
- `game/src/main.js` — the session state machine and frame loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` and
  writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — three renders of the app's own code: start, dimmed,
  breathing.

## License

MIT — see `LICENSE`.
