import { useEffect, useRef } from 'react';
import { scrubWords } from '../motion/scroll';

const QUOTE = 'A shake is a slow thing. Thick enough to stand a straw in, and worth the long way to the bottom of the glass.';

export function Story() {
  const ref = useRef<HTMLQuoteElement>(null);
  useEffect(() => scrubWords(ref.current!), []);
  return (
    <section className="story" data-header="dark" aria-labelledby="story-label">
      <p className="micro story__label" id="story-label" data-fade>
        <span className="story__dot" aria-hidden="true" />
        The churn
      </p>
      <blockquote ref={ref} className="story__quote">
        <p>
          {QUOTE.split(' ').map((w, i) => (
            <span key={i} data-word>
              {w}{' '}
            </span>
          ))}
        </p>
      </blockquote>
      <p className="story__aside" data-fade="0.2">
        Every base is churned in small batches behind the counter: real fruit, real nuts, real cookies, nothing pumped
        from a bottle. Six flavours, one heavy glass, no shortcuts.
      </p>
    </section>
  );
}
