// GULLROCK — Keep the Light Alive.
// Every tuning number in one place. The island is a fixed 1280x720
// logical field; the renderer scales it to the window, so no rule
// below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

// One full EMBERCYCLE day: 75 s of daylight, 45 s of night.
export const CYCLE = { daySeconds: 75, nightSeconds: 45 };
export const DAY_LENGTH = CYCLE.daySeconds + CYCLE.nightSeconds;

export const PLAYER = {
  radius: 16,
  speed: 205,
  swingRange: 62,
  swingArc: 1.9,
  swingCooldown: 0.38,
  gatherRange: 74,
};

export const VITALS = {
  maxHealth: 100,
  maxHunger: 100,
  maxWarmth: 100,
  hungerDrainPerSec: 0.55,
  hungerDrainNight: 0.85,
  warmthDrainNightPerSec: 1.6,
  warmthDrainDayPerSec: 0.25,
  warmthNearFirePerSec: 9,
  healthRegenNearFirePerSec: 2.2,
  healthDrainStarvingPerSec: 2.5,
  healthDrainFreezingPerSec: 3.2,
  berryHunger: 22,
  berryHealth: 4,
  fishHunger: 38,
  fishHealth: 8,
  meatHunger: 45,
  meatHealth: 10,
};

export const COSTS = {
  campfire: { wood: 6, stone: 4 },
  shelter: { wood: 8, stone: 0 },
  pyre: { wood: 10, stone: 4 },
};

export const WOLF = {
  radius: 15,
  speed: 132,
  nightSpeed: 158,
  hp: 3,
  biteDamage: 12,
  biteCooldown: 1.1,
  fearFireRadius: 150,
  spawnPerNight: 3,
};

// The Keeper's Contract — six missions, in order. A mission only
// counts when the one before it is done.
export const MISSIONS = [
  { id: 'wood', title: 'Gather driftwood', detail: 'Chop pines and beach logs', need: 6, unit: 'wood' },
  { id: 'stone', title: 'Gather stone', detail: 'Break the grey boulders', need: 4, unit: 'stone' },
  { id: 'fire', title: 'Build a campfire', detail: 'Press B at the clearing — 6 wood, 4 stone', need: 1, unit: 'campfire' },
  { id: 'food', title: 'Gather food', detail: 'Berries from bushes, fish at the shore', need: 6, unit: 'food' },
  { id: 'shelter', title: 'Build a shelter', detail: 'Press B at the clearing — 8 wood', need: 1, unit: 'shelter' },
  { id: 'pyre', title: 'Light the signal pyre', detail: 'At the lighthouse rock — 10 wood, 4 stone — then live till dawn', need: 1, unit: 'pyre' },
];

export const PALETTE = {
  seaDeep: '#123a5c',
  sea: '#1b5a80',
  sand: '#d9c08a',
  grass: '#4d7a3d',
  grassDark: '#3e6332',
  pine: '#1f4d2a',
  pineDark: '#163a20',
  rock: '#8a8f96',
  rockDark: '#6b7076',
  berry: '#c0392b',
  playerCoat: '#f2c94c',
  playerSkin: '#e8b98a',
  fire: '#ff9a2e',
  fireCore: '#ffd23e',
  wolf: '#5d6673',
  wolfEye: '#ff5a3c',
  nightOverlay: 'rgba(8, 14, 42, 0.55)',
  duskOverlay: 'rgba(64, 32, 8, 0.28)',
  panel: 'rgba(12, 20, 16, 0.82)',
  text: '#f4efe2',
  muted: '#b9c2a8',
  gold: '#ffd23e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const TITLE_FONT = 'Georgia, "Times New Roman", serif';
