// Every line of dialogue in the game, and how it branches on what the
// player has already done. Old Bram remembers; the gull keeps score too.
// One job: words only — world.js decides when each line is spoken.

export const SPEAKERS = { WREN: 'Wren', BRAM: 'Old Bram', GULL: 'Gull', NARR: '' };

// Bram's greeting branches on the flags the player has set.
export function bramLine(state) {
  if (state.flags.won) return 'Look at her burn, lad. Emberwick shines again — and so do you.';
  if (state.flags.lensClean) return 'That beam could cut the night in half. The ship has turned, praise the light.';
  if (state.flags.lampLit) return 'There she burns, lad — but the beam is weak. The lens is sooty. Clean it with the rag, by the lamp.';
  if (state.flags.lampOiled) return 'Oil is in. Now strike the flint on the lamp — mind your eyebrows.';
  if (state.flags.chestOpen) return 'You found my flint! I hid it from the gull. She steals shiny things, that one.';
  if (state.flags.hasKey) return 'You found my key, eh? It opens the sea chest. The flint sleeps inside.';
  if (state.flags.metBram) return 'The lamp needs three things, lad: oil, flint, and a clean lens. The key hangs by the door.';
  return 'Storm\'s got the lamp, lad. A ship is bearing down on the rocks and I\'m too old to climb. It falls to you now.';
}

export function bramHint(state) {
  if (!state.flags.hasKey && !state.flags.chestOpen) return 'Start with the key by the door, lad. Everything else follows.';
  if (!state.flags.chestOpen) return 'The key opens the sea chest. The flint is inside, if the gull hasn\'t had it.';
  if (!state.flags.hasOil) return 'Oil can\'s on the workbench. The lamp drinks oil, nothing else.';
  if (!state.flags.lampOiled) return 'Pour the oil into the lamp first, then the flint. Order matters, lad.';
  if (!state.flags.lampLit) return 'Strike the flint on the lamp. One good spark and she\'ll catch.';
  if (!state.flags.lensClean) return 'The rag hangs by the lamp. Wipe that lens and let her blaze.';
  return 'She burns bright. Go on — watch the ship turn.';
}

export function gullLine(state) {
  if (state.flags.won) return 'Kree! Kree! (The gull salutes the light. Even she is impressed.)';
  if (state.flags.lampLit) return 'Kree! The gull squints at the lamp. Too bright for thieving now.';
  if (state.flags.chestOpen) return 'Kree! The gull eyes the open chest. No flint left to steal. She looks betrayed.';
  return 'Kree! The gull watches you from the sill, judging your life choices.';
}

// Narrator / Wren lines when a hotspot is examined or used with no item.
export const LOOK_LINES = {
  lamp: (s) => s.flags.lampLit
    ? 'The great lamp burns — but the beam is dim and smeary. The lens needs cleaning.'
    : s.flags.lampOiled
      ? 'The lamp is oiled and waiting. It needs a spark.'
      : 'The great lamp, cold and dark. It needs oil, flint, and a clean lens.',
  chest: (s) => s.flags.chestOpen
    ? 'The sea chest stands open, smelling of salt and old rope.'
    : s.flags.hasKey
      ? 'The sea chest is locked tight. You have the key — use it on the chest.'
      : 'The sea chest is locked tight. The key hangs by the door.',
  workbench: (s) => s.flags.hasOil || s.flags.lampOiled
    ? 'The workbench: wrenches, wicks, and a half-empty tin of lamp oil.'
    : 'The workbench holds the oil can. The lamp will need it.',
  keyhook: (s) => s.flags.hasKey || s.flags.chestOpen
    ? 'An empty hook by the door, still swinging a little.'
    : 'A brass key hangs on the hook by the door.',
  raghook: (s) => s.flags.hasRag || s.flags.lensClean
    ? 'An empty hook where the rag hung.'
    : 'A clean rag hangs by the lamp, waiting for a sooty lens.',
  window: (s) => {
    const near = s.shipProgress > 0.6;
    return near
      ? 'Through the glass: the ship is close to the rocks now. The rain hammers the panes.'
      : 'Through the glass: a ship fights the storm, far off but closing. Rain streaks the panes.';
  },
  stove: () => 'The stove glows low and warm. Bram keeps his tea — and his stories — here.',
  door: () => 'Too wild a night to go out. The storm would take you before the stairs did.',
  bram: (s) => bramLine(s),
};

// Witty refusals for wrong item + hotspot combinations. Never silence.
export const WRONG_USE = {
  lamp: 'The lamp drinks oil, not that.',
  chest: 'That won\'t open the chest. It wants its key.',
  workbench: 'The workbench doesn\'t need that. It needs elbow grease, and you have none to spare.',
  keyhook: 'Nothing to hang there.',
  raghook: 'The rag hook holds rags. This is not a rag.',
  window: 'Throwing things at the storm won\'t help the ship.',
  stove: 'Bram would have words if you put that in his stove.',
  door: 'The door is already shut against the storm.',
  bram: 'Bram raises an eyebrow. "Save it for the lamp, lad."',
};

export const TAKE_LINES = {
  key: 'Taken: the Brass Key. It is warm from the stove\'s heat.',
  oil: 'Taken: the Oil Can. It sloshes, full and ready.',
  flint: 'Taken: the Flint. Cold, grey, and full of sparks.',
  rag: 'Taken: the Rag. Clean, dry, and made for soot.',
};

export const WIN_LINE = 'The beam sweeps the sea — the ship turns away from the rocks! The ship is safe. Emberwick shines again.';
export const INTRO_LINE = 'Storm night at Emberwick Light. The great lamp is dark, and a ship is bearing down on the rocks. Relight the lamp — talk to Old Bram first.';
