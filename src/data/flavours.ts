// Flavour data, transcribed from the settled frames of the reference recording.
// Copy marked "inferred" was not visible in the recording.

export type Category = 'Fruit' | 'Nut' | 'Candy' | 'Cocoa';

export interface Palette {
  /** Radial highlight in the middle of the hero. */
  glow: string;
  /** Main flat background tone (also menu card + panel tint). */
  base: string;
  /** Darkened edges / vignette. */
  edge: string;
  /** Giant background word colour. */
  word: string;
  /** Primary text on this background. */
  ink: string;
  /** Slogan colour. */
  slogan: string;
  /** Selected control fill (segmented buttons, ORDER NOW, ADD TO BAG). */
  accent: string;
  /** Text on top of the accent fill. */
  accentInk: string;
  /** Header is light-on-dark ("dark") or dark-on-light ("light"). */
  tone: 'dark' | 'light';
}

export interface Finish {
  id: string;
  label: string;
  priceCents: number;
}

export interface Flavour {
  index: number;
  slug: string;
  title: string;
  word: string;
  descriptor: string;
  slogan: string;
  description: string;
  tags: string[];
  basePriceCents: number;
  category: Category;
  palette: Palette;
  finishes: [Finish, Finish, Finish];
  ingredient: { name: string; caption: string };
}

export const FLAVOURS: Flavour[] = [
  {
    index: 1,
    slug: 'cherry',
    title: 'Cherry Velvet',
    word: 'CHERRY',
    descriptor: 'Dark cherry thickshake',
    slogan: 'Red, rich, a little wicked.',
    description:
      'Dark sweet cherries churned into vanilla bean, a ribbon of ruby syrup and shaved dark chocolate on top.',
    tags: ['Dark Cherry', 'Vanilla Bean', '70% Cacao'],
    basePriceCents: 725,
    category: 'Fruit',
    palette: {
      glow: '#7c1f36',
      base: '#641323',
      edge: '#470a17',
      word: '#5a0e1e',
      ink: '#fbeef0',
      slogan: '#ffc8d6',
      accent: '#eab5c4',
      accentInk: '#3a0412',
      tone: 'dark',
    },
    finishes: [
      { id: 'ribbon', label: 'Extra cherry ribbon', priceCents: 60 },
      { id: 'shavings', label: 'Chocolate shavings', priceCents: 50 },
      { id: 'second-cherry', label: 'A second cherry', priceCents: 40 },
    ],
    ingredient: { name: 'Dark Sweet Cherries', caption: 'Picked dark, pitted by hand, folded in whole.' },
  },
  {
    index: 2,
    slug: 'pistachio',
    title: 'Pistachio Silk',
    word: 'PISTACHIO',
    descriptor: 'Roasted pistachio thickshake',
    slogan: 'Slow-roasted. Fast gone.',
    description:
      'Pistachios roasted low and ground into a velvet cream, swirled through sweet milk and white chocolate.',
    tags: ['Pistachio', 'White Chocolate', 'Sea Salt'],
    basePriceCents: 775,
    category: 'Nut',
    palette: {
      glow: '#b2c48c',
      base: '#9bb075',
      edge: '#7f9159',
      word: '#8ea464',
      ink: '#1e2f0c',
      slogan: '#1e2f0c',
      accent: '#334622',
      accentInk: '#eef3e2',
      tone: 'light',
    },
    finishes: [
      { id: 'drizzle', label: 'Pistachio cream drizzle', priceCents: 70 },
      { id: 'crown', label: 'Crushed nut crown', priceCents: 60 },
      { id: 'curls', label: 'White chocolate curls', priceCents: 50 },
    ],
    ingredient: { name: 'Roasted Pistachios', caption: 'Roasted low and slow, ground every morning.' },
  },
  {
    index: 3,
    slug: 'banoffee',
    title: 'Banoffee Hour',
    word: 'BANOFFEE',
    descriptor: 'Banana toffee thickshake',
    slogan: 'The golden hour, blended.',
    description:
      'Freckled bananas and burnt-butter toffee over a biscuit-crumb base, finished with brûléed banana coins.',
    tags: ['Brûléed Banana', 'Burnt Toffee', 'Biscuit Base'],
    basePriceCents: 725,
    category: 'Fruit',
    palette: {
      glow: '#e2c65e',
      base: '#cbb252',
      edge: '#b39b40',
      word: '#c0a43f',
      ink: '#3a2208',
      slogan: '#3b1d02',
      accent: '#50311a',
      accentInk: '#fbeccb',
      tone: 'light',
    },
    finishes: [
      { id: 'toffee', label: 'Extra toffee drip', priceCents: 60 },
      { id: 'coins', label: 'Two more brûlée coins', priceCents: 80 },
      { id: 'crumb', label: 'Biscuit crumb', priceCents: 40 },
    ],
    ingredient: { name: 'Freckled Bananas', caption: 'Ripened on the counter, brûléed to order.' },
  },
  {
    index: 4,
    slug: 'cotton',
    title: 'Cotton Cloud',
    word: 'CLOUD',
    descriptor: 'Cotton candy thickshake',
    slogan: 'Spun sugar, sky high.',
    description:
      'Vanilla bean shake swirled sky blue and pink, under a cloud of cotton candy spun at the counter.',
    tags: ['Spun Sugar', 'Vanilla', 'Sprinkles'],
    basePriceCents: 695,
    category: 'Candy',
    palette: {
      glow: '#a9d0f0',
      base: '#88afd2',
      edge: '#6f98bf',
      word: '#7aa5d4',
      ink: '#0c2247',
      slogan: '#d2448f',
      accent: '#cb4a96',
      accentInk: '#ffffff',
      tone: 'light',
    },
    finishes: [
      { id: 'cloud', label: 'A bigger cloud', priceCents: 80 },
      { id: 'sprinkles', label: 'Sprinkle storm', priceCents: 40 },
      { id: 'marshmallows', label: 'Marshmallows', priceCents: 50 },
    ],
    ingredient: { name: 'Spun Sugar', caption: 'Spun at the counter, never from a bag.' },
  },
  {
    index: 5,
    slug: 'ube',
    title: 'Ube Moon',
    word: 'UBE',
    descriptor: 'Purple yam & coconut thickshake',
    slogan: 'Violet, velvet, rare.',
    description: 'Ube halaya churned with coconut milk and condensed cream, under a drift of toasted coconut.',
    tags: ['Ube Halaya', 'Toasted Coconut', 'Condensed Milk'],
    basePriceCents: 750,
    // inferred: the recording never shows which filter Ube Moon belongs to.
    category: 'Nut',
    palette: {
      glow: '#5b2f9c',
      base: '#47237d',
      edge: '#331460',
      word: '#3f1c78',
      ink: '#f6eeff',
      slogan: '#fbe6ff',
      accent: '#ddcaf8',
      accentInk: '#2a0c5a',
      tone: 'dark',
    },
    finishes: [
      { id: 'jam', label: 'Ube jam ribbon', priceCents: 70 },
      { id: 'coconut', label: 'Toasted coconut', priceCents: 50 },
      { id: 'crisps', label: 'Ube crisps', priceCents: 60 },
    ],
    ingredient: { name: 'Purple Yam', caption: 'Cooked down for hours into velvet halaya.' },
  },
  {
    index: 6,
    slug: 'blackout',
    title: 'Blackout Malt',
    word: 'MALT',
    descriptor: 'Cookies & cream malt',
    slogan: 'Lights out. Spoons in.',
    description: 'Malted milk and cocoa cookies blended thick, with dark fudge down the glass and a whole cookie up top.',
    tags: ['Cocoa Cookie', 'Malted Milk', 'Dark Fudge'],
    basePriceCents: 750,
    category: 'Cocoa',
    palette: {
      glow: '#241c27',
      base: '#151218',
      edge: '#0b0a0e',
      word: '#1f1b24',
      ink: '#f4eee3',
      slogan: '#f4eee3',
      accent: '#e6dcc6',
      accentInk: '#16121a',
      tone: 'dark',
    },
    finishes: [
      { id: 'double-malt', label: 'Double malt', priceCents: 80 },
      { id: 'fudge', label: 'Extra fudge', priceCents: 60 },
      { id: 'crunch', label: 'Malt ball crunch', priceCents: 50 },
    ],
    ingredient: { name: 'Cocoa Cookies', caption: 'Baked dark in-house, snapped into every glass.' },
  },
];

export const CATEGORIES = ['All', 'Fruit', 'Nut', 'Candy', 'Cocoa'] as const;
export type Filter = (typeof CATEGORIES)[number];

export const pad2 = (n: number) => String(n).padStart(2, '0');
