// Every tuning number, colour and layout constant for The Last Light of Gull Rock.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The keeper walks along this ground line (feet y). */
export const GROUND_Y = 596;

/** Where the dialogue bar and the inventory strip sit. */
export const DIALOGUE = { x: 24, y: 612, width: 1232, height: 52 };
export const INVENTORY = { x: 24, y: 672, width: 1232, height: 36 };

export const KEEPER = {
  width: 46,
  height: 96,
  walkSpeed: 260,
  startX: 300,
};

/** The three hotspots a player can click, in scene coordinates. */
export const HOTSPOTS = {
  lamp: { id: 'lamp', name: 'The Great Lamp', x: 872, y: 96, width: 132, height: 118, standX: 940 },
  fusebox: { id: 'fusebox', name: 'The Fuse Box', x: 812, y: 452, width: 76, height: 86, standX: 852 },
  cat: { id: 'cat', name: 'Mackerel the Cat', x: 668, y: 498, width: 112, height: 76, standX: 726 },
};

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, green with age. It fits exactly one lock on this rock.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil, half full. It sloshes when you walk.' },
};

export const PALETTE = {
  skyTop: '#0b1026',
  skyMid: '#1a2340',
  skyLow: '#2c3a5e',
  moon: '#f4ead2',
  moonGlow: 'rgba(244, 234, 210, 0.25)',
  sea: '#0e2438',
  seaLight: '#16344e',
  foam: '#9fc4d8',
  rock: '#232a38',
  rockEdge: '#39445a',
  towerWhite: '#e8e2d4',
  towerRed: '#a63a2e',
  towerDark: '#3a3f4a',
  lampGlass: '#cfe8ef',
  lampLit: '#ffd97a',
  beam: 'rgba(255, 217, 122, 0.28)',
  cottage: '#4a4238',
  cottageRoof: '#2e2a24',
  windowWarm: '#ffb85c',
  fuseGrey: '#6b7280',
  catBlack: '#101014',
  catEye: '#9fe870',
  keeperCoat: '#d8a419',
  keeperSkin: '#e8b98a',
  keeperHat: '#7a5c1e',
  lanternGlow: 'rgba(255, 184, 92, 0.35)',
  panel: 'rgba(10, 14, 26, 0.88)',
  panelEdge: '#c9a227',
  text: '#f2ead8',
  muted: '#9aa5b8',
  gold: '#c9a227',
  danger: '#e5534b',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The freighter rounds the point at midnight; the fiction's clock, in story minutes. */
export const MIDNIGHT_MINUTES = 60;
