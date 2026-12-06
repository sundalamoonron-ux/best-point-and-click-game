// Every spoken line in the game, grouped by who says it and what the keeper has done.
// Mackerel's lines are the NPC's memory: the same click gives a different line after each
// puzzle step, so the cat remembers what the keeper did.

/** What the cat says when clicked, by memory stage (see state.js catMemoryStage). */
export const CAT_LINES = [
  "Mackerel twitches an ear. 'The lamp's been dark an hour. The freighter rounds the point at midnight.'",
  "'You smell of ozone and triumph,' says Mackerel, unimpressed. 'The lamp still needs oil.'",
  "'Oil, yes. Now the fuse, keeper. The fuse. I did not sit through six storms for a dark lamp.'",
  "'Everything's ready. Pull the lever, old man. Even I am watching.'",
  "'Not bad, keeper. Not bad at all. The freighter lives, and so does my supper.'",
];

/** Bare-handed clicks on the lamp, by puzzle state. */
export function lampLine(state) {
  if (!state.lampOiled) return 'The great lamp is dry as a bone. It needs oil — and the wick is cold.';
  if (!state.fuseFixed) return 'The lamp has oil, but the fuse is dead. No spark, no light.';
  return 'The lamp is oiled, the fuse is live. One pull of the lever and Gull Rock shines again.';
}

/** Bare-handed clicks on the fuse box, by puzzle state. */
export function fuseBoxLine(state) {
  if (!state.fuseUnlocked) return 'Locked. The keyhole is rusted shut, and the box hums like a wasp in a jar.';
  if (!state.fuseFixed) return 'The box hangs open. The fuse inside is blown black — but the spare sits in its clip.';
  return 'The fuse box hums, steady and warm. Power is back where it belongs.';
}

/** Using an inventory item on a hotspot it does not fit: the game answers in character. */
export function wrongUseLine(itemId, hotspotId) {
  if (hotspotId === 'cat') {
    if (itemId === 'key') return "Mackerel eyes the key. 'I am not a lock, keeper.'";
    return "Mackerel sniffs the oil can and sneezes. 'Keep that away from my whiskers.'";
  }
  if (itemId === 'key' && hotspotId === 'lamp') return 'The key does not fit the lamp. The lamp wants oil, not iron.';
  if (itemId === 'oil' && hotspotId === 'fusebox') return 'Oil in a fuse box? That is how keepers become former keepers.';
  return 'That does not belong there.';
}

/** The line when the brass key opens the fuse box. */
export const KEY_OPENS_BOX = 'The brass key turns with a scream of rust. The fuse box swings open — the fuse inside is blown black.';

/** The line when the oil fills the lamp. */
export const OIL_FILLS_LAMP = 'Oil glugs into the lamp. The wick drinks it up, dark and ready.';

/** The line when the spare fuse is fitted. */
export const FUSE_FITTED = 'The spare fuse clicks into its clip. The box hums — power is back.';

/** The winning line, spoken as the beam sweeps out to sea. */
export const WIN_LINE = 'The beam swings out across the black water — and there she is, the freighter, turning safe around the point. Gull Rock shines again.';
