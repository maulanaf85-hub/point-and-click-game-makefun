// Boot, fixed-step loop, input wiring and the ?shot= staging hook.
// One job: own the runtime (walker, dialogue, particles, rain) and drive
// world.js + render.js + audio.js together.

import { VIEW_W, VIEW_H, TUNING } from './config.js';
import { createWorld, activateHotspot, useItemOn, tickShip, isWon } from './world.js';
import { createWalker, walkTo, skipWalk, updateWalker } from './walk.js';
import { canvasPoint, hotspotAt, inventorySlotAt, nextTabId } from './input.js';
import { drawScene } from './render.js';
import { applyShot, SHOT_NAMES } from './shots.js';
import { INTRO_LINE } from './dialogue.js';
import { ensureAudio, startRain, toggleMute, setRainMuted, playClick } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = createWorld();
const rt = {
  walker: createWalker(180),
  dialogue: null, // { speaker, text, shownChars, done }
  selectedItem: null,
  hoverId: null,
  focusId: null,
  particles: [],
  rain: [],
  time: 0,
  muted: false,
  helpOpen: false,
  pendingAction: null, // { type: 'hotspot'|'use', hotspotId, item }
};

// Rain drops live in the window; they fall and recycle.
function initRain() {
  rt.rain = [];
  for (let i = 0; i < TUNING.rainDrops; i++) {
    rt.rain.push({
      x: 1062 + Math.random() * 196,
      y: 150 + Math.random() * 430,
      v: 420 + Math.random() * 260,
    });
  }
}
initRain();

function showDialogue(speaker, text) {
  rt.dialogue = { speaker, text, shownChars: 0 };
}

function completeDialogue() {
  if (!rt.dialogue) return;
  if (rt.dialogue.shownChars < rt.dialogue.text.length) {
    rt.dialogue.shownChars = rt.dialogue.text.length;
    return;
  }
  rt.dialogue = null;
  if (isWon(state) && state.screen === 'play') {
    state.screen = 'win';
  }
}

function firePendingAction() {
  const a = rt.pendingAction;
  rt.pendingAction = null;
  if (!a) return;
  if (a.type === 'hotspot') {
    const res = activateHotspot(state, a.hotspotId);
    if (res.text) showDialogue(res.speaker, res.text);
  } else if (a.type === 'use') {
    const res = useItemOn(state, a.item, a.hotspotId);
    rt.selectedItem = null;
    if (res.text) showDialogue(res.speaker, res.text);
    if (res.win) {
      // let the win line read, then show the win screen on click
    }
  }
}

function goToHotspot(hotspotId) {
  const def = { lamp: 830, chest: 520, workbench: 690, keyhook: 205, raghook: 1055, bram: 430, window: 1080, stove: 300, door: 150 }[hotspotId];
  if (rt.walker.targetX !== null && rt.walker.targetX === def) {
    skipWalk(rt.walker); // second click skips the walk
    return;
  }
  walkTo(rt.walker, def, () => firePendingAction());
}

function clickHotspot(h) {
  state.clicks++;
  if (rt.selectedItem) {
    rt.pendingAction = { type: 'use', hotspotId: h.id, item: rt.selectedItem };
  } else {
    rt.pendingAction = { type: 'hotspot', hotspotId: h.id };
  }
  goToHotspot(h.id);
}

function clickInventory(slot) {
  const item = state.inventory[slot];
  if (!item) return;
  playClick();
  rt.selectedItem = rt.selectedItem === item ? null : item;
}

function startGame() {
  ensureAudio();
  startRain();
  state.screen = 'play';
  state.startedAt = performance.now();
  showDialogue('', INTRO_LINE);
}

function restartGame() {
  const fresh = createWorld();
  Object.assign(state, fresh);
  rt.walker = createWalker(180);
  rt.particles = [];
  rt.dialogue = null;
  rt.selectedItem = null;
  rt.focusId = null;
  rt.hoverId = null;
  rt.pendingAction = null;
  startGame();
}

// ---- input wiring ----

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPoint(canvas, e);
  const h = hotspotAt(state, p.x, p.y);
  rt.hoverId = h ? h.id : null;
  canvas.style.cursor = h ? 'pointer' : 'default';
});

canvas.addEventListener('click', (e) => {
  ensureAudio();
  startRain();
  const p = canvasPoint(canvas, e);
  if (state.screen === 'title') { startGame(); return; }
  if (state.screen === 'pause') { state.screen = 'play'; return; }
  if (state.screen === 'win') { return; }
  if (rt.helpOpen) { rt.helpOpen = false; return; }
  if (rt.dialogue) { completeDialogue(); return; }
  const slot = inventorySlotAt(p.x, p.y, state.inventory.length);
  if (slot !== -1) { clickInventory(slot); return; }
  const h = hotspotAt(state, p.x, p.y);
  if (h) { playClick(); clickHotspot(h); return; }
  // Clicked bare floor: walk there, no action.
  walkTo(rt.walker, Math.max(60, Math.min(VIEW_W - 60, p.x)), null);
});

window.addEventListener('keydown', (e) => {
  if (state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { startGame(); return; }
  if (state.screen === 'win' && (e.key === 'r' || e.key === 'R')) { restartGame(); return; }
  if (e.key === 'm' || e.key === 'M') {
    ensureAudio();
    rt.muted = toggleMute();
    setRainMuted(rt.muted);
    return;
  }
  if (e.key === 'h' || e.key === 'H') { rt.helpOpen = !rt.helpOpen; return; }
  if (e.key === 'Escape') {
    if (rt.helpOpen) { rt.helpOpen = false; return; }
    if (rt.dialogue) { completeDialogue(); return; }
    if (rt.selectedItem) { rt.selectedItem = null; return; }
    if (state.screen === 'play') state.screen = 'pause';
    else if (state.screen === 'pause') state.screen = 'play';
    return;
  }
  if (state.screen !== 'play' || rt.dialogue) return;
  if (e.key === 'Tab') {
    e.preventDefault();
    rt.focusId = nextTabId(rt.focusId, e.shiftKey);
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    if (rt.focusId) clickHotspot({ id: rt.focusId });
    return;
  }
  if (/^[1-4]$/.test(e.key)) {
    const slot = Number(e.key) - 1;
    if (state.inventory[slot]) clickInventory(slot);
  }
});

// Debug handle for automated play-testing (read-only from the console).
window.__emberwick = { state, rt };

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const shotSeed = params.get('seed');
if (shotName && SHOT_NAMES.includes(shotName)) {
  applyShot(state, rt, shotName);
  // Paint twice so glows, rain and particles settle, then signal readiness.
  drawScene(ctx, state, rt);
  drawScene(ctx, state, rt);
  window.__shotReady = true;
}

// ---- main loop ----

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  rt.time += dt;
  if (state.screen === 'play') {
    tickShip(state, dt);
    updateWalker(rt.walker, dt);
    if (rt.dialogue && rt.dialogue.shownChars < rt.dialogue.text.length) {
      rt.dialogue.shownChars = Math.min(
        rt.dialogue.text.length,
        rt.dialogue.shownChars + TUNING.typewriterCps * dt,
      );
    }
  }
  // rain always falls
  for (const d of rt.rain) {
    d.y += d.v * dt;
    if (d.y > 580) { d.y = 150; d.x = 1062 + Math.random() * 196; }
  }
  // particles
  for (const p of rt.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
  }
  rt.particles = rt.particles.filter((p) => p.life > 0);
  drawScene(ctx, state, rt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
