// derelicts.js — boarding dead hulks: hold still, wait out the timer.
//
// A derelict pays more than any planet scan, but only to a pilot who can
// sit still beside it: hold within boarding range and the hold timer fills
// (one full hold = boarded, loot paid, log entry written). Drift away and
// the timer drains. Some hulks are trapped: the first hold attempt on a
// trapped hulk costs hull instead of paying — the log warns the pilot.

import { makeRng } from './random.js';

export const BOARD_RANGE = 120;
export const BOARD_TIME = 240; // ticks at 1/60 = 4 seconds of holding still
export const BOARD_LOOT_TITANIUM = 4;

// How far through the boarding hold this hulk is, 0 to 1.
export function boardProgress(derelict) {
  return Math.max(0, Math.min(1, derelict.hold / BOARD_TIME));
}

// The loot line the log prints when a boarding pays out.
export function lootText(derelict) {
  return `Boarded ${derelict.name}: +${derelict.loot} CR, +${BOARD_LOOT_TITANIUM} Ti. Manifest recovered.`;
}

export function isTrapped(derelict, seedText) {
  const rng = makeRng(`trap:${seedText}:${derelict.name}`);
  return rng() < 0.25;
}

// A hulk springs its trap only once: after the first sprung attempt the
// pilot knows it and boards clean.
export function trapKnown(derelict) {
  return !!derelict.sprung;
}

// Advance one tick of boarding. Returns a report string or null.
export function stepBoarding(derelict, dist, trapped, state) {
  if (derelict.boarded) return null;
  if (dist <= BOARD_RANGE) {
    derelict.hold += 1;
    if (derelict.hold >= BOARD_TIME) {
      derelict.boarded = true;
      if (trapped && !derelict.sprung) {
        derelict.sprung = true;
        state.ship.hull = Math.max(5, state.ship.hull - 18);
        return `TRAP on ${derelict.name}: hull -18, no loot. The dead bite back.`;
      }
      state.resources.credits += derelict.loot;
      state.resources.titanium += BOARD_LOOT_TITANIUM;
      state.score += derelict.loot;
      return lootText(derelict);
    }
    return null;
  }
  if (derelict.hold > 0) derelict.hold = Math.max(0, derelict.hold - 2);
  return null;
}
