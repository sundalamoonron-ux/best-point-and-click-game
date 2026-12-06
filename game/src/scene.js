// The painter: every pixel of Gull Rock is drawn here, in code, on one canvas.
// The scene is a stormy night on a rock: the lighthouse is the focal point, the sea is
// the danger, the keeper and his cat are the silhouettes the eye reads first.

import { DIALOGUE, FIELD, GROUND_Y, HOTSPOTS, INVENTORY, KEEPER, PALETTE, FONT, UI_FONT } from './config.js';

/** A small seeded generator, so stars, rain and waves sit in the same place every load. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(20261207);
const STARS = Array.from({ length: 90 }, () => ({ x: rng() * FIELD.width, y: rng() * 300, r: 0.6 + rng() * 1.4, tw: rng() * Math.PI * 2 }));
const RAIN = Array.from({ length: 70 }, () => ({ x: rng() * FIELD.width, y: rng() * FIELD.height, len: 10 + rng() * 14, speed: 420 + rng() * 260 }));
const WAVES = Array.from({ length: 26 }, () => ({ x: rng() * FIELD.width, y: 440 + rng() * 110, len: 40 + rng() * 90, phase: rng() * Math.PI * 2 }));

/** Split `text` into lines that fit `maxWidth` in the canvas's current font. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line !== '') lines.push(line);
  return lines;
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

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 440);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.6, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 440);
  // Stars, twinkling slowly.
  for (const s of STARS) {
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 0.8 + s.tw);
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, high over the sea.
  ctx.fillStyle = PALETTE.moonGlow;
  ctx.beginPath(); ctx.arc(180, 92, 64, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath(); ctx.arc(180, 92, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190, 180, 150, 0.5)';
  ctx.beginPath(); ctx.arc(168, 84, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(192, 102, 5, 0, Math.PI * 2); ctx.fill();
  // Storm clouds, drifting.
  ctx.fillStyle = 'rgba(8, 10, 22, 0.85)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 340 + t * 12) % (FIELD.width + 360)) - 180;
    const cy = 40 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 190, 30, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 90, cy + 12, 130, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rain, falling slantwise.
  ctx.strokeStyle = 'rgba(160, 190, 220, 0.28)';
  ctx.lineWidth = 1;
  for (const drop of RAIN) {
    const y = ((drop.y + t * drop.speed) % 620);
    ctx.beginPath();
    ctx.moveTo(drop.x, y);
    ctx.lineTo(drop.x - 6, y + drop.len);
    ctx.stroke();
  }
}

function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 430, 0, 610);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = g;
  ctx.fillRect(0, 430, FIELD.width, 180);
  // The freighter, far out, turning for the point.
  ctx.fillStyle = '#0a0f1c';
  ctx.fillRect(1050, 452, 150, 26);
  ctx.fillRect(1090, 432, 26, 20);
  ctx.fillRect(1130, 440, 14, 12);
  ctx.fillStyle = PALETTE.windowWarm;
  ctx.fillRect(1062, 460, 4, 4);
  ctx.fillRect(1096, 438, 4, 4);
  ctx.fillRect(1180, 460, 4, 4);
  // Wave crests, breathing with the storm.
  ctx.strokeStyle = PALETTE.foam;
  ctx.lineWidth = 1.5;
  for (const w of WAVES) {
    const bob = Math.sin(t * 1.3 + w.phase) * 3;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(w.x, w.y + bob);
    ctx.quadraticCurveTo(w.x + w.len / 2, w.y + bob - 6, w.x + w.len, w.y + bob);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawRocks(ctx) {
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, 610);
  ctx.lineTo(0, 540); ctx.lineTo(120, 512); ctx.lineTo(260, 548); ctx.lineTo(420, 516);
  ctx.lineTo(560, 552); ctx.lineTo(700, 520); ctx.lineTo(860, 556); ctx.lineTo(1020, 522);
  ctx.lineTo(1150, 550); ctx.lineTo(1280, 518); ctx.lineTo(1280, 610);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.rockEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 540); ctx.lineTo(120, 512); ctx.lineTo(260, 548); ctx.lineTo(420, 516);
  ctx.lineTo(560, 552); ctx.lineTo(700, 520); ctx.lineTo(860, 556); ctx.lineTo(1020, 522);
  ctx.lineTo(1150, 550); ctx.lineTo(1280, 518);
  ctx.stroke();
}

function drawCottage(ctx) {
  // The keeper's cottage, door shut against the storm, one warm window.
  ctx.fillStyle = PALETTE.cottage;
  ctx.fillRect(70, 430, 250, 120);
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(50, 432); ctx.lineTo(195, 372); ctx.lineTo(340, 432); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.windowWarm;
  ctx.fillRect(96, 462, 44, 44);
  ctx.strokeStyle = PALETTE.towerDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(96, 462, 44, 44);
  ctx.beginPath(); ctx.moveTo(118, 462); ctx.lineTo(118, 506); ctx.moveTo(96, 484); ctx.lineTo(140, 484); ctx.stroke();
  // The door the keeper walked out of.
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(196, 452, 62, 98);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(248, 502, 4, 0, Math.PI * 2); ctx.fill();
}

function drawLighthouse(ctx, state, t) {
  const lit = state.lampLit;
  // The tower: white with red bands, tapering to the gallery.
  ctx.fillStyle = PALETTE.towerWhite;
  ctx.beginPath();
  ctx.moveTo(892, 552); ctx.lineTo(916, 196); ctx.lineTo(984, 196); ctx.lineTo(1008, 552);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerRed;
  ctx.beginPath();
  ctx.moveTo(902, 470); ctx.lineTo(998, 470); ctx.lineTo(1002, 512); ctx.lineTo(898, 512); ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(910, 300); ctx.lineTo(990, 300); ctx.lineTo(993, 340); ctx.lineTo(907, 340); ctx.closePath();
  ctx.fill();
  // The gallery railing under the lamp room.
  ctx.strokeStyle = PALETTE.towerDark;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(896, 196); ctx.lineTo(1004, 196); ctx.stroke();
  for (let x = 906; x <= 994; x += 14) {
    ctx.beginPath(); ctx.moveTo(x, 196); ctx.lineTo(x, 176); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(900, 176); ctx.lineTo(1000, 176); ctx.stroke();
  // The lamp room: glass, and inside it the great lamp.
  ctx.fillStyle = lit ? PALETTE.lampLit : PALETTE.lampGlass;
  ctx.fillRect(908, 108, 84, 68);
  ctx.strokeStyle = PALETTE.towerDark;
  ctx.lineWidth = 5;
  ctx.strokeRect(908, 108, 84, 68);
  ctx.beginPath(); ctx.moveTo(950, 108); ctx.lineTo(950, 176); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(908, 142); ctx.lineTo(992, 142); ctx.stroke();
  // The lamp itself: a bright heart when lit, a cold wick when dark.
  if (lit) {
    ctx.fillStyle = 'rgba(255, 217, 122, 0.5)';
    ctx.beginPath(); ctx.arc(950, 142, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(950, 142, 16, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(942, 132, 16, 20);
  }
  // The cap and the lightning rod.
  ctx.fillStyle = PALETTE.towerDark;
  ctx.beginPath();
  ctx.moveTo(896, 108); ctx.lineTo(950, 78); ctx.lineTo(1004, 108); ctx.closePath();
  ctx.fill();
  ctx.beginPath(); ctx.moveTo(950, 78); ctx.lineTo(950, 58); ctx.stroke();
  // The beam, sweeping the sea when the lamp is lit.
  if (lit) {
    const angle = 0.5 + 0.35 * Math.sin(t * 0.5);
    ctx.save();
    ctx.translate(950, 142);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255, 217, 122, 0.55)');
    beam.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(560, -90);
    ctx.lineTo(560, 90);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // The fuse box, bolted to the tower's foot.
  ctx.fillStyle = PALETTE.fuseGrey;
  roundRect(ctx, 812, 452, 76, 86, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.towerDark;
  ctx.lineWidth = 3;
  roundRect(ctx, 812, 452, 76, 86, 6);
  ctx.stroke();
  ctx.fillStyle = state.fuseFixed ? '#7fd08a' : PALETTE.danger;
  ctx.beginPath(); ctx.arc(850, 478, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `11px ${UI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(state.fuseUnlocked ? 'FUSE' : 'LOCKED', 850, 512);
  ctx.fillText('BOX', 850, 526);
}

function drawCat(ctx, state, t) {
  // Mackerel, black as the rock, tail swaying, eyes on the keeper.
  const tail = Math.sin(t * 1.8) * 6;
  ctx.fillStyle = PALETTE.catBlack;
  ctx.beginPath(); // body
  ctx.ellipse(726, 548, 34, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); // head
  ctx.arc(756, 524, 17, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); // ears
  ctx.moveTo(744, 512); ctx.lineTo(740, 496); ctx.lineTo(754, 506); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(762, 508); ctx.lineTo(770, 494); ctx.lineTo(772, 510); ctx.closePath(); ctx.fill();
  ctx.beginPath(); // tail
  ctx.moveTo(694, 556);
  ctx.quadraticCurveTo(668, 540 + tail, 676, 508 + tail);
  ctx.lineWidth = 7; ctx.strokeStyle = PALETTE.catBlack; ctx.stroke();
  // Eyes, green in the dark.
  ctx.fillStyle = PALETTE.catEye;
  ctx.beginPath(); ctx.arc(751, 522, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(761, 522, 3, 0, Math.PI * 2); ctx.fill();
  // The barrel the cat claims as a throne.
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(688, 566, 76, 10);
}

function drawKeeper(ctx, state, t) {
  // The old keeper in his yellow oilskin, lantern in hand, walking the rock.
  const x = state.keeperX;
  const bob = state.walking ? Math.sin(t * 10) * 2 : Math.sin(t * 1.5) * 0.8;
  const y = GROUND_Y + bob;
  // Lantern glow.
  ctx.fillStyle = PALETTE.lanternGlow;
  ctx.beginPath(); ctx.arc(x + 34 * state.facing, y - 52, 44, 0, Math.PI * 2); ctx.fill();
  // Coat.
  ctx.fillStyle = PALETTE.keeperCoat;
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x - 14, y - 62);
  ctx.lineTo(x + 14, y - 62);
  ctx.lineTo(x + 20, y);
  ctx.closePath();
  ctx.fill();
  // Head and sou'wester hat.
  ctx.fillStyle = PALETTE.keeperSkin;
  ctx.beginPath(); ctx.arc(x, y - 74, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.keeperHat;
  ctx.beginPath(); ctx.arc(x, y - 80, 14, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 18, y - 82, 36, 5);
  // Beard.
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath(); ctx.moveTo(x - 8, y - 66); ctx.lineTo(x + 8, y - 66); ctx.lineTo(x, y - 54); ctx.closePath(); ctx.fill();
  // The lantern, swinging from his hand.
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 18 * state.facing, y - 58); ctx.lineTo(x + 34 * state.facing, y - 52); ctx.stroke();
  ctx.fillStyle = PALETTE.windowWarm;
  ctx.fillRect(x + 30 * state.facing - 5, y - 52, 10, 14);
  ctx.strokeStyle = PALETTE.towerDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 30 * state.facing - 5, y - 52, 10, 14);
  // Boots, mid-stride when walking.
  ctx.fillStyle = '#2c2118';
  const stride = state.walking ? Math.sin(t * 10) * 7 : 0;
  ctx.fillRect(x - 14 + stride, y - 6, 12, 6);
  ctx.fillRect(x + 2 - stride, y - 6, 12, 6);
}

function drawHotspotMarkers(ctx, state, t, hoverId) {
  for (const hotspot of Object.values(HOTSPOTS)) {
    const cx = hotspot.x + hotspot.width / 2;
    const cy = hotspot.y + hotspot.height / 2;
    const pulse = 1 + 0.12 * Math.sin(t * 2.4);
    const hovered = hoverId === hotspot.id;
    ctx.save();
    ctx.strokeStyle = hovered ? PALETTE.gold : 'rgba(242, 234, 216, 0.75)';
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, (hotspot.width / 2 + 12) * pulse, (hotspot.height / 2 + 10) * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // A small label above the ring, so the three usable spots read at a glance.
    ctx.font = `bold 13px ${UI_FONT}`;
    ctx.textAlign = 'center';
    const label = hotspot.name;
    const lw = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(10, 14, 26, 0.8)';
    roundRect(ctx, cx - lw / 2, hotspot.y - 26, lw, 20, 9);
    ctx.fill();
    ctx.fillStyle = hovered ? PALETTE.gold : PALETTE.text;
    ctx.fillText(label, cx, hotspot.y - 12);
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(10, 14, 26, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, 34);
  ctx.font = `bold 15px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('THE LAST LIGHT OF GULL ROCK', 24, 22);
  ctx.font = `13px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.text;
  const objective = state.won
    ? 'The freighter is safe. Gull Rock shines again.'
    : `Light the lamp before midnight — ${state.minutesLeft} minutes left.`;
  ctx.textAlign = 'right';
  ctx.fillText(objective, FIELD.width - 24, 22);
  ctx.textAlign = 'left';
}

function drawDialogueBar(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, DIALOGUE.x, DIALOGUE.y, DIALOGUE.width, DIALOGUE.height, 8);
  ctx.stroke();
  const { speaker, text } = state.dialogue;
  ctx.font = `bold 14px ${UI_FONT}`;
  ctx.fillStyle = speaker === 'Mackerel' ? PALETTE.catEye : PALETTE.gold;
  ctx.textAlign = 'left';
  ctx.fillText(speaker === '' ? '' : `${speaker}:`, DIALOGUE.x + 16, DIALOGUE.y + 22);
  ctx.font = `italic 15px ${FONT}`;
  ctx.fillStyle = PALETTE.text;
  const lines = wrapText(ctx, text, DIALOGUE.width - 150);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, DIALOGUE.x + 118, DIALOGUE.y + 22 + i * 19);
  });
  // The hint line, small, under the dialogue.
  ctx.font = `12px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(state.hint, DIALOGUE.x + 16, DIALOGUE.y + 46);
}

function drawInventoryIcon(ctx, itemId, x, y, size) {
  if (itemId === 'key') {
    ctx.strokeStyle = '#d8b45a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x + 12, y + size / 2, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 20, y + size / 2); ctx.lineTo(x + size - 4, y + size / 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + size - 10, y + size / 2); ctx.lineTo(x + size - 10, y + size / 2 + 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + size - 5, y + size / 2); ctx.lineTo(x + size - 5, y + size / 2 + 7); ctx.stroke();
  } else {
    // The oil can: a squat can with a spout.
    ctx.fillStyle = '#8a94a6';
    roundRect(ctx, x + 6, y + 10, size - 16, size - 14, 4);
    ctx.fill();
    ctx.fillStyle = '#6b7280';
    ctx.fillRect(x + size - 12, y + 4, 8, 12);
    ctx.beginPath(); ctx.moveTo(x + size - 12, y + 8); ctx.lineTo(x + size - 2, y + 2); ctx.lineTo(x + size - 2, y + 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8b45a';
    ctx.fillRect(x + 12, y + 2, 10, 6);
  }
}

function drawInventory(ctx, state, hoverItem) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.width, INVENTORY.height, 8);
  ctx.stroke();
  ctx.font = `bold 12px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', INVENTORY.x + 14, INVENTORY.y + 23);
  const items = [
    { id: 'key', name: 'Brass Key' },
    { id: 'oil', name: state.lampOiled ? 'Oil Can (empty)' : 'Oil Can' },
  ];
  items.forEach((item, i) => {
    const x = INVENTORY.x + 120 + i * 220;
    const y = INVENTORY.y + 3;
    const selected = state.selectedItem === item.id;
    const hovered = hoverItem === item.id;
    ctx.fillStyle = selected ? 'rgba(201, 162, 39, 0.35)' : hovered ? 'rgba(242, 234, 216, 0.12)' : 'rgba(242, 234, 216, 0.06)';
    roundRect(ctx, x, y, 200, 30, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(242, 234, 216, 0.25)';
    ctx.lineWidth = selected ? 2 : 1;
    roundRect(ctx, x, y, 200, 30, 6);
    ctx.stroke();
    drawInventoryIcon(ctx, item.id, x + 6, y + 1, 28);
    ctx.font = `13px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(item.name, x + 44, y + 20);
  });
  ctx.font = `12px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'right';
  ctx.fillText(state.selectedItem ? 'Now click a glowing ring to use it.' : 'Click an item to pick it up, click again to put it down.', INVENTORY.x + INVENTORY.width - 14, INVENTORY.y + 23);
  ctx.textAlign = 'left';
}

function drawWinBanner(ctx, state) {
  if (!state.won) return;
  ctx.fillStyle = 'rgba(10, 14, 26, 0.82)';
  roundRect(ctx, 340, 250, 600, 110, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, 340, 250, 600, 110, 12);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('THE LIGHT IS LIT', 640, 296);
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('The freighter passes safe around the point.', 640, 326);
  ctx.font = `13px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`Finished in ${state.stepsDone} steps, with ${state.minutesLeft} minutes to spare. Click anywhere to play again.`, 640, 348);
  ctx.textAlign = 'left';
}

function drawTooltip(ctx, mouse, text) {
  if (!text || !mouse) return;
  ctx.font = `13px ${UI_FONT}`;
  const w = ctx.measureText(text).width + 18;
  const x = Math.min(mouse.x + 16, FIELD.width - w - 8);
  const y = Math.max(mouse.y - 34, 40);
  ctx.fillStyle = 'rgba(10, 14, 26, 0.92)';
  roundRect(ctx, x, y, w, 24, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, 24, 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 9, y + 17);
}

/** Paint one whole frame: sky, sea, rock, lighthouse, cat, keeper, bars and markers. */
export function drawFrame(ctx, state, ui) {
  const t = state.time;
  drawSky(ctx, t);
  drawSea(ctx, t);
  drawRocks(ctx);
  drawCottage(ctx);
  drawLighthouse(ctx, state, t);
  drawCat(ctx, state, t);
  drawKeeper(ctx, state, t);
  drawHotspotMarkers(ctx, state, t, ui.hoverHotspot);
  drawTopBar(ctx, state);
  drawDialogueBar(ctx, state);
  drawInventory(ctx, state, ui.hoverItem);
  drawWinBanner(ctx, state);
  drawTooltip(ctx, ui.mouse, ui.tooltip);
}
