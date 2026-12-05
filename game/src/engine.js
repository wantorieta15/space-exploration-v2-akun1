// engine.js — NEBULA CHARTER simulation: one fixed step, one state.
//
// The whole game lives here and nowhere else: the ship flies, the scanner
// answers, planets get charted, derelicts get boarded, signals get decoded,
// contracts tick down, jumps cost fuel. Rendering only reads this state.
// Determinism: the step uses the seeded galaxy and fixed 1/60 ticks only.

import { STEP, WORLD_W, WORLD_H, START_RESOURCES, SYSTEM_COUNT, JUMP_FUEL, CONTRACT_DEAL_COUNT } from './config.js';
import { buildGalaxy, chartPercent, galaxyChartPercent } from './galaxy.js';
import { newShip, stepShip, distanceTo, isAdrift, SHIP } from './ship.js';
import { stepBoarding, isTrapped, BOARD_RANGE } from './derelicts.js';
import { newSignalAttempt, feedTone } from './signals.js';
import { buildContracts, dealNext, tickContracts, medalCountFor } from './contracts.js';

export const SCAN_RANGE = 230;
export const CHART_RANGE = 90;
export const LOG_MAX = 7;

export function createGame(seedText) {
  const galaxy = buildGalaxy(seedText);
  const home = galaxy.systems[0];
  const ship = newShip(home.planets[0].x + 160, home.planets[0].y + 120);
  const state = {
    seed: seedText,
    galaxy,
    ship,
    systemIndex: 0,
    mode: 'Charter',
    tick: 0,
    score: 0,
    creditsEarned: 0,
    resources: { ...START_RESOURCES },
    log: [],
    contracts: buildContracts(seedText),
    signalAttempt: null,
    freeJump: false,
    signalsDecoded: 0,
    derelictsBoarded: 0,
    scansDone: 0,
    chartsDone: 0,
    toast: '',
    toastUntil: 0,
    over: false,
    overReason: '',
    scanPulse: 0,
    lastScan: null,
  };
  home.visited = true;
  for (let i = 0; i < CONTRACT_DEAL_COUNT; i++) dealNext(state.contracts);
  logLine(state, `Charter opened in ${home.name} (${home.region}). Chart the nebula.`);
  logLine(state, 'WASD thrust burns fuel. E scans. Hold near a wreck to board it.');
  logLine(state, 'Signals hum in 12 dialects — repeat the tones with 1, 2, 3.');
  return state;
}

export function currentSystem(state) {
  return state.galaxy.systems[state.systemIndex];
}

export function logLine(state, text) {
  if (state.log.length > 0 && state.log[state.log.length - 1] === text) return;
  state.log.push(text);
  if (state.log.length > LOG_MAX) state.log.shift();
}

export function toast(state, text, ticks) {
  state.toast = text;
  state.toastUntil = state.tick + (ticks || 150);
}

function creditContractProgress(state, kind, amount) {
  for (const c of state.contracts) {
    if (c.status !== 'active') continue;
    if (c.kind === kind) {
      c.done += amount;
      if (c.done >= c.need) completeContract(state, c);
    }
  }
}

function completeContract(state, c) {
  c.status = 'done';
  state.resources.credits += c.reward;
  state.resources.charts += 2;
  state.creditsEarned += c.reward;
  state.score += c.reward;
  logLine(state, `Contract #${c.id} complete: +${c.reward} CR, +2 CH.`);
  toast(state, `CONTRACT DONE  +${c.reward} CR`, 150);
  dealNext(state.contracts);
}

export function scan(state) {
  if (state.ship.fuel < SHIP.scanCost) {
    logLine(state, 'Scanner dead: no fuel for a pulse.');
    return;
  }
  state.ship.fuel -= SHIP.scanCost;
  state.scanPulse = 18;
  const sys = currentSystem(state);
  let found = 0;
  for (const a of sys.anomalies) {
    if (!a.scanned && distanceTo(state.ship, a) <= SCAN_RANGE) {
      a.scanned = true;
      sys.charted += 1;
      state.scansDone += 1;
      state.resources.credits += a.value;
      state.score += a.value;
      found += 1;
      logLine(state, `Anomaly ${a.id} scanned — ${a.label} (kind ${a.kind}): +${a.value} CR.`);
    }
  }
  if (found === 0) {
    logLine(state, 'Scan pulse: nothing new in range. Drift closer.');
  } else {
    creditContractProgress(state, 'scan', found);
  }
  state.lastScan = { x: state.ship.x, y: state.ship.y, tick: state.tick };
}

export function tryChart(state) {
  const sys = currentSystem(state);
  for (const p of sys.planets) {
    if (!p.charted && distanceTo(state.ship, p) <= CHART_RANGE + p.radius) {
      p.charted = true;
      p.scanned = true;
      sys.charted += 1;
      state.chartsDone += 1;
      state.resources.charts += 1;
      state.resources.credits += p.value;
      state.creditsEarned += p.value;
      state.score += p.value;
      logLine(state, `Charted ${p.name} — ${p.kind}: +${p.value} CR, +1 CH.`);
      toast(state, `CHARTED ${p.name.toUpperCase()}`, 120);
      creditContractProgress(state, 'chart', 1);
      creditContractProgress(state, 'rich', p.value);
      if (chartPercent(sys) === 100) {
        const bonus = 15 + sys.chartBonus;
        state.resources.credits += bonus;
        state.score += bonus;
        logLine(state, `${sys.name} fully charted: +${bonus} CR system bonus.`);
      }
      return;
    }
  }
}

export function jumpSystem(state, direction) {
  const next = state.systemIndex + direction;
  if (next < 0 || next >= SYSTEM_COUNT) {
    logLine(state, 'No system that way — the charter ends at the rim.');
    return;
  }
  const target = state.galaxy.systems[next];
  const cost = state.freeJump ? 0 : JUMP_FUEL[target.ring];
  if (state.ship.fuel < cost) {
    logLine(state, `Jump needs ${cost} fuel — refuel first (U at a station world).`);
    return;
  }
  state.ship.fuel -= cost;
  state.freeJump = false;
  state.systemIndex = next;
  target.visited = true;
  const p = target.planets[0];
  state.ship.x = p.x + 160;
  state.ship.y = p.y + 120;
  state.ship.vx = 0;
  state.ship.vy = 0;
  logLine(state, `Jumped to ${target.name} (${target.region}, ring ${target.ring}). Cost ${cost} fuel.`);
  creditContractProgress(state, 'reach', target.ring);
}

export function refuelAtPlanet(state) {
  const sys = currentSystem(state);
  const near = sys.planets.find((p) => p.kind.includes('Gas Giant') && distanceTo(state.ship, p) <= CHART_RANGE + p.radius);
  if (!near) {
    logLine(state, 'Refuel needs a Gas Giant nearby — none in reach.');
    return;
  }
  const room = SHIP.maxFuel - state.ship.fuel;
  const units = Math.min(room, Math.floor(state.resources.credits / 1));
  if (units <= 0) {
    logLine(state, 'Tanks full or no credits — nothing to refuel.');
    return;
  }
  state.ship.fuel += units;
  state.resources.credits -= units;
  logLine(state, `Skimmed ${near.name}: +${units} fuel for ${units} CR.`);
}

export function feedSignalTone(state, toneIndex) {
  const sys = currentSystem(state);
  const sig = sys.signal;
  if (!sig || sig.decoded) return;
  if (distanceTo(state.ship, sig) > SCAN_RANGE) {
    logLine(state, 'No signal in range — fly to the hum.');
    return;
  }
  if (!state.signalAttempt || !state.signalAttempt.active) {
    state.signalAttempt = newSignalAttempt(sig);
    logLine(state, `Signal (${sig.dialect}): repeat LOW-MID-HIGH with 1, 2, 3.`);
  }
  const result = feedTone(state.signalAttempt, toneIndex);
  if (result === 'hit') logLine(state, 'Tone accepted…');
  if (result === 'wrong') logLine(state, 'Wrong tone — the pattern restarts.');
  if (result === 'decoded') {
    state.signalsDecoded += 1;
    state.resources.charts += 3;
    state.resources.xenocrystal += 2;
    state.freeJump = true;
    state.score += 40;
    logLine(state, `Decoded ${sig.dialect} signal: +3 CH, +2 Xe. Next jump is FREE.`);
    toast(state, 'FIRST CONTACT — SIGNAL DECODED', 180);
    creditContractProgress(state, 'decode', 1);
  }
}

// One fixed-timestep step. Input keys are plain booleans; mouse aim is
// unused by the sim — fire is automatic at scan range in Charter mode.
export function stepGame(state, input) {
  if (state.over) return;
  state.tick += 1;
  stepShip(state.ship, input, WORLD_W, WORLD_H);
  if (state.scanPulse > 0) state.scanPulse -= 1;
  if (input.scan) scan(state);
  tryChart(state);
  const sys = currentSystem(state);
  if (sys.derelict) {
    const d = sys.derelict;
    const report = stepBoarding(d, distanceTo(state.ship, d), isTrapped(d, state.seed), state);
    if (report) {
      logLine(state, report);
      if (d.boarded && !report.startsWith('TRAP')) {
        state.derelictsBoarded += 1;
        creditContractProgress(state, 'board', 1);
      }
    }
  }
  if (input.jump) jumpSystem(state, input.jump);
  if (input.refuel) refuelAtPlanet(state);
  if (input.tone !== null && input.tone !== undefined) feedSignalTone(state, input.tone);
  const retired = tickContracts(state.contracts);
  for (const c of retired) {
    logLine(state, `Contract #${c.id} expired — the charter moves on.`);
    dealNext(state.contracts);
  }
  if (isAdrift(state.ship)) {
    state.over = true;
    state.overReason = 'Out of fuel, adrift between the stars.';
    logLine(state, 'OUT OF FUEL — the charter ends adrift.');
  }
  if (state.ship.hull <= 0) {
    state.over = true;
    state.overReason = 'Hull failure in deep space.';
    logLine(state, 'HULL FAILURE — the charter ends.');
  }
  state.medals = medalCountFor(state);
}

export function snapshot(state) {
  return JSON.stringify({
    tick: state.tick,
    ship: [Math.round(state.ship.x * 100), Math.round(state.ship.y * 100), Math.round(state.ship.fuel * 100)],
    score: state.score,
    resources: state.resources,
    system: state.systemIndex,
    charts: state.chartsDone,
    scans: state.scansDone,
    decoded: state.signalsDecoded,
    boarded: state.derelictsBoarded,
    log: state.log,
    galaxyChart: galaxyChartPercent(state.galaxy),
  });
}
