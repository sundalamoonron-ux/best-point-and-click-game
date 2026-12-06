// The puzzle: three locks in story order — fuse, oil, light — and the cat who remembers.
// Every action runs only when the keeper has walked up to the hotspot (main.js calls these
// from state.onArrive), so walking and using always answer at once.

import { CAT_LINES, FUSE_FITTED, KEY_OPENS_BOX, OIL_FILLS_LAMP, WIN_LINE, fuseBoxLine, lampLine, wrongUseLine } from './dialogue.js';
import { catMemoryStage, markStepDone, say, spendMinutes } from './state.js';

/**
 * A bare-handed click on a hotspot: look, or use hands. Returns true when the click did
 * something worth a line (it always does — even "locked" is an answer).
 */
export function clickHotspot(state, hotspotId) {
  spendMinutes(state, 1);
  if (hotspotId === 'lamp') {
    if (!state.lampOiled) { say(state, 'Keeper', lampLine(state)); return true; }
    if (!state.fuseFixed) { say(state, 'Keeper', lampLine(state)); return true; }
    if (!state.lampLit) { lightTheLamp(state); return true; }
    say(state, 'Keeper', 'The beam sweeps the sea, steady as a heartbeat. Gull Rock is doing its job.');
    return true;
  }
  if (hotspotId === 'fusebox') {
    if (!state.fuseUnlocked) { say(state, 'Keeper', fuseBoxLine(state)); return true; }
    if (!state.fuseFixed) { fitTheFuse(state); return true; }
    say(state, 'Keeper', fuseBoxLine(state));
    return true;
  }
  // The cat: the same click, a different line every time the story moves on.
  say(state, 'Mackerel', CAT_LINES[catMemoryStage(state)]);
  return true;
}

/** Use a carried item on a hotspot. */
export function useItemOn(state, itemId, hotspotId) {
  spendMinutes(state, 1);
  if (itemId === 'key' && hotspotId === 'fusebox') {
    if (state.fuseUnlocked) { say(state, 'Keeper', 'The box is already open. The key has done its work.'); return true; }
    state.fuseUnlocked = true;
    say(state, 'Keeper', KEY_OPENS_BOX);
    return true;
  }
  if (itemId === 'oil' && hotspotId === 'lamp') {
    if (state.lampOiled) { say(state, 'Keeper', 'The lamp is full already. No sense drowning the wick.'); return true; }
    state.lampOiled = true;
    markStepDone(state);
    say(state, 'Keeper', OIL_FILLS_LAMP);
    return true;
  }
  say(state, 'Keeper', wrongUseLine(itemId, hotspotId));
  return true;
}

/** The fuse box is open and the fuse is blown: fitting the spare is one click. */
function fitTheFuse(state) {
  state.fuseFixed = true;
  markStepDone(state);
  say(state, 'Keeper', FUSE_FITTED);
}

/** The last pull: oil in, fuse live, the lever answers and the rock is lit. */
function lightTheLamp(state) {
  state.lampLit = true;
  state.won = true;
  markStepDone(state);
  say(state, 'Keeper', WIN_LINE);
}
