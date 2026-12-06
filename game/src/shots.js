// The screenshot scenes behind ?shot=start|mid|end. Each one sets the state outright —
// the keeper mid-stride, the cat mid-sentence — so the frame is what a real playthrough
// looks like at that moment, and the same shot always gives the same frame.

import { HOTSPOTS } from './config.js';
import { CAT_LINES } from './dialogue.js';
import { catMemoryStage, say } from './state.js';

/** Stage `name` on a fresh state and return the dialogue the frame should show. */
export function stageShot(name, state) {
  state.time = 6.5;
  if (name === 'mid') {
    // The fuse is fixed and the lamp is oiled; the keeper stands at the tower foot,
    // and the cat has just told him everything is ready.
    state.fuseUnlocked = true;
    state.fuseFixed = true;
    state.lampOiled = true;
    state.stepsDone = 2;
    state.keeperX = HOTSPOTS.lamp.standX - 60;
    state.targetX = state.keeperX;
    state.walking = false;
    say(state, 'Mackerel', CAT_LINES[catMemoryStage(state)]);
    state.hint = 'The lamp is oiled, the fuse is live. One pull of the lever and Gull Rock shines again.';
    return;
  }
  if (name === 'end') {
    // The lamp is lit, the beam is out, the freighter is turning safe.
    state.fuseUnlocked = true;
    state.fuseFixed = true;
    state.lampOiled = true;
    state.lampLit = true;
    state.won = true;
    state.stepsDone = 3;
    state.minutesLeft = 11;
    state.keeperX = HOTSPOTS.lamp.standX - 40;
    state.targetX = state.keeperX;
    state.walking = false;
    say(state, 'Keeper', 'The beam swings out across the black water — and there she is, the freighter, turning safe around the point. Gull Rock shines again.');
    state.hint = 'The light is lit. Click anywhere to play again.';
    return;
  }
  // Start: the keeper by the cottage door, both tools in hand, the cat's warning fresh.
  state.keeperX = 300;
  state.targetX = 300;
  state.walking = false;
  say(state, 'Keeper', "The lamp is dark, the sea is rising, and the freighter rounds the point at midnight. Light it, keeper.");
  state.hint = 'Click a glowing ring to walk there. Click an inventory item, then a ring, to use it.';
}
