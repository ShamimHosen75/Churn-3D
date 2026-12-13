import { useEffect, useRef } from 'react';
import { artFor } from '../data/art';
import { FLAVOURS } from '../data/flavours';
import { describeConfig, formatCents, lineCents } from '../lib/pricing';
import { store, useStore } from '../lib/store';

export function BagDrawer() {
  const open = useStore((s) => s.bagOpen);
  const bag = useStore((s) => s.bag);
  const panelRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    returnTo.current = document.activeElement as HTMLElement | null;
    const panel = panelRef.current!;
    panel.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    document.documentElement.classList.add('bag-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        store.setBagOpen(false);
      }
      if (e.key === 'Tab') {
        const f = Array.from(
          panel.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])'),
        );
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('bag-open');
      (returnTo.current ?? document.querySelector<HTMLElement>('[data-bag-trigger]'))?.focus({ preventScroll: true });
    };
  }, [open]);

  const subtotal = bag.reduce((sum, l) => {
    const f = FLAVOURS.find((x) => x.slug === l.slug)!;
    return sum + lineCents(f, l.config);
  }, 0);

  return (
    <div className={`bag${open ? ' is-open' : ''}`} hidden={!open}>
      <div className="bag__scrim" onClick={() => store.setBagOpen(false)} />
      <div ref={panelRef} className="bag__panel" role="dialog" aria-modal="true" aria-labelledby="bag-title">
        <header className="bag__head">
          <h2 id="bag-title">Your bag</h2>
          <button type="button" className="bag__close" onClick={() => store.setBagOpen(false)} data-autofocus>
            Close
          </button>
        </header>
        {bag.length === 0 ? (
          <div className="bag__empty">
            <p>Your bag is empty. The straws are waiting.</p>
            <button type="button" className="pill" onClick={() => store.setBagOpen(false)}>
              Keep browsing
            </button>
          </div>
        ) : (
          <>
            <ul className="bag__lines">
              {bag.map((l) => {
                const f = FLAVOURS.find((x) => x.slug === l.slug)!;
                return (
                  <li key={l.key} className="bag__line" style={{ ['--c-glow' as string]: f.palette.glow }}>
                    <img src={artFor(f.slug).thumb} alt="" className="bag__thumb" />
                    <div className="bag__info">
                      <p className="bag__name">{f.title}</p>
                      <p className="bag__opts">{describeConfig(l.config, f)}</p>
                      <div className="bag__row">
                        <div className="stepper stepper--sm" role="group" aria-label={`Quantity of ${f.title}`}>
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => store.setLineQuantity(l.key, l.config.quantity - 1)}
                          >
                            −
                          </button>
                          <output>{l.config.quantity}</output>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => store.setLineQuantity(l.key, Math.min(20, l.config.quantity + 1))}
                          >
                            +
                          </button>
                        </div>
                        <button type="button" className="bag__remove" onClick={() => store.removeLine(l.key)}>
                          Remove
                        </button>
                        <span className="bag__price">{formatCents(lineCents(f, l.config))}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <footer className="bag__foot">
              <p className="bag__subtotal">
                <span>Subtotal</span>
                <span>{formatCents(subtotal)}</span>
              </p>
              <p className="bag__note">
                This is a concept site: checkout isn’t connected, so no order is placed and no payment is taken.
              </p>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
