// signals.js — alien signal decoding: the first-contact mini-game.
//
// A signal shows its dialect and a three-tone pattern (LOW / MID / HIGH).
// The pilot repeats the pattern with keys 1, 2, 3. A correct decode pays
// charts and credits and can unlock a shortcut: the next jump is free.
// A wrong tone resets the attempt — the signal keeps humming.

import { SIGNAL_TONES } from './config.js';

export function newSignalAttempt(signal) {
  return { signal, progress: 0, wrong: 0, active: true };
}

export function toneName(toneIndex) {
  return SIGNAL_TONES[toneIndex] ?? '?';
}

// The three tones as frequencies, so the decode can be heard as well as
// read: LOW 330, MID 520, HIGH 780.
export const TONE_FREQUENCIES = [330, 520, 780];

export function toneFrequency(toneIndex) {
  return TONE_FREQUENCIES[toneIndex] ?? 440;
}

// Feed one tone key (0, 1 or 2). Returns 'hit' | 'wrong' | 'decoded'.
export function feedTone(attempt, toneIndex) {
  if (!attempt.active) return 'idle';
  const expected = attempt.signal.pattern[attempt.progress];
  if (toneIndex === expected) {
    attempt.progress += 1;
    if (attempt.progress >= attempt.signal.pattern.length) {
      attempt.active = false;
      attempt.signal.decoded = true;
      return 'decoded';
    }
    return 'hit';
  }
  attempt.progress = 0;
  attempt.wrong += 1;
  return 'wrong';
}

export function patternText(signal) {
  return signal.pattern.map(toneName).join(' - ');
}

// How many tones of the pattern are still unplayed.
export function tonesLeft(attempt) {
  if (!attempt || !attempt.active) return 0;
  return attempt.signal.pattern.length - attempt.progress;
}

// One line for the log or HUD: what the pilot has played so far.
export function attemptSummary(attempt) {
  if (!attempt) return 'No signal attempt.';
  const played = attempt.signal.pattern.slice(0, attempt.progress).map(toneName).join(' - ');
  return played ? `Tones so far: ${played}.` : 'Tones so far: none.';
}
