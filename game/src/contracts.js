// contracts.js — survey contracts and chart medals.
//
// 96 contracts, dealt from a fixed table: chart a planet kind, scan N
// anomalies, board a derelict, decode a signal, reach a far ring. Each
// contract has a fuel-clock: a time limit in ticks. Finishing one pays
// credits and charts; letting the clock run out retires it and the next
// contract is dealt. Medals: 300 milestones, one per charted system chunk,
// every 10 charts, every decoded signal, every boarded hulk.

import { CONTRACT_COUNT, MEDAL_COUNT } from './config.js';
import { makeRng, rangeInt } from './random.js';

const CONTRACT_KINDS = [
  { kind: 'chart', text: 'Chart {n} planets in {system}' },
  { kind: 'scan', text: 'Scan {n} anomalies in {system}' },
  { kind: 'board', text: 'Board the derelict {derelict}' },
  { kind: 'decode', text: 'Decode a {dialect} signal' },
  { kind: 'reach', text: 'Reach ring {n} and chart 1 planet' },
  { kind: 'rich', text: 'Earn {n} CR from charting' },
];

export function buildContracts(seedText) {
  const rng = makeRng(`contracts:${seedText}`);
  const list = [];
  for (let i = 0; i < CONTRACT_COUNT; i++) {
    const def = CONTRACT_KINDS[i % CONTRACT_KINDS.length];
    list.push({
      id: i + 1,
      kind: def.kind,
      text: def.text,
      need: def.kind === 'chart' ? rangeInt(rng, 1, 3)
        : def.kind === 'scan' ? rangeInt(rng, 1, 3)
        : def.kind === 'reach' ? rangeInt(rng, 2, 5)
        : def.kind === 'rich' ? rangeInt(rng, 30, 90)
        : 1,
      reward: 20 + rangeInt(rng, 0, 60),
      limit: 60 * rangeInt(rng, 45, 150), // ticks: 45-150 seconds on the clock
      done: 0,
      status: 'queued',
    });
  }
  return list;
}

export function activeContracts(contracts) {
  return contracts.filter((c) => c.status === 'active');
}

// The next contract to deal, or null when the charter has run through
// all 96 — the pilot then flies on contracts already dealt.
export function remainingCount(contracts) {
  return contracts.filter((c) => c.status === 'queued').length;
}

export function dealNext(contracts) {
  const next = contracts.find((c) => c.status === 'queued');
  if (next) next.status = 'active';
  return next ?? null;
}

// Tick every active contract clock. Returns retired contracts this tick.
export function tickContracts(contracts) {
  const retired = [];
  for (const c of contracts) {
    if (c.status !== 'active') continue;
    c.limit -= 1;
    if (c.limit <= 0) {
      c.status = 'expired';
      retired.push(c);
    }
  }
  return retired;
}

export function medalName(index) {
  const tiers = ['Bronze', 'Silver', 'Gold', 'Platinum'];
  const tier = tiers[Math.floor(index / 75) % tiers.length];
  return `${tier} Charter ${index + 1}`;
}

// How many contracts of the 96 are done — the charter's real progress.
export function doneCount(contracts) {
  return contracts.filter((c) => c.status === 'done').length;
}

// One line for the contracts panel: text with progress and clock.
export function contractSummary(c) {
  const secs = Math.max(0, Math.ceil(c.limit / 60));
  return `#${c.id} ${c.text} (${c.done}/${c.need}) — ${secs}s left`;
}

export function medalCountFor(state) {
  return Math.min(MEDAL_COUNT, state.resources.charts + state.signalsDecoded * 5 + state.derelictsBoarded * 5);
}
