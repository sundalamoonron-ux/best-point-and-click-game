// Input: the mouse is the whole interface. Hovering a hotspot lights its ring and names it;
// clicking one sends the keeper walking there, and the action runs when he arrives.
// Clicking an inventory item picks it up; clicking a hotspot with it uses it there.

import { FIELD, HOTSPOTS, INVENTORY } from './config.js';
import { clickHotspot, useItemOn } from './puzzle.js';

function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/** Which hotspot, if any, is under the logical point (x, y). */
export function hotspotAt(x, y) {
  for (const hotspot of Object.values(HOTSPOTS)) {
    if (inside(x, y, hotspot)) return hotspot;
  }
  return null;
}

/** Which inventory item, if any, is under the logical point (x, y). */
export function itemAt(state, x, y) {
  if (!inside(x, y, INVENTORY)) return null;
  const ids = ['key', 'oil'];
  for (let i = 0; i < ids.length; i += 1) {
    const slot = { x: INVENTORY.x + 120 + i * 220, y: INVENTORY.y + 3, width: 200, height: 30 };
    if (inside(x, y, slot)) return ids[i];
  }
  return null;
}

/** The tooltip line for the current hover: what the ring is, and what the held item would do. */
export function tooltipFor(state, hotspot, itemId) {
  const heldName = state.selectedItem === 'key' ? 'Brass Key' : state.selectedItem === 'oil' ? 'Oil Can' : '';
  if (itemId) {
    if (state.selectedItem) return `Use ${heldName} on the ${itemId === 'key' ? 'Brass Key' : 'Oil Can'}`;
    return `Pick up the ${itemId === 'key' ? 'Brass Key' : 'Oil Can'}`;
  }
  if (hotspot) {
    if (state.selectedItem) return `Use ${heldName} on ${hotspot.name}`;
    return hotspot.name;
  }
  return '';
}

/**
 * Wire the canvas: returns the live ui object scene.js reads (hover, tooltip, mouse).
 * `onWinClick` runs when the player clicks after winning (play again).
 */
export function createInput(canvas, state, onWinClick) {
  const ui = { hoverHotspot: null, hoverItem: null, tooltip: '', mouse: null };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function sendKeeperTo(hotspot, action) {
    state.targetX = hotspot.standX;
    state.walking = true;
    state.facing = hotspot.standX >= state.keeperX ? 1 : -1;
    state.onArrive = action;
    state.hint = `Walking to ${hotspot.name}…`;
  }

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toLogical(event);
    ui.mouse = { x, y };
    const hotspot = hotspotAt(x, y);
    const item = itemAt(state, x, y);
    ui.hoverHotspot = hotspot ? hotspot.id : null;
    ui.hoverItem = item;
    ui.tooltip = tooltipFor(state, hotspot, item);
    canvas.style.cursor = hotspot || item ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    ui.mouse = null;
    ui.hoverHotspot = null;
    ui.hoverItem = null;
    ui.tooltip = '';
    canvas.style.cursor = 'default';
  });

  canvas.addEventListener('click', (event) => {
    const { x, y } = toLogical(event);
    if (state.won) { onWinClick(); return; }
    const item = itemAt(state, x, y);
    if (item) {
      state.selectedItem = state.selectedItem === item ? null : item;
      state.hint = state.selectedItem
        ? `${state.selectedItem === 'key' ? 'Brass Key' : 'Oil Can'} in hand. Click a glowing ring to use it.`
        : 'Put it away. Click a glowing ring to walk there.';
      return;
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot) {
      const held = state.selectedItem;
      sendKeeperTo(hotspot, () => {
        if (held) useItemOn(state, held, hotspot.id);
        else clickHotspot(state, hotspot.id);
        state.selectedItem = null;
        state.hint = 'Click a glowing ring to walk there. Click an inventory item, then a ring, to use it.';
      });
      return;
    }
    // Clicking the bare rock just walks the keeper there; the rock keeps its own counsel.
    state.targetX = Math.max(60, Math.min(FIELD.width - 60, x));
    state.walking = true;
    state.facing = state.targetX >= state.keeperX ? 1 : -1;
    state.onArrive = null;
    state.hint = 'The keeper walks. The storm does not wait.';
  });

  // Arrow keys walk the keeper too, for players who prefer the keyboard.
  window.addEventListener('keydown', (event) => {
    if (state.won) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const dir = event.key === 'ArrowLeft' ? -1 : 1;
      state.targetX = Math.max(60, Math.min(FIELD.width - 60, state.keeperX + dir * 160));
      state.walking = true;
      state.facing = dir;
      state.onArrive = null;
      event.preventDefault();
    }
  });

  return ui;
}
