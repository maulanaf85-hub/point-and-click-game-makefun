// Sizes, palette and tuning constants for The Last Light of Emberwick.
// One job: every magic number the scene, the walk and the puzzles share.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const FLOOR_Y = 648; // where feet stand
export const INVENTORY_Y = 716; // top of the inventory strip
export const DIALOGUE_Y = 612; // top of the dialogue bar

export const PALETTE = {
  wall: '#2b3a44',
  wallDark: '#1d2830',
  floor: '#4a3423',
  floorDark: '#33241a',
  seaDusk: '#16323e',
  seaDeep: '#0b1c26',
  skyStorm: '#3c5566',
  skyLight: '#7d94a6',
  amber: '#ffb347',
  amberHot: '#ffd27a',
  lampGlow: '#ffcf6e',
  brass: '#c9962e',
  brassDark: '#8a6420',
  redCloak: '#b3372e',
  redCloakDark: '#7e241f',
  cream: '#f2e6c9',
  ink: '#10181d',
  parchment: '#efe3c2',
  parchmentDark: '#d9c69a',
  wood: '#6b4a2f',
  woodDark: '#4c3018',
};

export const TUNING = {
  walkSpeed: 340, // px per second
  walkBob: 4, // px of vertical bob while walking
  typewriterCps: 55, // characters per second
  shipStartX: 1180, // ship far right in the window when the game starts
  shipEndX: 1010, // ship nearest the rocks at the end of the timer
  shipTimerSec: 420, // generous timer: the ship only nears, it never sinks you
  rainDrops: 90,
  grainDots: 900,
};

export const ITEM_DEFS = {
  key: { name: 'Brass Key', short: 'Key', color: '#e8b64c' },
  oil: { name: 'Oil Can', short: 'Oil', color: '#7a7d84' },
  flint: { name: 'Flint', short: 'Flint', color: '#5d6068' },
  rag: { name: 'Rag', short: 'Rag', color: '#cbb98a' },
};

// Hotspot geometry: id, display name, centre, radius, where Wren walks to,
// and what cursor it asks for (look / talk / use / take).
export const HOTSPOT_DEFS = [
  { id: 'lamp', name: 'Great Lamp', x: 905, y: 330, r: 105, walkX: 830, cursor: 'use' },
  { id: 'chest', name: 'Sea Chest', x: 520, y: 585, r: 85, walkX: 520, cursor: 'use' },
  { id: 'workbench', name: 'Workbench', x: 690, y: 600, r: 70, walkX: 690, cursor: 'look' },
  { id: 'keyhook', name: 'Key Hook', x: 168, y: 305, r: 42, walkX: 205, cursor: 'take' },
  { id: 'raghook', name: 'Rag Hook', x: 1092, y: 300, r: 42, walkX: 1055, cursor: 'take' },
  { id: 'bram', name: 'Old Bram', x: 348, y: 545, r: 75, walkX: 430, cursor: 'talk' },
  { id: 'window', name: 'Storm Window', x: 1180, y: 330, r: 110, walkX: 1080, cursor: 'look' },
  { id: 'stove', name: 'Stove', x: 255, y: 570, r: 60, walkX: 300, cursor: 'look' },
  { id: 'door', name: 'Oak Door', x: 78, y: 430, r: 80, walkX: 150, cursor: 'look' },
];
