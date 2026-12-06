// Boot and the one loop: the keeper walks in fixed 1/60 s steps, the sea and the rain move
// with the clock, and the renderer paints what is there.
//
// ?shot=start|mid|end stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot. Without it, the game plays from the title line.

import { FIELD, KEEPER, STEP } from './config.js';
import { createInput } from './input.js';
import { drawFrame } from './scene.js';
import { stageShot } from './shots.js';
import { createState } from './state.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const state = createState();

/** Fit the fixed 1280x720 field to the window, letterboxed, without stretching it. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

/** Advance the keeper one fixed step toward his target; run the queued action on arrival. */
function stepKeeper() {
  if (!state.walking) return;
  const dx = state.targetX - state.keeperX;
  const move = KEEPER.walkSpeed * STEP;
  if (Math.abs(dx) <= move) {
    state.keeperX = state.targetX;
    state.walking = false;
    if (state.onArrive) {
      const action = state.onArrive;
      state.onArrive = null;
      action();
    }
    return;
  }
  state.keeperX += Math.sign(dx) * move;
  state.facing = Math.sign(dx);
}

function runShot(name) {
  stageShot(name, state);
  const ui = { hoverHotspot: null, hoverItem: null, tooltip: '', mouse: null };
  let painted = 0;
  function paint() {
    drawFrame(ctx, state, ui);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const ui = createInput(canvas, state, () => {
    // Play again: a fresh night, the same storm.
    const fresh = createState();
    Object.assign(state, fresh);
    status.textContent = 'The lamp is dark again. The freighter rounds the point at midnight.';
  });
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min((now - last) / 1000, 0.25);
    last = now;
    state.time += elapsed;
    accumulator += elapsed;
    while (accumulator >= STEP) {
      stepKeeper();
      accumulator -= STEP;
    }
    drawFrame(ctx, state, ui);
    status.textContent = state.won
      ? 'The light is lit. The freighter passes safe.'
      : state.dialogue.text;
  }

  status.textContent = 'The Last Light of Gull Rock. Click a glowing ring to walk there.';
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
