// Deterministic staged scenes for screenshots: ?shot=<name>&seed=1 sets the
// world to a fixed moment, paints twice, and raises window.__shotReady.
// One job: make every screenshot show the scene, the character, hotspots,
// a dialogue line and two inventory objects.

import { createWorld } from './world.js';
import { createWalker } from './walk.js';
import { INTRO_LINE } from './dialogue.js';

export const SHOT_NAMES = ['cover', 'play', 'puzzle', 'end'];

export function applyShot(state, rt, name) {
  const fresh = createWorld();
  Object.assign(state, fresh);
  state.screen = 'play';
  state.startedAt = 0;
  rt.walker = createWalker(640);
  rt.particles = [];
  rt.selectedItem = null;
  rt.focusId = null;
  rt.hoverId = null;

  if (name === 'cover') {
    // The lamp JUST lit: warm glow, sparks, Wren at the lamp, Bram talking.
    state.flags.metBram = true;
    state.flags.hasKey = true;
    state.flags.chestOpen = true;
    state.flags.hasFlint = true;
    state.flags.hasOil = true;
    state.flags.lampOiled = true;
    state.flags.lampLit = true;
    state.inventory = ['key', 'oil'];
    state.shipProgress = 0.55;
    state.elapsed = 231;
    rt.walker.x = 830; rt.walker.facing = 1;
    rt.hoverId = 'lamp';
    rt.dialogue = { speaker: 'Old Bram', text: 'There she burns, lad — now clean that lens!', shownChars: 999 };
    spawnSparks(rt, 905, 340);
  } else if (name === 'play') {
    // Wren walking to the sea chest, key selected.
    state.flags.metBram = true;
    state.flags.hasKey = true;
    state.inventory = ['key', 'oil'];
    state.shipProgress = 0.2;
    state.elapsed = 84;
    rt.walker.x = 430; rt.walker.facing = 1;
    rt.walker.targetX = 520; rt.walker.bobPhase = 1.2;
    rt.selectedItem = 'key';
    rt.hoverId = 'chest';
    rt.dialogue = { speaker: '', text: 'The chest is locked tight. You have the key — use it on the chest.', shownChars: 999 };
  } else if (name === 'puzzle') {
    // Chest open, flint just taken; Bram remembers.
    state.flags.metBram = true;
    state.flags.hasKey = true;
    state.flags.chestOpen = true;
    state.flags.hasFlint = true;
    state.flags.hasOil = true;
    state.inventory = ['flint', 'oil'];
    state.shipProgress = 0.35;
    state.elapsed = 147;
    rt.walker.x = 520; rt.walker.facing = -1;
    rt.hoverId = 'chest';
    rt.dialogue = { speaker: 'Old Bram', text: 'You found my flint! I hid it from the gull.', shownChars: 999 };
  } else if (name === 'end') {
    // The win moment: beam sweeping, ship turning away. Staged as play with
    // the win line on screen, so the beam and the sea stay visible.
    state.flags.metBram = true;
    state.flags.hasKey = true;
    state.flags.chestOpen = true;
    state.flags.hasFlint = true;
    state.flags.hasOil = true;
    state.flags.lampOiled = true;
    state.flags.lampLit = true;
    state.flags.hasRag = true;
    state.flags.lensClean = true;
    state.flags.won = true;
    state.inventory = ['rag', 'flint'];
    state.shipProgress = 0.9;
    state.elapsed = 378;
    state.screen = 'play';
    rt.walker.x = 830; rt.walker.facing = 1;
    rt.hoverId = 'lamp';
    rt.dialogue = { speaker: '', text: 'The ship is safe. Emberwick shines again.', shownChars: 999 };
  }
  // Keep the intro out of staged shots: the dialogue above is the line.
  void INTRO_LINE;
}

function spawnSparks(rt, x, y) {
  rt.particles = [];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 120;
    rt.particles.push({
      x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      r: 1.5 + Math.random() * 2.5,
      color: i % 3 === 0 ? '#ffd27a' : '#ff9a3c',
      life: 0.9, maxLife: 0.9,
    });
  }
}
