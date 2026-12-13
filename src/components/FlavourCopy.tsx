import { memo } from 'react';
import { type Flavour, pad2 } from '../data/flavours';
import { formatCents } from '../lib/pricing';

interface Props {
  flavour: Flavour;
  role: 'cur' | 'in';
}

/** Left-hand flavour copy. Incoming copy is staggered by the hero controller via data-part offsets (seconds). */
export const FlavourCopy = memo(function FlavourCopy({ flavour, role }: Props) {
  const p = flavour.palette;
  const incoming = role === 'in';
  return (
    <div
      className="copy"
      data-copy={role}
      aria-hidden={incoming || undefined}
      style={{ ['--ink' as string]: p.ink, ['--slogan' as string]: p.slogan }}
    >
      <p className="copy__eyebrow" data-part={incoming ? 0.12 : undefined}>
        <span className="copy__index">{pad2(flavour.index)}</span>
        <span className="copy__rule" aria-hidden="true" />
        <span className="copy__descriptor">{flavour.descriptor}</span>
      </p>
      <h1 className="copy__title" aria-label={flavour.title}>
        {flavour.title.split('').map((ch, i) => (
          <span key={i} className="copy__char" data-title-char={incoming ? '' : undefined} aria-hidden="true">
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </h1>
      <p className="copy__slogan" data-part={incoming ? 0.42 : undefined}>
        {flavour.slogan}
      </p>
      <p className="copy__body" data-part={incoming ? 0.48 : undefined}>
        {flavour.description}
      </p>
      <ul className="copy__tags" aria-label="Key ingredients">
        {flavour.tags.map((t, i) => (
          <li key={t} className="tag" data-part={incoming ? 0.54 + i * 0.03 : undefined}>
            {t}
          </li>
        ))}
      </ul>
      <p className="copy__price" data-part={incoming ? 0.62 : undefined}>
        <span className="copy__from">From</span>
        <span className="copy__amount">{formatCents(flavour.basePriceCents)}</span>
      </p>
    </div>
  );
});
