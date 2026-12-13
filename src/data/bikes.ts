export type BikeTypeId = 'road' | 'fold' | 'trail' | 'gravel' | 'track';

export interface BikeModel {
  index: number;
  type: BikeTypeId;
  name: string;
  modelWord: string;
  label: string;
  price: string;
  priceValue: number;
  frameColor: string;
  frameShade: string;
  frameHighlight: string;
  tireWall: string;
  panel: string;
  watermark: string;
  plus: string;
  tint: string;
  on: string;
  accent: string;
  tagline: string;
  weight: string;
  range: string;
}

export const BIKE_CELL_W = 986;
export const BIKE_CELL_H = 666;
export const BIKE_ASPECT = BIKE_CELL_W / BIKE_CELL_H;

export const BIKES: ReadonlyArray<BikeModel> = [
  {
    index: 0,
    type: 'road',
    name: 'Aero',
    modelWord: 'road',
    label: 'Aero Road',
    price: '$2,690',
    priceValue: 2690,
    frameColor: '#7A88D6',
    frameShade: '#5A68B8',
    frameHighlight: '#A3AEE8',
    tireWall: '#C89D6C',
    panel: '#6573C2',
    watermark: '#7482CD',
    plus: '#9BA6E3',
    tint: '#DDE1F5',
    on: '#F4F5FC',
    accent: '#5563B4',
    tagline: 'Carbon aero-tube road racer built for effortless weekend climbs.',
    weight: '8.4 kg',
    range: 'Pure mechanical',
  },
  {
    index: 1,
    type: 'fold',
    name: 'Fold',
    modelWord: 'one',
    label: 'Fold One',
    price: '$2,480',
    priceValue: 2480,
    frameColor: '#F7F8FC',
    frameShade: '#DCE1EE',
    frameHighlight: '#FFFFFF',
    tireWall: '#C99B6B',
    panel: '#3A5EB8',
    watermark: '#4C72D0',
    plus: '#6E97EC',
    tint: '#D2DAEC',
    on: '#F2F5FD',
    accent: '#3A5EB8',
    tagline: 'Our signature white step-through folding e-bike with tan-wall tires.',
    weight: '15.0 kg',
    range: '80 km assist',
  },
  {
    index: 2,
    type: 'trail',
    name: 'Trail',
    modelWord: 'peak',
    label: 'Trail Peak',
    price: '$2,890',
    priceValue: 2890,
    frameColor: '#2F52B0',
    frameShade: '#1E3987',
    frameHighlight: '#5A7CD8',
    tireWall: '#252830',
    panel: '#C8D5F4',
    watermark: '#B6C7F0',
    plus: '#2F52B0',
    tint: '#D6E0F7',
    on: '#1D3378',
    accent: '#2F52B0',
    tagline: 'Hardtail trail bike with air suspension fork and hydraulic discs.',
    weight: '12.6 kg',
    range: '12-speed',
  },
  {
    index: 3,
    type: 'gravel',
    name: 'Gravel',
    modelWord: 'sand',
    label: 'Gravel Sand',
    price: '$2,380',
    priceValue: 2380,
    frameColor: '#D6BC96',
    frameShade: '#AE926B',
    frameHighlight: '#EFE0C6',
    tireWall: '#C79765',
    panel: '#A6845B',
    watermark: '#B29168',
    plus: '#D0B896',
    tint: '#EFE6D8',
    on: '#FBF7F0',
    accent: '#8E6E48',
    tagline: 'All-road adventure chassis with clearance for wide tan-wall tires.',
    weight: '9.8 kg',
    range: '11-speed',
  },
  {
    index: 4,
    type: 'track',
    name: 'Track',
    modelWord: 'dusk',
    label: 'Track Dusk',
    price: '$2,190',
    priceValue: 2190,
    frameColor: '#2D3038',
    frameShade: '#1A1C22',
    frameHighlight: '#4E5361',
    tireWall: '#262930',
    panel: '#D8D9DC',
    watermark: '#C9CBCF',
    plus: '#2B2D33',
    tint: '#E1E2E5',
    on: '#24262B',
    accent: '#2B2D33',
    tagline: 'Stealth graphite urban commuter with quiet carbon belt drive.',
    weight: '9.1 kg',
    range: 'Belt drive',
  },
];

export type ConfigTabId = 'wheels' | 'saddle' | 'handlebar' | 'basket';

export interface ConfigOption {
  id: string;
  label: string;
  swatch?: string;
}

export interface ConfigTab {
  id: ConfigTabId;
  label: string;
  options: ReadonlyArray<ConfigOption>;
}

export const CONFIG_TABS: ReadonlyArray<ConfigTab> = [
  {
    id: 'wheels',
    label: 'Wheels',
    options: [
      { id: 'five-spoke', label: 'Five-spoke' },
      { id: 'classic', label: 'Classic' },
      { id: 'aero', label: 'Aero' },
      { id: 'mag', label: 'Mag' },
    ],
  },
  {
    id: 'saddle',
    label: 'Saddle',
    options: [
      { id: 'cobalt', label: 'Cobalt', swatch: '#3A5EB8' },
      { id: 'black', label: 'Black', swatch: '#1B1D22' },
      { id: 'tan', label: 'Tan', swatch: '#C99A6B' },
      { id: 'cream', label: 'Cream', swatch: '#EFE7D8' },
    ],
  },
  {
    id: 'handlebar',
    label: 'Handlebar',
    options: [
      { id: 'flat', label: 'Flat', swatch: '#2A2D33' },
      { id: 'riser', label: 'Riser', swatch: '#5B6070' },
      { id: 'cruiser', label: 'Cruiser', swatch: '#9AA0AE' },
      { id: 'drop', label: 'Drop', swatch: '#C9CDD6' },
    ],
  },
  {
    id: 'basket',
    label: 'Basket',
    options: [
      { id: 'black', label: 'Black', swatch: '#1B1D22' },
      { id: 'cobalt', label: 'Cobalt', swatch: '#3A5EB8' },
      { id: 'sand', label: 'Sand', swatch: '#D8C7A8' },
      { id: 'none', label: 'None', swatch: '#FFFFFF' },
    ],
  },
];

export type BikeConfigSelection = Record<ConfigTabId, string>;

export const DEFAULT_CONFIGS: Record<number, BikeConfigSelection> = {
  0: { wheels: 'aero', saddle: 'black', handlebar: 'drop', basket: 'none' },
  1: { wheels: 'five-spoke', saddle: 'cobalt', handlebar: 'cruiser', basket: 'black' },
  2: { wheels: 'classic', saddle: 'black', handlebar: 'riser', basket: 'none' },
  3: { wheels: 'classic', saddle: 'tan', handlebar: 'drop', basket: 'sand' },
  4: { wheels: 'mag', saddle: 'black', handlebar: 'flat', basket: 'none' },
};

export interface BagItem {
  id: string;
  bike: BikeModel;
  config: BikeConfigSelection;
}

export const SADDLE_COLORS: Record<string, string> = {
  cobalt: '#3A5EB8',
  black: '#1B1D22',
  tan: '#C99A6B',
  cream: '#EFE7D8',
};

export const BASKET_COLORS: Record<string, string> = {
  black: '#1B1D22',
  cobalt: '#3A5EB8',
  sand: '#D8C7A8',
};

// Random geometric & organic shapes behind the center bike
export type AccentShapeKind = 'circle' | 'ring' | 'capsule' | 'arch' | 'diamond' | 'blob';

export interface AccentShape {
  id: string;
  kind: AccentShapeKind;
  // Normalized offsets relative to center bike area (-1..1)
  nx: number;
  ny: number;
  size: number; // in design units (u)
  aspect: number;
  rotation: number;
  tone: 'hi' | 'tint' | 'plus' | 'accent';
  opacity: number;
}

// 8-value border-radius normalized fractions (relative to w and h)
export type ShapeRadiiTuple = [
  number, number, number, number,
  number, number, number, number
];

export interface RandomBackdropConfig {
  // Multipliers on closed panel w/h so each shape feels distinct
  wScale: number;
  hScale: number;
  // Fractions of w (0..3) and h (0..3) for TLx, TRx, BRx, BLx, TLy, TRy, BRy, BLy
  radii: ShapeRadiiTuple;
  tiltDeg: number;
  accents: AccentShape[];
}

const SHAPE_ARCHETYPES: ReadonlyArray<{
  wScale: number;
  hScale: number;
  radii: ShapeRadiiTuple;
  tiltRange: number;
}> = [
  // Architectural Arch / Dome
  { wScale: 1.04, hScale: 1.0, radii: [0.5, 0.5, 0.14, 0.14, 0.28, 0.28, 0.06, 0.06], tiltRange: 2 },
  // Organic Pebble / Asymmetric Blob
  { wScale: 1.18, hScale: 0.96, radii: [0.62, 0.38, 0.56, 0.44, 0.34, 0.46, 0.38, 0.28], tiltRange: 5 },
  // Botanical Leaf / Diagonal Drop
  { wScale: 1.08, hScale: 1.02, radii: [0.68, 0.14, 0.68, 0.14, 0.38, 0.08, 0.38, 0.08], tiltRange: 4 },
  // Sculptural Shield / Inverted Dome
  { wScale: 1.1, hScale: 0.98, radii: [0.16, 0.16, 0.58, 0.58, 0.08, 0.08, 0.36, 0.36], tiltRange: 3 },
  // Soft Squircle / Rounded Monolith
  { wScale: 1.14, hScale: 0.95, radii: [0.28, 0.42, 0.24, 0.48, 0.18, 0.26, 0.16, 0.3], tiltRange: 4 },
  // Balloon Teardrop
  { wScale: 1.16, hScale: 1.0, radii: [0.55, 0.55, 0.36, 0.36, 0.32, 0.32, 0.46, 0.46], tiltRange: 3 },
];

const ACCENT_KINDS: ReadonlyArray<AccentShapeKind> = [
  'circle',
  'ring',
  'capsule',
  'arch',
  'diamond',
  'blob',
];

const ACCENT_TONES: ReadonlyArray<AccentShape['tone']> = ['hi', 'tint', 'plus', 'accent'];

export function createRandomBackdrop(seedHint?: number): RandomBackdropConfig {
  const rand = (min: number, max: number) => min + Math.random() * (max - min);
  const archIdx =
    seedHint !== undefined
      ? (seedHint + Math.floor(Math.random() * 2)) % SHAPE_ARCHETYPES.length
      : Math.floor(Math.random() * SHAPE_ARCHETYPES.length);
  const base = SHAPE_ARCHETYPES[archIdx];

  // Perturb radii subtly so every generation is genuinely unique while staying legible
  const radii: ShapeRadiiTuple = base.radii.map((v) =>
    Math.max(0.06, Math.min(0.72, v + rand(-0.07, 0.07)))
  ) as ShapeRadiiTuple;

  const count = 4 + Math.floor(Math.random() * 3); // 4..6 accent shapes
  const accents: AccentShape[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + rand(-0.35, 0.35);
    const distX = rand(0.65, 1.35);
    const distY = rand(0.42, 1.05);
    accents.push({
      id: `acc-${i}-${Math.random().toString(36).slice(2, 6)}`,
      kind: ACCENT_KINDS[Math.floor(Math.random() * ACCENT_KINDS.length)],
      nx: Math.cos(angle) * distX,
      ny: Math.sin(angle) * distY,
      size: rand(56, 148),
      aspect: rand(0.75, 1.65),
      rotation: rand(-38, 38),
      tone: ACCENT_TONES[i % ACCENT_TONES.length],
      opacity: rand(0.28, 0.62),
    });
  }

  return {
    wScale: base.wScale + rand(-0.04, 0.06),
    hScale: base.hScale + rand(-0.03, 0.03),
    radii,
    tiltDeg: rand(-base.tiltRange, base.tiltRange),
    accents,
  };
}
