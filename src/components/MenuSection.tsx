import { useMemo, useState } from 'react';
import { artFor } from '../data/art';
import { CATEGORIES, FLAVOURS, type Filter } from '../data/flavours';
import { heroBus } from '../lib/heroBus';
import { defaultConfig, formatCents } from '../lib/pricing';
import { store } from '../lib/store';

function MenuCard({ index }: { index: number }) {
  const f = FLAVOURS[index];
  const art = artFor(f.slug);
  const p = f.palette;
  const explore = () => {
    heroBus.go(index);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <article
      className={`card card--${f.slug}`}
      style={{
        ['--c-glow' as string]: p.glow,
        ['--c-base' as string]: p.base,
        ['--c-edge' as string]: p.edge,
        ['--c-word' as string]: p.word,
        ['--c-ink' as string]: p.ink,
        ['--c-accent' as string]: p.accent,
        ['--c-accent-ink' as string]: p.accentInk,
      }}
    >
      <div className="card__art" aria-hidden="true">
        <span className="card__word">{f.word}</span>
        <img className="card__scoop" src={art.scoop} alt="" loading="lazy" />
        <img className="card__glass" src={art.cardGlass} alt="" loading="lazy" />
        <img className="card__item" src={art.cardItem} alt="" loading="lazy" />
      </div>
      <div className="card__body">
        <div className="card__meta">
          <span className="micro">{f.descriptor}</span>
          <span className="card__price">{formatCents(f.basePriceCents)}</span>
        </div>
        <h3 className="card__name">{f.title}</h3>
        <p className="card__desc">{f.description}</p>
        <div className="card__actions">
          <button type="button" className="card__explore" onClick={explore}>
            Explore flavour
          </button>
          <button
            type="button"
            className="card__add"
            aria-label={`Add one ${f.title} to bag`}
            onClick={() => store.addToBag(f.slug, defaultConfig())}
          >
            Add <span aria-hidden="true">+</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function MenuSection() {
  const [filter, setFilter] = useState<Filter>('All');
  const visible = useMemo(
    () => FLAVOURS.map((f, i) => ({ f, i })).filter(({ f }) => filter === 'All' || f.category === filter),
    [filter],
  );
  return (
    <section id="menu" className="menu" data-header="light" tabIndex={-1} aria-labelledby="menu-title">
      <p className="micro menu__eyebrow">The menu · Six thickshakes</p>
      <h2 className="menu__title" id="menu-title">
        <span>On the</span>
        <span>Counter</span>
      </h2>
      <div className="menu__controls">
        <div className="filters" role="group" aria-label="Filter the menu">
          {CATEGORIES.map((c) => (
            <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}>
              {c}
            </button>
          ))}
        </div>
        <a className="micro menu__seasonal" href="#visit">
          Seasonal specials <span aria-hidden="true">→</span>
        </a>
      </div>
      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? 'shake' : 'shakes'} shown
      </p>
      <div className="menu__grid">
        {visible.map(({ i }) => (
          <MenuCard key={i} index={i} />
        ))}
      </div>
    </section>
  );
}
