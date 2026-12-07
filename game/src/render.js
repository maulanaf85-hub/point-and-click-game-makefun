// Everything the player sees: the painted lighthouse room, the characters,
// the hotspots, the inventory strip, the dialogue bar and the screens.
// One job: draw the current state. It never changes the state.

import { VIEW_W, VIEW_H, FLOOR_Y, INVENTORY_Y, DIALOGUE_Y, PALETTE, TUNING, ITEM_DEFS, HOTSPOT_DEFS } from './config.js';
import { hotspotLabel } from './world.js';
import { walkerBob } from './walk.js';

// Deterministic speckles for the painted grain, so screenshots are stable.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const grainRand = mulberry32(20261206);
const GRAIN = [];
for (let i = 0; i < TUNING.grainDots; i++) {
  GRAIN.push({ x: grainRand() * VIEW_W, y: grainRand() * VIEW_H, r: 0.6 + grainRand() * 1.6, a: 0.03 + grainRand() * 0.06 });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

export function drawScene(ctx, state, rt) {
  const f = state.flags;
  drawRoom(ctx, state, rt);
  drawWindow(ctx, state, rt);
  drawDoor(ctx, state);
  drawStove(ctx, state, rt);
  drawChest(ctx, state);
  drawWorkbench(ctx, state);
  drawLamp(ctx, state, rt);
  drawBeam(ctx, state, rt);
  drawHooks(ctx, state);
  drawParticles(ctx, rt);
  drawHotspotHints(ctx, state, rt);
  drawRainOverlay(ctx, rt);
  drawGrain(ctx);
  drawVignette(ctx);
  drawObjective(ctx, state, rt);
  drawInventory(ctx, state, rt);
  drawDialogue(ctx, state, rt);
  // Characters render above the dialogue bar so Wren and Bram stay fully
  // visible while a line is on screen.
  drawBram(ctx, state, rt);
  drawWren(ctx, state, rt);
  if (rt.helpOpen) drawHelp(ctx);
  if (state.screen === 'title') drawTitle(ctx, state, rt);
  if (state.screen === 'pause') drawPause(ctx);
  if (state.screen === 'win') drawWin(ctx, state);
}

// ---- the room ----

function drawRoom(ctx, state, rt) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#31434f');
  wall.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, FLOOR_Y + 4);
  // stone courses
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 90; y < FLOOR_Y; y += 74) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // wooden floor
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW_H);
  floor.addColorStop(0, PALETTE.floor);
  floor.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let x = 40; x < VIEW_W; x += 130) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR_Y); ctx.lineTo(x - 18, VIEW_H); ctx.stroke();
  }
  // warm lamplight wash when the lamp burns
  if (state.flags.lampLit) glow(ctx, 905, 330, 420, 'rgba(255,190,90,0.55)', 0.5);
  // stove warmth
  glow(ctx, 255, 570, 150, 'rgba(255,120,40,0.5)', 0.45);
  // framed sea-chart on the bare wall
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(420, 168, 132, 96);
  ctx.fillStyle = '#d9c69a';
  ctx.fillRect(428, 176, 116, 80);
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(438, 240); ctx.quadraticCurveTo(470, 200, 500, 226); ctx.quadraticCurveTo(520, 244, 536, 214);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(438, 200); ctx.lineTo(536, 200); ctx.moveTo(438, 216); ctx.lineTo(536, 216);
  ctx.stroke();
  ctx.fillStyle = '#8a2a22';
  ellipse(ctx, 516, 196, 4, 4); ctx.fill();
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillStyle = '#5d4a28';
  ctx.fillText('Emberwick Rocks', 442, 250);
  // wall shelf with jars and a coiled rope
  ctx.fillStyle = '#4c3018';
  ctx.fillRect(640, 250, 150, 10);
  ctx.fillStyle = '#7a6a4a';
  ctx.fillRect(662, 224, 18, 26);
  ctx.fillStyle = '#5d6b73';
  ctx.fillRect(690, 218, 20, 32);
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(720, 228, 16, 22);
  ctx.strokeStyle = '#a89468';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(762, 238, 12, 0, Math.PI * 2); ctx.stroke();
}

function drawWindow(ctx, state, rt) {
  const x0 = 1062, y0 = 150, w = 196, h = 430;
  ctx.save();
  // arch frame
  ctx.beginPath();
  ctx.moveTo(x0, y0 + h);
  ctx.lineTo(x0, y0 + 70);
  ctx.quadraticCurveTo(x0 + w / 2, y0 - 55, x0 + w, y0 + 70);
  ctx.lineTo(x0 + w, y0 + h);
  ctx.closePath();
  ctx.clip();
  // storm sky + sea
  const sky = ctx.createLinearGradient(0, y0, 0, y0 + h);
  sky.addColorStop(0, PALETTE.skyStorm);
  sky.addColorStop(0.55, PALETTE.skyLight);
  sky.addColorStop(0.56, PALETTE.seaDusk);
  sky.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = sky;
  ctx.fillRect(x0, y0 - 60, w, h + 60);
  // drifting clouds
  ctx.fillStyle = 'rgba(20,32,42,0.55)';
  for (let i = 0; i < 3; i++) {
    const cx = x0 + ((rt.time * 6 + i * 90) % 260) - 30;
    ellipse(ctx, cx, y0 + 40 + i * 26, 52, 15);
    ctx.fill();
  }
  // sea waves
  ctx.strokeStyle = 'rgba(190,220,230,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = y0 + 300 + i * 28;
    ctx.beginPath();
    for (let x = x0; x <= x0 + w; x += 12) {
      const yy = wy + Math.sin((x + rt.time * 30 + i * 40) / 34) * 5;
      if (x === x0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // rocks
  ctx.fillStyle = '#232a30';
  ctx.beginPath();
  ctx.moveTo(x0 + 118, y0 + h);
  ctx.lineTo(x0 + 132, y0 + h - 52);
  ctx.lineTo(x0 + 168, y0 + h - 30);
  ctx.lineTo(x0 + 196, y0 + h);
  ctx.closePath(); ctx.fill();
  // the ship, creeping toward the rocks
  const shipX = x0 + 150 - state.shipProgress * 120;
  const shipY = y0 + 318 + Math.sin(rt.time * 1.4) * 4;
  ctx.fillStyle = '#141a1e';
  ctx.beginPath();
  ctx.moveTo(shipX - 34, shipY); ctx.lineTo(shipX + 34, shipY);
  ctx.lineTo(shipX + 24, shipY + 16); ctx.lineTo(shipX - 24, shipY + 16);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(shipX - 2, shipY - 52, 4, 52);
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath();
  ctx.moveTo(shipX + 2, shipY - 50); ctx.lineTo(shipX + 2, shipY - 8); ctx.lineTo(shipX + 30, shipY - 8);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // mullions + frame
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x0, y0 + h); ctx.lineTo(x0, y0 + 70);
  ctx.quadraticCurveTo(x0 + w / 2, y0 - 55, x0 + w, y0 + 70);
  ctx.lineTo(x0 + w, y0 + h);
  ctx.closePath(); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x0 + w / 2, y0 + 8); ctx.lineTo(x0 + w / 2, y0 + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x0, y0 + 300); ctx.lineTo(x0 + w, y0 + 300); ctx.stroke();
}

function drawDoor(ctx, state) {
  ctx.fillStyle = '#4a3220';
  roundRect(ctx, 30, 190, 104, 458, 8); ctx.fill();
  ctx.strokeStyle = '#2c1e12'; ctx.lineWidth = 4;
  ctx.strokeRect(44, 210, 76, 200);
  ctx.strokeRect(44, 430, 76, 190);
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 118, 430, 7, 7); ctx.fill();
}

function drawStove(ctx, state, rt) {
  // pipe
  ctx.fillStyle = '#22262a';
  ctx.fillRect(246, 300, 18, 190);
  // body
  ctx.fillStyle = '#2e3438';
  ellipse(ctx, 255, 560, 52, 62); ctx.fill();
  ctx.fillStyle = '#1d2124';
  ellipse(ctx, 255, 596, 52, 20); ctx.fill();
  // fire glow in the door
  const flick = 0.6 + Math.sin(rt.time * 7) * 0.15 + Math.sin(rt.time * 13) * 0.1;
  glow(ctx, 255, 566, 46, 'rgba(255,140,50,0.9)', flick);
  ctx.fillStyle = '#ff9a3c';
  ellipse(ctx, 255, 566, 20, 14); ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ellipse(ctx, 255, 568, 10, 7); ctx.fill();
  // kettle
  ctx.fillStyle = '#3a3f45';
  ellipse(ctx, 255, 500, 26, 12); ctx.fill();
  ctx.fillRect(229, 492, 52, 10);
}

function drawBram(ctx, state, rt) {
  const x = 348, y = 545;
  // stool
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(x - 30, y + 58, 60, 10);
  ctx.fillRect(x - 24, y + 68, 8, 34);
  ctx.fillRect(x + 16, y + 68, 8, 34);
  // robe
  ctx.fillStyle = '#5d6b73';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 62); ctx.quadraticCurveTo(x - 40, y - 10, x - 12, y - 22);
  ctx.lineTo(x + 12, y - 22); ctx.quadraticCurveTo(x + 40, y - 10, x + 34, y + 62);
  ctx.closePath(); ctx.fill();
  // head + white beard
  ctx.fillStyle = '#e8c39a';
  ellipse(ctx, x, y - 38, 17, 19); ctx.fill();
  ctx.fillStyle = '#e9e6dd';
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 34); ctx.quadraticCurveTo(x - 18, y + 2, x, y + 8);
  ctx.quadraticCurveTo(x + 18, y + 2, x + 15, y - 34);
  ctx.closePath(); ctx.fill();
  // hat
  ctx.fillStyle = '#6b4a2f';
  ellipse(ctx, x, y - 52, 22, 7); ctx.fill();
  ctx.fillRect(x - 14, y - 66, 28, 16);
  // eyes
  ctx.fillStyle = '#20262a';
  ellipse(ctx, x - 6, y - 40, 1.8, 2.4); ctx.fill();
  ellipse(ctx, x + 6, y - 40, 1.8, 2.4); ctx.fill();
  // pipe smoke
  ctx.strokeStyle = 'rgba(220,220,220,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 16, y - 8);
  ctx.quadraticCurveTo(x + 26, y - 34, x + 18, y - 58 - Math.sin(rt.time) * 4);
  ctx.stroke();
}

function drawChest(ctx, state) {
  const x = 520, y = 585, open = state.flags.chestOpen;
  ctx.fillStyle = '#5d3f22';
  roundRect(ctx, x - 62, y - 34, 124, 66, 10); ctx.fill();
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(x - 62, y - 6, 124, 12);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 8, y - 40, 16, 14);
  if (open) {
    // open lid
    ctx.fillStyle = '#6b4a2f';
    ctx.save();
    ctx.translate(x - 62, y - 34);
    ctx.rotate(-0.7);
    ctx.fillRect(0, -26, 124, 26);
    ctx.restore();
    ctx.fillStyle = '#2c1e10';
    ctx.fillRect(x - 54, y - 34, 108, 30);
    if (!state.flags.hasFlint) {
      // the flint glints inside
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath();
      ctx.moveTo(x - 8, y - 30); ctx.lineTo(x + 10, y - 30); ctx.lineTo(x + 2, y - 16); ctx.lineTo(x - 12, y - 18);
      ctx.closePath(); ctx.fill();
      glow(ctx, x, y - 24, 26, 'rgba(255,240,180,0.8)', 0.7);
    }
  } else {
    ctx.fillStyle = '#3a2c1c';
    roundRect(ctx, x - 62, y - 60, 124, 30, 12); ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ellipse(ctx, x, y - 34, 9, 11); ctx.fill();
  }
}

function drawWorkbench(ctx, state) {
  const x = 690, y = 600;
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - 70, y - 16, 140, 14);
  ctx.fillStyle = '#4c3018';
  ctx.fillRect(x - 62, y - 2, 10, 48);
  ctx.fillRect(x + 52, y - 2, 10, 48);
  // tools
  ctx.strokeStyle = '#9aa0a8'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 50, y - 22); ctx.lineTo(x - 20, y - 22); ctx.stroke();
  ctx.fillStyle = '#7a7d84';
  ellipse(ctx, x + 30, y - 24, 12, 6); ctx.fill();
  // the oil can, until taken
  if (!state.flags.hasOil && !state.flags.lampOiled) {
    ctx.fillStyle = '#8a8d94';
    roundRect(ctx, x + 8, y - 52, 34, 34, 6); ctx.fill();
    ctx.fillStyle = '#6e7178';
    ctx.fillRect(x + 38, y - 62, 16, 10);
    ctx.beginPath(); ctx.moveTo(x + 54, y - 58); ctx.lineTo(x + 66, y - 44); ctx.lineTo(x + 60, y - 40); ctx.lineTo(x + 48, y - 52); ctx.closePath(); ctx.fill();
    glow(ctx, x + 25, y - 36, 26, 'rgba(255,240,180,0.7)', 0.5);
  }
}

function drawLamp(ctx, state, rt) {
  const x = 905, baseY = FLOOR_Y;
  // brass post
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 8, 430, 16, baseY - 430);
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, x, baseY, 42, 10); ctx.fill();
  ctx.fillRect(x - 14, 418, 28, 16);
  // glass chamber
  const lit = state.flags.lampLit;
  const glass = ctx.createLinearGradient(x - 52, 0, x + 52, 0);
  if (lit) {
    glass.addColorStop(0, 'rgba(255,190,90,0.95)');
    glass.addColorStop(0.5, '#ffe9a8');
    glass.addColorStop(1, 'rgba(255,190,90,0.95)');
  } else {
    glass.addColorStop(0, 'rgba(120,140,150,0.5)');
    glass.addColorStop(0.5, 'rgba(180,200,205,0.55)');
    glass.addColorStop(1, 'rgba(120,140,150,0.5)');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.moveTo(x - 48, 420); ctx.lineTo(x - 40, 280); ctx.lineTo(x + 40, 280); ctx.lineTo(x + 48, 420);
  ctx.closePath(); ctx.fill();
  // soot smears until cleaned
  if (lit && !state.flags.lensClean) {
    ctx.fillStyle = 'rgba(40,36,30,0.55)';
    ctx.beginPath();
    ctx.moveTo(x - 40, 300); ctx.quadraticCurveTo(x - 10, 330, x - 34, 360);
    ctx.quadraticCurveTo(x - 44, 330, x - 40, 300);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 44, 300); ctx.quadraticCurveTo(x + 12, 320, x + 36, 352);
    ctx.quadraticCurveTo(x + 46, 322, x + 44, 300);
    ctx.fill();
  }
  // flame
  if (lit) {
    const fl = 1 + Math.sin(rt.time * 9) * 0.12;
    glow(ctx, x, 350, 150 * fl, 'rgba(255,190,90,0.9)', 0.85);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(x, 300 - 18 * fl);
    ctx.quadraticCurveTo(x + 16, 340, x, 392);
    ctx.quadraticCurveTo(x - 16, 340, x, 300 - 18 * fl);
    ctx.fill();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(x, 330);
    ctx.quadraticCurveTo(x + 10, 360, x, 388);
    ctx.quadraticCurveTo(x - 10, 360, x, 330);
    ctx.fill();
  }
  // cap + finial
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(x - 52, 282); ctx.lineTo(x + 52, 282); ctx.lineTo(x + 34, 252); ctx.lineTo(x - 34, 252);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, x, 248, 8, 10); ctx.fill();
}

function drawBeam(ctx, state, rt) {
  if (!state.flags.lensClean) return;
  // The clean lens throws a wide beam from the lamp across the room and
  // out over the sea, sweeping slowly so it crosses the ship.
  const ang = 0.3 + Math.sin(rt.time * 0.5) * 0.3;
  ctx.save();
  ctx.translate(905, 330);
  ctx.rotate(ang);
  const beam = ctx.createLinearGradient(0, 0, 760, 0);
  beam.addColorStop(0, 'rgba(255,222,140,0.65)');
  beam.addColorStop(1, 'rgba(255,222,140,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -16); ctx.lineTo(760, -130); ctx.lineTo(760, 130); ctx.lineTo(0, 16);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawHooks(ctx, state) {
  // key hook by the door
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(168, 280); ctx.lineTo(168, 300); ctx.stroke();
  if (!state.flags.hasKey && !state.flags.chestOpen) {
    ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(168, 316, 12, Math.PI * 0.15, Math.PI * 1.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(168, 336, 7, 0, Math.PI * 2); ctx.stroke();
    glow(ctx, 168, 322, 30, 'rgba(255,220,120,0.8)', 0.5);
  }
  // rag hook by the lamp
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1092, 278); ctx.lineTo(1092, 298); ctx.stroke();
  if (!state.flags.hasRag && !state.flags.lensClean) {
    ctx.fillStyle = '#d9c69a';
    ctx.beginPath();
    ctx.moveTo(1078, 300); ctx.lineTo(1106, 300); ctx.lineTo(1100, 336); ctx.lineTo(1084, 336);
    ctx.closePath(); ctx.fill();
    glow(ctx, 1092, 318, 26, 'rgba(255,240,200,0.6)', 0.45);
  }
}

function drawWren(ctx, state, rt) {
  const w = rt.walker;
  const x = w.x, bob = walkerBob(w);
  const y = FLOOR_Y + bob;
  const dir = w.facing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 2, 26, 6); ctx.fill();
  // cloak
  ctx.fillStyle = PALETTE.redCloak;
  ctx.beginPath();
  ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-26, -58, -8, -72);
  ctx.lineTo(8, -72); ctx.quadraticCurveTo(26, -58, 22, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.redCloakDark;
  ctx.beginPath();
  ctx.moveTo(-22, 0); ctx.lineTo(-14, -46); ctx.lineTo(-6, 0);
  ctx.closePath(); ctx.fill();
  // hood + face
  ctx.fillStyle = PALETTE.redCloak;
  ellipse(ctx, 2, -80, 17, 18); ctx.fill();
  ctx.fillStyle = '#f0c8a0';
  ellipse(ctx, 8, -78, 10, 11); ctx.fill();
  // hair
  ctx.fillStyle = '#7a4a22';
  ctx.beginPath(); ctx.arc(6, -86, 11, Math.PI, Math.PI * 2); ctx.fill();
  // eye
  ctx.fillStyle = '#20262a';
  ellipse(ctx, 11, -79, 1.6, 2.2); ctx.fill();
  // little satchel
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(-24, -40, 12, 16);
  // feet
  const step = w.targetX === null ? 0 : Math.sin(w.bobPhase) * 5;
  ctx.fillStyle = '#2c1e12';
  ellipse(ctx, -8 + step, -1, 7, 4); ctx.fill();
  ellipse(ctx, 9 - step, -1, 7, 4); ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, rt) {
  if (!rt.particles) return;
  for (const p of rt.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ellipse(ctx, p.x, p.y, p.r, p.r); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHotspotHints(ctx, state, rt) {
  const focusId = rt.focusId;
  const hoverId = rt.hoverId;
  const show = new Set();
  if (hoverId) show.add(hoverId);
  if (focusId) show.add(focusId);
  for (const h of HOTSPOT_DEFS) {
    if (!show.has(h.id)) continue;
    const active = h.id === hoverId;
    ctx.save();
    ctx.strokeStyle = active ? 'rgba(255,205,110,0.95)' : 'rgba(255,205,110,0.55)';
    ctx.lineWidth = active ? 3.5 : 2;
    ctx.setLineDash([10, 7]);
    ellipse(ctx, h.x, h.y, h.r, h.r * 0.78);
    ctx.stroke();
    ctx.restore();
    // label
    ctx.font = '600 17px Georgia, serif';
    const label = hotspotLabel(state, h.id);
    const tw = ctx.measureText(label).width;
    const lx = Math.max(8, Math.min(VIEW_W - tw - 28, h.x - tw / 2));
    const ly = h.y - h.r - 30;
    ctx.fillStyle = 'rgba(16,24,29,0.85)';
    roundRect(ctx, lx - 10, ly - 20, tw + 20, 28, 8); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, lx, ly + 1);
  }
}

function drawRainOverlay(ctx, rt) {
  // rain streaks across the window
  ctx.save();
  ctx.beginPath();
  ctx.rect(1062, 150, 196, 430);
  ctx.clip();
  ctx.strokeStyle = 'rgba(200,220,235,0.5)';
  ctx.lineWidth = 1.5;
  for (const d of rt.rain) {
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - 4, d.y + 16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGrain(ctx) {
  ctx.fillStyle = '#ffffff';
  for (const g of GRAIN) {
    ctx.globalAlpha = g.a;
    ctx.fillRect(g.x, g.y, g.r, g.r);
  }
  ctx.globalAlpha = 1;
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(640, 400, 320, 640, 400, 900);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawObjective(ctx, state, rt) {
  if (state.screen !== 'play' || rt.dialogue) return;
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = 'rgba(240,230,200,0.75)';
  ctx.textAlign = 'center';
  const done = state.flags.won ? 'The ship is safe. Emberwick shines again.'
    : !state.flags.metBram ? 'Talk to Old Bram — he knows what the lamp needs.'
    : !state.flags.chestOpen ? 'Find the key, open the sea chest.'
    : !state.flags.lampOiled ? 'Take the oil from the workbench.'
    : !state.flags.lampLit ? 'Oil the lamp, then strike the flint on it.'
    : !state.flags.lensClean ? 'Clean the lens with the rag.'
    : 'The light is lit. Watch the ship turn.';
  ctx.fillText(done, 640, 34);
  ctx.textAlign = 'left';
}

function drawInventory(ctx, state, rt) {
  ctx.fillStyle = 'rgba(20,16,10,0.88)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, VIEW_H - INVENTORY_Y);
  ctx.strokeStyle = 'rgba(255,205,110,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, INVENTORY_Y); ctx.lineTo(VIEW_W, INVENTORY_Y); ctx.stroke();
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = '#cbb98a';
  ctx.fillText('Satchel', 24, INVENTORY_Y + 44);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(203,185,138,0.7)';
  ctx.fillText('click an item, then click where to use it  ·  1–4 select  ·  M mute  ·  H help', 24, INVENTORY_Y + 66);
  for (let i = 0; i < 4; i++) {
    const sx = 470 + i * 80, sy = INVENTORY_Y + 12;
    const item = state.inventory[i];
    const selected = rt.selectedItem && item === rt.selectedItem;
    ctx.fillStyle = selected ? 'rgba(255,190,90,0.28)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, sx, sy, 68, 58, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#ffcd6e' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, sx, sy, 68, 58, 8); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, sx + 34, sy + 26);
      ctx.font = '12px Georgia, serif';
      ctx.fillStyle = '#efe3c2';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[item].short, sx + 34, sy + 52);
      ctx.textAlign = 'left';
    }
  }
  // mute + help buttons, right side
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#cbb98a';
  ctx.fillText(rt.muted ? 'Sound: off (M)' : 'Sound: on (M)', 1120, INVENTORY_Y + 44);
}

export function drawItemIcon(ctx, item, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (item === 'key') {
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-6, 0, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(18, 0); ctx.moveTo(13, 0); ctx.lineTo(13, 6); ctx.moveTo(18, 0); ctx.lineTo(18, 6); ctx.stroke();
  } else if (item === 'oil') {
    ctx.fillStyle = '#9aa0a8';
    roundRect(ctx, -12, -8, 24, 18, 4); ctx.fill();
    ctx.fillStyle = '#6e7178';
    ctx.beginPath(); ctx.moveTo(12, -4); ctx.lineTo(20, -10); ctx.lineTo(20, -2); ctx.closePath(); ctx.fill();
  } else if (item === 'flint') {
    ctx.fillStyle = '#7d818a';
    ctx.beginPath();
    ctx.moveTo(-12, 6); ctx.lineTo(-4, -10); ctx.lineTo(12, -4); ctx.lineTo(6, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(2, -2); ctx.lineTo(-2, 2); ctx.closePath(); ctx.fill();
  } else if (item === 'rag') {
    ctx.fillStyle = '#d9c69a';
    ctx.beginPath();
    ctx.moveTo(-14, -8); ctx.lineTo(12, -10); ctx.lineTo(14, 8); ctx.lineTo(-10, 10);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a89468'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, -2); ctx.stroke();
  }
  ctx.restore();
}

function drawDialogue(ctx, state, rt) {
  const d = rt.dialogue;
  if (!d) return;
  const y = DIALOGUE_Y;
  ctx.fillStyle = 'rgba(24,20,14,0.92)';
  roundRect(ctx, 90, y, VIEW_W - 180, 96, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,110,0.5)';
  ctx.lineWidth = 2;
  roundRect(ctx, 90, y, VIEW_W - 180, 96, 12); ctx.stroke();
  if (d.speaker) {
    ctx.font = '700 16px Georgia, serif';
    ctx.fillStyle = '#ffcd6e';
    ctx.fillText(d.speaker, 116, y + 28);
  }
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = PALETTE.parchment;
  const shown = d.text.slice(0, d.shownChars);
  wrapText(ctx, shown, 116, y + (d.speaker ? 54 : 40), VIEW_W - 232, 24);
  if (d.shownChars < d.text.length) {
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(239,227,194,0.6)';
    ctx.fillText('click to finish…', VIEW_W - 210, y + 82);
  } else {
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(239,227,194,0.6)';
    ctx.fillText('click to continue…', VIEW_W - 216, y + 82);
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lh;
    } else line = test;
  }
  ctx.fillText(line, x, yy);
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(10,16,20,0.88)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('How to play', 640, 150);
  ctx.font = '19px Georgia, serif';
  const lines = [
    'Click a glowing hotspot — Wren walks there and acts.',
    'Click an item in your satchel, then click where to use it.',
    'Tab cycles hotspots · Enter uses the focused one.',
    '1–4 select a satchel item · M mutes the sound · Esc pauses.',
    'Relight the great lamp before the ship reaches the rocks.',
    '',
    'Press H or Esc to close this help.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 640, 210 + i * 34));
  ctx.textAlign = 'left';
}

function drawTitle(ctx, state, rt) {
  ctx.fillStyle = 'rgba(8,16,20,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcd6e';
  ctx.font = '700 58px Georgia, serif';
  ctx.fillText('The Last Light', 640, 250);
  ctx.fillText('of Emberwick', 640, 318);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A point-and-click puzzle in one stormy lighthouse room.', 640, 368);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,194,0.85)';
  ctx.fillText('The lamp is dark. A ship is bearing down on the rocks.', 640, 408);
  ctx.fillText('Talk to Old Bram. Find oil, flint, and a clean lens.', 640, 438);
  const pulse = 0.65 + Math.sin(rt.time * 3) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText('— Click to begin —', 640, 520);
  ctx.globalAlpha = 1;
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,194,0.7)';
  ctx.fillText('Mouse + keyboard  ·  Tab cycles hotspots  ·  H for help  ·  M to mute', 640, 580);
  ctx.textAlign = 'left';
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(8,14,18,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText('Paused', 640, 360);
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Press Esc or click to carry on.', 640, 410);
  ctx.textAlign = 'left';
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(8,16,20,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(24,20,14,0.94)';
  roundRect(ctx, 290, 190, 700, 330, 16); ctx.fill();
  ctx.strokeStyle = '#ffcd6e';
  ctx.lineWidth = 3;
  roundRect(ctx, 290, 190, 700, 330, 16); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcd6e';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('The ship is safe!', 640, 270);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('The beam sweeps the sea and the ship turns away.', 640, 318);
  ctx.fillText('Emberwick shines again — thanks to you, keeper.', 640, 350);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,194,0.85)';
  const mins = Math.floor(state.elapsed / 60);
  const secs = Math.floor(state.elapsed % 60).toString().padStart(2, '0');
  ctx.fillText(`Time ${mins}:${secs}  ·  ${state.clicks} clicks`, 640, 408);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText('Press R to play again', 640, 462);
  ctx.textAlign = 'left';
}
