// The game's state: where the keeper stands, what he carries, what is fixed, and what
// Mackerel the cat remembers. Nothing here draws anything; scene.js reads this state.

import { ITEMS, KEEPER } from './config.js';

/** A fresh game: the keeper starts by the cottage door carrying both tools of his trade. */
export function createState() {
  return {
    // The keeper's walk: x is his centre, targetX where he is heading, walking while they differ.
    keeperX: KEEPER.startX,
    targetX: KEEPER.startX,
    walking: false,
    facing: 1,
    // What happens when the keeper arrives at targetX (set by input.js, run by main.js).
    onArrive: null,
    // The puzzle's three locks, in story order: fuse, oil, light.
    fuseUnlocked: false,
    fuseFixed: false,
    lampOiled: false,
    lampLit: false,
    won: false,
    // The inventory strip: both objects are carried from the start, so the strip is never empty.
    inventory: [ITEMS.key.id, ITEMS.oil.id],
    selectedItem: null,
    // How many puzzle steps the player has finished; the cat's memory reads this.
    stepsDone: 0,
    // The dialogue bar: who speaks and what they say. `speaker` is 'Keeper', 'Mackerel' or ''.
    dialogue: { speaker: 'Keeper', text: 'The lamp is dark, the sea is rising, and the freighter rounds the point at midnight. Light it, keeper.' },
    // A short-lived hint under the dialogue bar (e.g. "Walked to the fuse box").
    hint: 'Click a glowing ring to walk there. Click an inventory item, then a ring, to use it.',
    // Story clock: minutes left until midnight, counted down by walking and acting.
    minutesLeft: 60,
    // Animation clock, seconds since boot (drives rain, waves, the beam and the cat's tail).
    time: 0,
  };
}

/** The cat remembers what the keeper has already done: 0 nothing, 1 fuse, 2 oil, 3 both, 4 won. */
export function catMemoryStage(state) {
  if (state.won) return 4;
  if (state.fuseFixed && state.lampOiled) return 3;
  if (state.lampOiled) return 2;
  if (state.fuseFixed) return 1;
  return 0;
}

/** Mark one puzzle step done (each lock opens once). */
export function markStepDone(state) {
  state.stepsDone += 1;
}

/** Set the dialogue bar's speaker and line. */
export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/** Spend a little of the story clock; the freighter does not wait. */
export function spendMinutes(state, minutes) {
  state.minutesLeft = Math.max(0, state.minutesLeft - minutes);
}
