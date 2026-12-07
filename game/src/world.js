// The game state, the puzzle rules and the win check.
// One job: what is true about the world, and what happens when the player
// walks up to a hotspot or uses an inventory item on one.

import { HOTSPOT_DEFS, ITEM_DEFS } from './config.js';
import { bramLine, bramHint, gullLine, LOOK_LINES, WRONG_USE, TAKE_LINES, WIN_LINE } from './dialogue.js';
import { playPickup, playKeyJingle, playCreak, playSpark, playWhoosh, playLampHum, playWin, playError, playGull } from './audio.js';

export function createWorld() {
  return {
    screen: 'title', // title | play | pause | win
    flags: {
      metBram: false, hasKey: false, chestOpen: false, hasFlint: false,
      hasOil: false, lampOiled: false, lampLit: false, hasRag: false,
      lensClean: false, won: false,
    },
    inventory: [], // item ids in slot order, max 4
    elapsed: 0, // seconds since play began (drives the ship)
    shipProgress: 0, // 0 far .. 1 at the rocks
    clicks: 0,
    startedAt: 0,
  };
}

export function hotspotById(id) {
  return HOTSPOT_DEFS.find((h) => h.id === id) || null;
}

export function inventoryHas(state, item) { return state.inventory.includes(item); }

export function inventoryAdd(state, item) {
  if (state.inventory.includes(item) || state.inventory.length >= 4) return false;
  state.inventory.push(item);
  return true;
}

export function inventoryRemove(state, item) {
  const i = state.inventory.indexOf(item);
  if (i === -1) return false;
  state.inventory.splice(i, 1);
  return true;
}

export function itemName(item) { return ITEM_DEFS[item] ? ITEM_DEFS[item].name : item; }

// The label shown when hovering a hotspot: what the click would do.
export function hotspotLabel(state, id) {
  switch (id) {
    case 'lamp':
      if (!state.flags.lampOiled) return 'Great Lamp — needs oil';
      if (!state.flags.lampLit) return 'Great Lamp — needs a spark';
      if (!state.flags.lensClean) return 'Great Lamp — lens is sooty';
      return 'Great Lamp — burning bright';
    case 'chest':
      return state.flags.chestOpen ? 'Sea Chest — open' : 'Sea Chest — locked';
    case 'workbench':
      return state.flags.hasOil || state.flags.lampOiled ? 'Workbench' : 'Workbench — Oil Can here';
    case 'keyhook':
      return state.flags.hasKey || state.flags.chestOpen ? 'Key Hook — empty' : 'Key Hook — Brass Key';
    case 'raghook':
      return state.flags.hasRag || state.flags.lensClean ? 'Rag Hook — empty' : 'Rag Hook — clean Rag';
    case 'bram': return 'Old Bram — talk';
    case 'window': return 'Storm Window — the ship';
    case 'stove': return 'Stove — warm';
    case 'door': return 'Oak Door — the storm';
    default: return id;
  }
}

// What happens when Wren arrives at a hotspot with no item selected.
// Returns { speaker, text, sound } — the dialogue line to show.
export function activateHotspot(state, id) {
  const f = state.flags;
  switch (id) {
    case 'bram': {
      const first = !f.metBram;
      f.metBram = true;
      return { speaker: 'Old Bram', text: bramLine(state), sound: first ? 'talk' : 'talk' };
    }
    case 'keyhook': {
      if (!f.hasKey && !f.chestOpen) {
        f.hasKey = true;
        inventoryAdd(state, 'key');
        playKeyJingle();
        return { speaker: '', text: TAKE_LINES.key, sound: null };
      }
      return { speaker: '', text: LOOK_LINES.keyhook(state), sound: null };
    }
    case 'chest': {
      if (!f.chestOpen) {
        return { speaker: '', text: LOOK_LINES.chest(state), sound: null };
      }
      if (!f.hasFlint) {
        f.hasFlint = true;
        inventoryAdd(state, 'flint');
        playPickup();
        return { speaker: '', text: TAKE_LINES.flint, sound: null };
      }
      return { speaker: '', text: LOOK_LINES.chest(state), sound: null };
    }
    case 'workbench': {
      if (!f.hasOil && !f.lampOiled) {
        f.hasOil = true;
        inventoryAdd(state, 'oil');
        playPickup();
        return { speaker: '', text: TAKE_LINES.oil, sound: null };
      }
      return { speaker: '', text: LOOK_LINES.workbench(state), sound: null };
    }
    case 'raghook': {
      if (!f.hasRag && !f.lensClean) {
        f.hasRag = true;
        inventoryAdd(state, 'rag');
        playPickup();
        return { speaker: '', text: TAKE_LINES.rag, sound: null };
      }
      return { speaker: '', text: LOOK_LINES.raghook(state), sound: null };
    }
    case 'window': {
      playGull();
      return { speaker: 'Gull', text: gullLine(state), sound: null };
    }
    case 'lamp': {
      if (!f.lampOiled) return { speaker: '', text: LOOK_LINES.lamp(state), sound: null };
      if (!f.lampLit) return { speaker: '', text: 'The lamp is oiled. It needs a spark — use the Flint on it.', sound: null };
      if (!f.lensClean) return { speaker: '', text: 'The lamp burns, but the beam is dim. The lens is sooty — use the Rag on it.', sound: null };
      return { speaker: '', text: LOOK_LINES.lamp(state), sound: null };
    }
    case 'stove':
      return { speaker: '', text: LOOK_LINES.stove(state), sound: null };
    case 'door':
      return { speaker: '', text: LOOK_LINES.door(state), sound: null };
    default:
      return { speaker: '', text: '', sound: null };
  }
}

// What happens when an inventory item is used on a hotspot.
// Returns { speaker, text, ok } — ok is true when the puzzle advanced.
export function useItemOn(state, item, hotspotId) {
  const f = state.flags;
  const fail = () => { playError(); return { speaker: '', text: WRONG_USE[hotspotId] || 'That does nothing here.', ok: false }; };

  if (hotspotId === 'chest' && item === 'key') {
    if (f.chestOpen) return fail();
    f.chestOpen = true;
    inventoryRemove(state, 'key');
    playCreak();
    return { speaker: 'Old Bram', text: 'That\'s it — the chest! The flint is inside, lad.', ok: true };
  }
  if (hotspotId === 'lamp' && item === 'oil') {
    if (f.lampOiled) return fail();
    f.lampOiled = true;
    inventoryRemove(state, 'oil');
    playPickup();
    return { speaker: '', text: 'You pour the oil into the lamp. It glugs, dark and ready.', ok: true };
  }
  if (hotspotId === 'lamp' && item === 'flint') {
    if (!f.lampOiled) return { speaker: '', text: 'No oil in the lamp yet — a spark would catch nothing. Oil first.', ok: false };
    if (f.lampLit) return fail();
    f.lampLit = true;
    playSpark();
    setTimeout(() => { playWhoosh(); playLampHum(); }, 250);
    return { speaker: 'Old Bram', text: 'There she burns, lad — now clean that lens!', ok: true };
  }
  if (hotspotId === 'lamp' && item === 'rag') {
    if (!f.lampLit) return { speaker: '', text: 'The lamp is still dark — nothing to clean yet. Light it first.', ok: false };
    if (f.lensClean) return fail();
    f.lensClean = true;
    f.won = true;
    inventoryRemove(state, 'rag');
    playWin();
    return { speaker: '', text: WIN_LINE, ok: true, win: true };
  }
  if (hotspotId === 'bram' && item) {
    return { speaker: 'Old Bram', text: bramHint(state), ok: false };
  }
  return fail();
}

// The ship creeps toward the rocks as the timer runs; it never sinks the player.
export function tickShip(state, dt) {
  state.elapsed += dt;
  state.shipProgress = Math.min(1, state.elapsed / 420);
}

export function isWon(state) { return state.flags.won; }
