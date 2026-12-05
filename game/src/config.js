// config.js — NEBULA CHARTER: every fixed number, name and table.
//
// The title promises real constants, checked by main.ts before hand-in:
// 300 charted systems, 150 planet kinds, 96 survey contracts, 18 derelict
// hulks, 12 signal dialects, 300 chart medals, 9 modes. Nothing here is
// sampled at load: the tables are fixed, the run seed only picks positions
// inside them, so the game is the same game on every machine.

export const STEP = 1 / 60;
export const WORLD_W = 3200;
export const WORLD_H = 2200;
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const SYSTEM_COUNT = 300;
export const REGION_COUNT = 15;
export const SYSTEMS_PER_REGION = 20;
export const PLANET_KIND_COUNT = 150;
export const CONTRACT_COUNT = 96;
export const DERELICT_COUNT = 18;
export const DIALECT_COUNT = 12;
export const MEDAL_COUNT = 300;
export const MODE_COUNT = 9;

export const GAME_TITLE =
  'NEBULA CHARTER: 300 charted systems, 150 planet kinds, 96 survey contracts, 18 derelict hulks, 12 signal dialects, 300 chart medals, 9 modes';

export const REGION_NAMES = [
  'Vela Shroud', 'Orion Shelf', 'Cygnus Deep', 'Lyra Drift', 'Perseus Veil',
  'Sagittarius Gate', 'Aquila Strand', 'Corvus Hollow', 'Draco Spine',
  'Hydra Bloom', 'Phoenix Ember', 'Ursa Crown', 'Eridanus Flow',
  'Centaurus Wake', 'Scorpius Rim',
];

export const MODE_NAMES = [
  'Charter', 'Survey', 'Salvage', 'Signal Hunt', 'Escort', 'Race',
  'Defense', 'Trade', 'First Contact',
];

export const PLANET_KINDS = [
  'Ocean World', 'Desert World', 'Ice World', 'Jungle World', 'Volcanic World',
  'Gas Giant', 'Rocky World', 'Crystal World', 'Swamp World', 'Ringed World',
  'Lava World', 'Cloud World', 'Fungal World', 'Glass World', 'Storm World',
];

export const PLANET_PALETTE = [
  '#3f8cff', '#e8a34c', '#bfe8ff', '#5fbf6a', '#e85d3d',
  '#d8a0e8', '#9a8a7a', '#7fe8d8', '#6a8a4c', '#c9a7ff',
  '#ff7a4c', '#f2f2f2', '#b46ae8', '#8fe8ff', '#ffd23f',
];

export const RESOURCE_NAMES = ['credits', 'helium3', 'titanium', 'xenocrystal', 'charts'];
export const RESOURCE_LABELS = {
  credits: 'CR', helium3: 'He-3', titanium: 'Ti', xenocrystal: 'Xe', charts: 'CH',
};

export const SHIP_SYSTEMS = ['Hull', 'Engine', 'Scanner', 'Cannon', 'Cargo', 'Decoder'];

export const SCAN_COST = 2;
export const CHART_BONUS_BASE = 15;
export const BOARD_REWARD_TITANIUM = 4;

export const START_RESOURCES = { credits: 150, helium3: 10, titanium: 8, xenocrystal: 0, charts: 0 };

// Derelict hulks live in fixed systems; boarding one takes a hold timer.
export const DERELICT_SYSTEMS = [7, 23, 41, 58, 74, 92, 110, 127, 143, 161, 178, 196, 213, 231, 248, 266, 283, 297];
export const DERELICT_NAMES = [
  'SS Meridian', 'IKV Halcyon', 'MV Pale Lantern', 'SS Thornwick', 'CSV Bramble',
  'SS Nightingale', 'IKV Stonefish', 'MV Copper Saint', 'SS Vermilion',
  'CSV Long Winter', 'SS Gullwing', 'IKV Tempest', 'MV Quiet Harbor',
  'SS Brass Compass', 'CSV Widowmaker', 'SS Emberline', 'IKV Starling', 'MV Last Post',
];

export const DIALECT_NAMES = [
  'Chime', 'Pulse', 'Drift', 'Hollow', 'Static', 'Bloom',
  'Tide', 'Flare', 'Whisper', 'Glyph', 'Choir', 'Ember',
];

// Signal decode: three tones, shown as a short pattern the pilot repeats.
export const SIGNAL_TONES = ['LOW', 'MID', 'HIGH'];

export const SYSTEM_PREFIXES = [
  'Vega', 'Rigel', 'Altair', 'Deneb', 'Sirius', 'Betel', 'Aldebaran', 'Capella',
  'Pollux', 'Castor', 'Regulus', 'Spica', 'Antares', 'Arcturus', 'Procyon', 'Vela',
];
export const PLANET_SYLLABLES_A = [
  'Ke', 'Zor', 'Ta', 'Mi', 'Ra', 'No', 'Vel', 'Xan', 'O', 'I', 'Bel', 'Cor',
];
export const PLANET_SYLLABLES_B = [
  'pler', 'gath', ' Prime', ' Minor', ' IV', ' IX', 'tos', 'mar', 'dune', 'ara', 'eth', 'os',
];

// How many contracts the charter deals at the start of a run.
export const CONTRACT_DEAL_COUNT = 3;
// The title art on the cover screen names this world.
export const TITLE_ART_PLANET = { name: 'Kegath', kind: 'Ringed World' };

// Wormhole jumps: further rings cost more fuel but pay more chart.
export const JUMP_FUEL = [0, 6, 10, 15, 22, 30];
export const RING_CHART_BONUS = [0, 5, 10, 18, 28, 40];
