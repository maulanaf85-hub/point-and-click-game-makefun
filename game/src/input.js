// Mouse and keyboard input: hover labels, click-to-walk, inventory
// selection, Tab cycling and the shortcut keys.
// One job: turn raw events into game intents; main.js owns the effects.

import { HOTSPOT_DEFS, INVENTORY_Y, VIEW_W, VIEW_H } from './config.js';
import { hotspotById, hotspotLabel } from './world.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (VIEW_W / rect.width);
  const y = (event.clientY - rect.top) * (VIEW_H / rect.height);
  return { x, y };
}

// Hotspot under the point, or null. Checks smallest radius first so the
// lamp's big glow never swallows the rag hook beside it.
export function hotspotAt(state, x, y) {
  const sorted = [...HOTSPOT_DEFS].sort((a, b) => a.r - b.r);
  for (const h of sorted) {
    const dx = x - h.x, dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

// Inventory slot (0..3) under the point, or -1.
export function inventorySlotAt(x, y, count) {
  if (y < INVENTORY_Y + 14 || y > INVENTORY_Y + 70) return -1;
  for (let i = 0; i < 4; i++) {
    const sx = 470 + i * 80;
    if (x >= sx && x <= sx + 68) return i < count ? i : -1;
  }
  return -1;
}

export function cursorFor(state, x, y) {
  if (y >= INVENTORY_Y + 14 && y <= INVENTORY_Y + 70) return 'pointer';
  const h = hotspotAt(state, x, y);
  if (!h) return 'default';
  if (h.cursor === 'talk') return 'pointer';
  return 'pointer';
}

export function hoverLabel(state, x, y) {
  const h = hotspotAt(state, x, y);
  if (!h) return null;
  return { text: hotspotLabel(state, h.id), x: h.x, y: h.y - h.r - 14 };
}

// Tab order: left to right across the room.
export function tabOrder() {
  return [...HOTSPOT_DEFS].sort((a, b) => a.x - b.x).map((h) => h.id);
}

export function nextTabId(currentId, backwards) {
  const order = tabOrder();
  let i = currentId ? order.indexOf(currentId) : -1;
  i = backwards ? i - 1 : i + 1;
  if (i < 0) i = order.length - 1;
  if (i >= order.length) i = 0;
  return order[i];
}

export { hotspotById };
