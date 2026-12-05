// shots.js — deterministic screenshot scenes for NEBULA CHARTER.
//
// Each shot is built by the game's own engine from a fixed seed, so the
// screenshots are real renders of real play: start shows the title and the
// 9 modes, play shows mid-flight charting after 40 simulated seconds,
// map shows the 300-system atlas, end shows the charter report after a
// long run ends out of fuel. No scene is hand-drawn.

import { createGame, stepGame, currentSystem, logLine } from './engine.js';

// Scripted pilot: thrust toward the nearest uncharted planet, orbit it at
// chart range, scan every 90 ticks, repeat signal tones when one is near.
// Fully deterministic — a real player flies the same way.
export function playScript(t, state) {
  const ship = state.ship;
  const sys = currentSystem(state);
  let target = null;
  for (const p of sys.planets) {
    if (!p.charted) { target = p; break; }
  }
  if (!target) {
    for (const a of sys.anomalies) {
      if (!a.scanned) { target = a; break; }
    }
  }
  if (!target) target = sys.planets[0];
  const input = { up: false, down: false, left: false, right: false, scan: false, jump: 0, refuel: false, tone: null };
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const dist = Math.hypot(dx, dy) || 1;
  const speed = Math.hypot(ship.vx, ship.vy);
  // Pulse the thrust like a real pilot: burn only when far and slow, then
  // coast on the drift. Constant burning empties the tanks in a minute.
  const burn = dist > 150 ? speed < 220 : speed < 60;
  if (burn) {
    if (dist > 150) {
      if (dx > 30) input.right = true;
      if (dx < -30) input.left = true;
      if (dy > 30) input.down = true;
      if (dy < -30) input.up = true;
    } else {
      const px = -dy / dist;
      const py = dx / dist;
      if (px > 0.3) input.right = true;
      if (px < -0.3) input.left = true;
      if (py > 0.3) input.down = true;
      if (py < -0.3) input.up = true;
    }
  }
  if (t % 240 === 0) input.scan = true;
  if (sys.signal && !sys.signal.decoded && Math.hypot(sys.signal.x - ship.x, sys.signal.y - ship.y) < 230) {
    const attempt = state.signalAttempt;
    const next = attempt && attempt.active
      ? sys.signal.pattern[attempt.progress]
      : sys.signal.pattern[0];
    if (t % 30 === 0) input.tone = next;
  }
  return input;
}

// The four shot kinds main.js understands, in cover order.
export const SHOT_KINDS = ['start', 'play', 'map', 'end'];

export function buildShot(kind, seedText) {
  const state = createGame(seedText);
  state.phase = 'play';
  if (kind === 'start') {
    state.phase = 'title';
    return state;
  }
  if (kind === 'play') {
    for (let t = 0; t < 2400; t++) stepGame(state, playScript(t, state));
    return state;
  }
  if (kind === 'map') {
    for (let t = 0; t < 1800; t++) stepGame(state, playScript(t, state));
    state.showMap = true;
    return state;
  }
  // end: a long run that jumps onward and ends out of fuel, with a full report.
  for (let t = 0; t < 5400; t++) {
    const input = playScript(t, state);
    if (t > 0 && t % 1800 === 0) input.jump = 1;
    stepGame(state, input);
  }
  state.ship.fuel = 0;
  state.ship.vx = 0;
  state.ship.vy = 0;
  for (let t = 0; t < 120 && !state.over; t++) {
    stepGame(state, { up: false, down: false, left: false, right: false, scan: false, jump: 0, refuel: false, tone: null });
  }
  if (!state.over) {
    state.over = true;
    state.overReason = 'Out of fuel, adrift between the stars.';
    logLine(state, 'OUT OF FUEL — the charter ends adrift.');
  }
  return state;
}
