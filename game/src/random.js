// random.js — the only randomness in NEBULA CHARTER.
//
// A mulberry32 generator plus a string hash. The simulation never calls
// Math.random, Date.now or performance.now: every run of a seed produces
// the same galaxy, the same spawns and the same log lines, tick for tick.

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seedText) {
  return mulberry32(hashSeed(seedText));
}

// Pick an element without mutating the table.
export function pick(rng, table) {
  return table[Math.floor(rng() * table.length) % table.length];
}

export function range(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

export function rangeInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

// A seeded Fisher-Yates shuffle that returns a new array, leaving the
// table untouched — the galaxy is built from tables, never mutated.
export function shuffle(rng, table) {
  const out = table.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Roll a die with the given sides (1..sides), for loot and trap tables.
export function rollDie(rng, sides) {
  return 1 + Math.floor(rng() * sides);
}
