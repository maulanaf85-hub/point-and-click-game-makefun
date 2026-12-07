// Wren's walk: position, target, bob and footsteps.
// One job: move the character along the floor and say when she arrives.

import { FLOOR_Y, TUNING } from './config.js';
import { playStep } from './audio.js';

export function createWalker(startX) {
  return {
    x: startX,
    y: FLOOR_Y,
    targetX: null, // null = standing still
    facing: 1, // 1 right, -1 left
    bobPhase: 0,
    stepTimer: 0,
    onArrive: null, // callback fired once on arrival
  };
}

export function walkTo(walker, x, onArrive) {
  walker.targetX = x;
  walker.onArrive = onArrive || null;
  walker.facing = x >= walker.x ? 1 : -1;
}

// Skip the walk: arrive instantly (second click on the same hotspot).
export function skipWalk(walker) {
  if (walker.targetX === null) return false;
  walker.x = walker.targetX;
  walker.targetX = null;
  const cb = walker.onArrive;
  walker.onArrive = null;
  if (cb) cb();
  return true;
}

export function updateWalker(walker, dt) {
  if (walker.targetX === null) return;
  const dx = walker.targetX - walker.x;
  const step = TUNING.walkSpeed * dt;
  walker.bobPhase += dt * 11;
  walker.stepTimer += dt;
  if (walker.stepTimer > 0.32) { walker.stepTimer = 0; playStep(); }
  if (Math.abs(dx) <= step) {
    walker.x = walker.targetX;
    walker.targetX = null;
    walker.bobPhase = 0;
    const cb = walker.onArrive;
    walker.onArrive = null;
    if (cb) cb();
  } else {
    walker.x += Math.sign(dx) * step;
  }
}

export function walkerBob(walker) {
  if (walker.targetX === null) return 0;
  return Math.abs(Math.sin(walker.bobPhase)) * -TUNING.walkBob;
}
