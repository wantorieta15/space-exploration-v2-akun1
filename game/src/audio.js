// audio.js — tiny WebAudio bleeps, synthesized, no audio files.
//
// The game loads no network and no audio assets: every sound is an
// oscillator envelope built here. Audio starts only after a user gesture
// (the browser rule), so shots and the attract loop stay silent.

let ctx = null;

export function ensureAudio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function beep(freq, seconds, type, gainValue) {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue || 0.05, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  } catch {
    // Audio is decoration; a failure never stops the game.
  }
}

// A soft click for UI moves (map open, mode cycle) — quieter than the
// game sounds so the interface never shouts over the game.
export function click() {
  beep(1200, 0.05, 'sine', 0.02);
}

export const sfx = {
  scan() { beep(880, 0.12, 'sine', 0.04); },
  chart() { beep(660, 0.1, 'triangle', 0.05); beep(990, 0.14, 'triangle', 0.04); },
  decode() { beep(520, 0.1, 'sine', 0.05); beep(780, 0.1, 'sine', 0.05); beep(1040, 0.18, 'sine', 0.05); },
  board() { beep(220, 0.25, 'square', 0.03); },
  thrust() { beep(140, 0.08, 'sawtooth', 0.015); },
  jump() { beep(330, 0.3, 'sine', 0.05); beep(660, 0.3, 'sine', 0.04); },
  alarm() { beep(180, 0.2, 'square', 0.04); },
  tone(toneIndex) {
    const freqs = [330, 520, 780];
    beep(freqs[toneIndex] ?? 440, 0.15, 'sine', 0.05);
  },
};
