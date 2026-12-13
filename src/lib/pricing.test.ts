import { describe, expect, it } from 'vitest';
import { FLAVOURS } from '../data/flavours';
import { defaultConfig, formatCents, lineCents, unitCents } from './pricing';

const bySlug = (s: string) => FLAVOURS.find((f) => f.slug === s)!;

describe('pricing', () => {
  it('Cherry Velvet at defaults is $8.25 while FROM stays $7.25', () => {
    const cherry = bySlug('cherry');
    expect(formatCents(cherry.basePriceCents)).toBe('$7.25');
    expect(formatCents(lineCents(cherry, defaultConfig()))).toBe('$8.25');
  });

  it('Cherry with all three finishes and quantity two is $19.50', () => {
    const cherry = bySlug('cherry');
    const c = { ...defaultConfig(), finishes: cherry.finishes.map((f) => f.id), quantity: 2 };
    expect(formatCents(lineCents(cherry, c))).toBe('$19.50');
  });

  it('matches every ADD TO BAG default total shown in the recording', () => {
    const expected: Record<string, string> = {
      cherry: '$8.25',
      pistachio: '$8.75',
      banoffee: '$8.25',
      cotton: '$7.95',
      ube: '$8.50',
      blackout: '$8.50',
    };
    for (const f of FLAVOURS) expect(formatCents(lineCents(f, defaultConfig()))).toBe(expected[f.slug]);
  });

  it('applies size, milk and thickness upcharges in integer cents', () => {
    const cherry = bySlug('cherry');
    const c = { ...defaultConfig(), size: '20oz' as const, milk: 'oat' as const, thickness: 'spoon' as const };
    expect(unitCents(cherry, c)).toBe(725 + 180 + 70 + 50);
  });

  it('ignores finishes that belong to another flavour', () => {
    const cherry = bySlug('cherry');
    const c = { ...defaultConfig(), finishes: ['drizzle'] };
    expect(lineCents(cherry, c)).toBe(825);
  });
});
