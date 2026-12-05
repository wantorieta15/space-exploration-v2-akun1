// ship.js — thrust physics and fuel: the decision at the heart of the game.
//
// Thrust burns fuel and builds drift; cutting thrust keeps the drift.
// Every burn is a choice: fuel spent reaching a far planet is fuel not
// spent jumping home. Drag is small on purpose — the pilot feels the slide.

import { STEP } from './config.js';

export const SHIP = {
  radius: 13,
  thrust: 300,
  drag: 0.35,
  maxSpeed: 340,
  maxHull: 100,
  maxFuel: 100,
  fuelPerSecond: 1.4,
  scanCost: 2,
  jumpFuel: [0, 6, 10, 15, 22, 30],
};

export function newShip(x, y) {
  return {
    x, y, vx: 0, vy: 0, angle: -Math.PI / 2,
    hull: SHIP.maxHull, fuel: SHIP.maxFuel,
    thrusting: false, trail: [],
  };
}

// One fixed step of flight. Input: {up,down,left,right} thrust keys.
export function stepShip(ship, input, worldW, worldH) {
  let ax = 0;
  let ay = 0;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  const mag = Math.hypot(ax, ay);
  ship.thrusting = false;
  if (mag > 0 && ship.fuel > 0) {
    ax /= mag;
    ay /= mag;
    ship.vx += ax * SHIP.thrust * STEP;
    ship.vy += ay * SHIP.thrust * STEP;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelPerSecond * STEP);
    ship.angle = Math.atan2(ay, ax);
    ship.thrusting = true;
    ship.trail.push({ x: ship.x, y: ship.y, life: 14 });
  }
  // Drag: velocity decays a little every step, never to a dead stop.
  // The decay is exponential in disguise: each step keeps (1 - drag*dt).
  ship.vx *= (1 - SHIP.drag * STEP);
  ship.vy *= (1 - SHIP.drag * STEP);
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  // Integrate position with the fixed step — the same step the engine uses.
  ship.x += ship.vx * STEP;
  ship.y += ship.vy * STEP;
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > worldW - 40) { ship.x = worldW - 40; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > worldH - 40) { ship.y = worldH - 40; ship.vy = -Math.abs(ship.vy) * 0.4; }
  for (const t of ship.trail) t.life -= 1;
  ship.trail = ship.trail.filter((t) => t.life > 0);
  return speed;
}

export function distanceTo(ship, target) {
  return Math.hypot(target.x - ship.x, target.y - ship.y);
}

// The unit vector the nose points along — the thruster and the trail
// both use this, so the flame always matches the heading.
export function thrustDirection(ship) {
  return { x: Math.cos(ship.angle), y: Math.sin(ship.angle) };
}

// Adrift means the charter is over: no fuel and no speed left to spend.
export function isAdrift(ship) {
  return ship.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 4;
}

export function refuel(ship, amount, creditsPerUnit, state) {
  const room = SHIP.maxFuel - ship.fuel;
  const units = Math.min(room, amount, Math.floor(state.resources.credits / creditsPerUnit));
  if (units <= 0) return 0;
  ship.fuel += units;
  state.resources.credits -= units * creditsPerUnit;
  return units;
}
