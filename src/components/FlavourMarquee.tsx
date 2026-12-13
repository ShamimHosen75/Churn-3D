import { FLAVOURS } from '../data/flavours';
import { Drop } from './Logo';

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <div className="marquee__row" aria-hidden={hidden || undefined}>
      {FLAVOURS.map((f, i) => (
        <span key={f.slug} className="marquee__item" style={{ ['--m' as string]: marqueeColour(f.slug) }}>
          <span className={`marquee__word ${i % 2 ? 'is-outline' : 'is-solid'}`}>
            {f.word}
          </span>
          <Drop className="marquee__drop" />
        </span>
      ))}
    </div>
  );
}

// Brighter versions of each flavour for legibility on the dark canvas.
function marqueeColour(slug: string) {
  return (
    {
      cherry: '#d2334f',
      pistachio: '#c9df8f',
      banoffee: '#e9c64a',
      cotton: '#8fc3f2',
      ube: '#8a52e0',
      blackout: '#e9e0cd',
    } as Record<string, string>
  )[slug];
}

export function FlavourMarquee() {
  return (
    <section className="marquee" data-header="dark" aria-label="Six flavours">
      <p className="sr-only">{FLAVOURS.map((f) => f.title).join(', ')}</p>
      <div className="marquee__drift">
        <div className="marquee__track">
          <Row hidden />
          <Row hidden />
        </div>
      </div>
    </section>
  );
}
