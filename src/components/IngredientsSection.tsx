import { useEffect, useRef } from 'react';
import { artFor } from '../data/art';
import { FLAVOURS, pad2 } from '../data/flavours';
import { revealOnce } from '../motion/scroll';

const LINES = ['Nothing', 'Thin', 'Goes in.'];

export function IngredientsSection() {
  const headRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => revealOnce(headRef.current!, 'is-revealed'), []);
  return (
    <section id="ingredients" className="ingredients" data-header="dark" tabIndex={-1} aria-labelledby="ing-title">
      <p className="micro ingredients__eyebrow" data-fade>Ingredients</p>
      <h2 ref={headRef} className="stack-title" id="ing-title" aria-label="Nothing thin goes in.">
        {LINES.map((line, li) => (
          <span key={line} className="stack-title__line" aria-hidden="true">
            {line.split('').map((ch, ci) => (
              <span key={ci} className="stack-title__char" style={{ ['--d' as string]: `${li * 0.12 + ci * 0.035}s` }}>
                {ch === ' ' ? ' ' : ch}
              </span>
            ))}
          </span>
        ))}
      </h2>
      <ul className="tiles">
        {FLAVOURS.map((f) => {
          const art = artFor(f.slug);
          return (
            <li
              key={f.slug}
              className={`tile tile--${f.slug}`}
              style={{
                ['--c-glow' as string]: f.palette.glow,
                ['--c-base' as string]: f.palette.base,
                ['--c-edge' as string]: f.palette.edge,
                ['--c-ink' as string]: f.palette.ink,
              }}
            >
              <span className="tile__num" aria-hidden="true">
                {pad2(f.index)}
              </span>
              <img
                className="tile__img"
                src={art.tile}
                alt=""
                loading="lazy"
                width={art.tileSize[0]}
                height={art.tileSize[1]}
              />
              <h3 className="tile__name">{f.ingredient.name}</h3>
              <p className="tile__caption">{f.ingredient.caption}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
