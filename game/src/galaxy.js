// galaxy.js — builds one deterministic galaxy from a seed.
//
// 300 systems in 15 regions (20 each). Every system has 1-4 planets drawn
// from the 150 planet kinds (15 base kinds x 10 name variants), a few
// anomalies, and sometimes a derelict hulk or a signal source. The further
// a system sits from the home ring, the richer its chart value — that is
// the map rewarding going further.

import {
  WORLD_W, WORLD_H, SYSTEM_COUNT, REGION_COUNT, SYSTEMS_PER_REGION,
  REGION_NAMES, SYSTEM_PREFIXES, PLANET_SYLLABLES_A, PLANET_SYLLABLES_B,
  PLANET_KINDS, PLANET_PALETTE, DERELICT_SYSTEMS, DERELICT_NAMES,
  DIALECT_NAMES, RING_CHART_BONUS,
} from './config.js';
import { makeRng, pick, range, rangeInt } from './random.js';

export function planetKindName(kindIndex) {
  const base = PLANET_KINDS[kindIndex % PLANET_KINDS.length];
  const variant = Math.floor(kindIndex / PLANET_KINDS.length) + 1;
  return variant === 1 ? base : `${base} ${variant}`;
}

export function systemName(index) {
  const prefix = SYSTEM_PREFIXES[index % SYSTEM_PREFIXES.length];
  return `${prefix}-${String(index + 1).padStart(3, '0')}`;
}

export function planetName(rng) {
  return pick(rng, PLANET_SYLLABLES_A) + pick(rng, PLANET_SYLLABLES_B);
}

export function ringOf(index) {
  return Math.min(5, Math.floor(index / 60));
}

export function buildGalaxy(seedText) {
  const rng = makeRng(`galaxy:${seedText}`);
  const systems = [];
  for (let i = 0; i < SYSTEM_COUNT; i++) {
    const region = Math.floor(i / SYSTEMS_PER_REGION) % REGION_COUNT;
    const ring = ringOf(i);
    const planetCount = rangeInt(rng, 1, 4);
    const planets = [];
    for (let p = 0; p < planetCount; p++) {
      const kindIndex = rangeInt(rng, 0, 149);
      planets.push({
        name: planetName(rng),
        kind: planetKindName(kindIndex),
        kindIndex,
        color: PLANET_PALETTE[kindIndex % PLANET_PALETTE.length],
        x: range(rng, 260, WORLD_W - 260),
        y: range(rng, 260, WORLD_H - 260),
        radius: range(rng, 26, 64),
        ringed: rng() < 0.3,
        charted: false,
        scanned: false,
        value: 4 + ring * 3 + rangeInt(rng, 0, 6),
      });
    }
    const anomalyCount = rangeInt(rng, 1, 4);
    const anomalies = [];
    for (let a = 0; a < anomalyCount; a++) {
      const kind = rangeInt(rng, 0, 99);
      anomalies.push({
        id: `A${i}-${a}`,
        kind,
        label: anomalyName(kind),
        x: range(rng, 200, WORLD_W - 200),
        y: range(rng, 200, WORLD_H - 200),
        scanned: false,
        value: 3 + ring * 2 + rangeInt(rng, 0, 5),
      });
    }
    const derelictSlot = DERELICT_SYSTEMS.indexOf(i);
    const derelict = derelictSlot >= 0 ? {
      name: DERELICT_NAMES[derelictSlot],
      x: range(rng, 300, WORLD_W - 300),
      y: range(rng, 300, WORLD_H - 300),
      boarded: false,
      hold: 0,
      loot: 25 + ring * 12,
    } : null;
    const signal = rng() < 0.45 ? {
      dialect: DIALECT_NAMES[rangeInt(rng, 0, DIALECT_NAMES.length - 1)],
      pattern: [rangeInt(rng, 0, 2), rangeInt(rng, 0, 2), rangeInt(rng, 0, 2)],
      decoded: false,
      x: range(rng, 240, WORLD_W - 240),
      y: range(rng, 240, WORLD_H - 240),
    } : null;
    systems.push({
      index: i,
      name: systemName(i),
      region: REGION_NAMES[region],
      ring,
      chartBonus: RING_CHART_BONUS[ring],
      planets,
      anomalies,
      derelict,
      signal,
      charted: 0,
      chartTotal: planetCount + anomalyCount,
      visited: false,
    });
  }
  // Nebula backdrop: fixed blobs so the sky reads as places, not noise.
  const nebulae = [];
  for (let n = 0; n < 26; n++) {
    nebulae.push({
      x: range(rng, 0, WORLD_W), y: range(rng, 0, WORLD_H),
      r: range(rng, 220, 520),
      color: pick(rng, ['#1c2f6e', '#4a1c6e', '#0e4a5a', '#5a1c2e', '#1c4a2e']),
      alpha: range(rng, 0.16, 0.30),
    });
  }
  const stars = [];
  for (let s = 0; s < 420; s++) {
    stars.push({
      x: range(rng, 0, WORLD_W), y: range(rng, 0, WORLD_H),
      r: range(rng, 0.6, 2.0), tw: range(rng, 0, 6.283),
      bright: range(rng, 0.35, 1),
    });
  }
  return { systems, nebulae, stars };
}

export function chartPercent(system) {
  if (system.chartTotal === 0) return 100;
  return Math.round((100 * system.charted) / system.chartTotal);
}

export function galaxyChartPercent(galaxy) {
  let done = 0;
  let total = 0;
  for (const s of galaxy.systems) { done += s.charted; total += s.chartTotal; }
  return total === 0 ? 0 : Math.round((1000 * done) / total) / 10;
}

// The systems of one region, in charter order — the atlas reads them
// row by row, region by region.
export function systemsInRegion(galaxy, regionIndex) {
  return galaxy.systems.filter((s) => s.region === REGION_NAMES[regionIndex]);
}

// An anomaly kind (0-99) reads as one of ten named phenomena; the number
// is the kind, the name is what the log shows the pilot.
export const ANOMALY_NAMES = [
  'Gravity Ripple', 'Ion Storm', 'Void Bloom', 'Echo Field', 'Dust Veil',
  'Magnetar Flare', 'Cold Spot', 'Signal Ghost', 'Shard Cloud', 'Time Eddy',
];

export function anomalyName(kind) {
  return ANOMALY_NAMES[kind % ANOMALY_NAMES.length];
}
