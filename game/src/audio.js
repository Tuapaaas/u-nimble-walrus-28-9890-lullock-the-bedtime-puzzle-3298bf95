// Lullock — the sound of the night, synthesized with WebAudio and nothing
// else. A low two-note hum that fades as the scene dims, and one soft bell
// each time a ring settles. Audio only ever starts from a player's gesture.

export function createNightSound() {
  let context = null;
  let master = null;
  let humOscA = null;
  let humOscB = null;
  let started = false;

  // Build the audio graph lazily, on the first gesture, so nothing tries to
  // play before the player has said hello.
  function ensureContext() {
    if (context) return true;
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;
    context = new AudioContextClass();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);

    // The hum: two low sines a fifth apart, through a gentle lowpass so
    // nothing in it ever sounds sharp.
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(master);

    humOscA = context.createOscillator();
    humOscA.type = 'sine';
    humOscA.frequency.value = 110;
    humOscA.connect(filter);
    humOscB = context.createOscillator();
    humOscB.type = 'sine';
    humOscB.frequency.value = 164.81;
    humOscB.connect(filter);
    humOscA.start();
    humOscB.start();
    return true;
  }

  return {
    // Called from a click or key press. Fades the hum in over four seconds.
    begin() {
      if (started) return;
      if (!ensureContext()) return;
      started = true;
      if (context.state === 'suspended') context.resume();
      const now = context.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(0, now);
      master.gain.linearRampToValueAtTime(0.05, now + 4);
    },

    // dusk 0 is the bright start, dusk 1 the deep night: the hum thins to a
    // whisper as the scene dims, never jumping in volume.
    setQuiet(dusk) {
      if (!context || !started) return;
      const level = 0.05 * (1 - dusk * 0.82);
      const now = context.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(Math.max(level, 0.004), now + 1.2);
    },

    // One soft bell when a ring settles: a high sine that dies away slowly.
    chime() {
      if (!context || !started) return;
      const now = context.currentTime;
      const bell = context.createOscillator();
      bell.type = 'sine';
      bell.frequency.value = 880;
      const bellGain = context.createGain();
      bellGain.gain.setValueAtTime(0.0001, now);
      bellGain.gain.exponentialRampToValueAtTime(0.06, now + 0.03);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      bell.connect(bellGain);
      bellGain.connect(context.destination);
      bell.start(now);
      bell.stop(now + 2.6);
    },

    // A still softer bell, half an octave down, for the breathing cue.
    lowChime() {
      if (!context || !started) return;
      const now = context.currentTime;
      const bell = context.createOscillator();
      bell.type = 'sine';
      bell.frequency.value = 587.33;
      const bellGain = context.createGain();
      bellGain.gain.setValueAtTime(0.0001, now);
      bellGain.gain.exponentialRampToValueAtTime(0.04, now + 0.05);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 3);
      bell.connect(bellGain);
      bellGain.connect(context.destination);
      bell.start(now);
      bell.stop(now + 3.2);
    },

    get isStarted() {
      return started;
    },
  };
}
