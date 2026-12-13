import type { Flavour } from '../data/flavours';

export type SizeId = '12oz' | '16oz' | '20oz';
export type MilkId = 'whole' | 'oat' | 'almond';
export type ThicknessId = 'sippable' | 'thick' | 'spoon';
export type SweetnessId = 'less' | 'classic' | 'extra';

interface Option<T extends string> {
  id: T;
  label: string;
  priceCents: number;
}

export const SIZES: Option<SizeId>[] = [
  { id: '12oz', label: '12 oz', priceCents: 0 },
  { id: '16oz', label: '16 oz', priceCents: 100 },
  { id: '20oz', label: '20 oz', priceCents: 180 },
];
export const MILKS: Option<MilkId>[] = [
  { id: 'whole', label: 'Whole', priceCents: 0 },
  { id: 'oat', label: 'Oat', priceCents: 70 },
  { id: 'almond', label: 'Almond', priceCents: 70 },
];
export const THICKNESSES: (Option<ThicknessId> & { helper: string })[] = [
  // Only the "Thick" helper is visible in the recording; the other two are inferred.
  { id: 'sippable', label: 'Sippable', priceCents: 0, helper: 'Sippable: pours slow, goes down easy.' },
  { id: 'thick', label: 'Thick', priceCents: 0, helper: 'Thick: the straw stands at a lazy angle.' },
  { id: 'spoon', label: 'Spoon-only', priceCents: 50, helper: 'Spoon-only: the straw stands bolt upright.' },
];
export const SWEETNESSES: Option<SweetnessId>[] = [
  { id: 'less', label: 'Less', priceCents: 0 },
  { id: 'classic', label: 'Classic', priceCents: 0 },
  { id: 'extra', label: 'Extra', priceCents: 0 },
];

export interface Config {
  size: SizeId;
  milk: MilkId;
  thickness: ThicknessId;
  sweetness: SweetnessId;
  finishes: string[];
  quantity: number;
}

export const defaultConfig = (): Config => ({
  size: '16oz',
  milk: 'whole',
  thickness: 'thick',
  sweetness: 'classic',
  finishes: [],
  quantity: 1,
});

const priceOf = <T extends string>(list: Option<T>[], id: T) => list.find((o) => o.id === id)?.priceCents ?? 0;

/** Price of one drink in integer cents. */
export function unitCents(flavour: Flavour, c: Config): number {
  const finishes = flavour.finishes
    .filter((f) => c.finishes.includes(f.id))
    .reduce((sum, f) => sum + f.priceCents, 0);
  return (
    flavour.basePriceCents +
    priceOf(SIZES, c.size) +
    priceOf(MILKS, c.milk) +
    priceOf(THICKNESSES, c.thickness) +
    priceOf(SWEETNESSES, c.sweetness) +
    finishes
  );
}

export const lineCents = (flavour: Flavour, c: Config) => unitCents(flavour, c) * Math.max(1, c.quantity);

export const formatCents = (cents: number) => `$${(cents / 100).toFixed(2)}`;
/** "+1.00" style upcharge label. */
export const formatUpcharge = (cents: number) => `+${(cents / 100).toFixed(2)}`;

export function describeConfig(c: Config, flavour: Flavour): string {
  const parts = [
    SIZES.find((s) => s.id === c.size)?.label,
    MILKS.find((m) => m.id === c.milk)?.label + ' milk',
    THICKNESSES.find((t) => t.id === c.thickness)?.label,
    SWEETNESSES.find((s) => s.id === c.sweetness)?.label + ' sweet',
    ...flavour.finishes.filter((f) => c.finishes.includes(f.id)).map((f) => f.label),
  ];
  return parts.filter(Boolean).join(' · ');
}
