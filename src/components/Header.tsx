import { useEffect, useRef, useState } from 'react';
import { store, useStore } from '../lib/store';
import { Logo } from './Logo';

const LINKS = [
  ['Shakes', '#shakes'],
  ['Menu', '#menu'],
  ['Ingredients', '#ingredients'],
  ['Visit', '#visit'],
] as const;

export function Header() {
  const ref = useRef<HTMLElement>(null);
  const [tone, setTone] = useState<'hero' | 'light' | 'dark'>('hero');
  const [open, setOpen] = useState(false);
  const count = useStore((s) => s.bag.reduce((n, l) => n + l.config.quantity, 0));

  // Switch header backing and colours to match whatever section sits under it.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-header]'));
    const pick = () => {
      const probe = (ref.current?.offsetHeight ?? 82) * 0.5;
      let found: HTMLElement | undefined;
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) found = s;
      }
      const t = (found?.dataset.header ?? 'hero') as 'hero' | 'light' | 'dark';
      const scrolledHero = t === 'hero' && window.scrollY > 4;
      setTone(t);
      ref.current?.classList.toggle('is-scrolled', scrolledHero || t !== 'hero');
    };
    pick();
    window.addEventListener('scroll', pick, { passive: true });
    window.addEventListener('resize', pick);
    return () => {
      window.removeEventListener('scroll', pick);
      window.removeEventListener('resize', pick);
    };
  }, []);

  const go = (e: React.MouseEvent, hash: string) => {
    const el = document.querySelector(hash);
    if (!el) return;
    e.preventDefault();
    setOpen(false);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = hash === '#shakes' ? 0 : el.getBoundingClientRect().top + window.scrollY - (ref.current?.offsetHeight ?? 82) + 2;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', hash);
    (el as HTMLElement).focus?.({ preventScroll: true });
  };

  return (
    <header ref={ref} className={`header header--${tone}`}>
      <a href="#shakes" className="header__logo" aria-label="CHURN, back to top" onClick={(e) => go(e, '#shakes')}>
        <Logo />
      </a>
      <nav className={`header__nav${open ? ' is-open' : ''}`} aria-label="Primary" id="primary-nav">
        {LINKS.map(([label, hash]) => (
          <a key={hash} href={hash} onClick={(e) => go(e, hash)}>
            {label}
          </a>
        ))}
      </nav>
      <div className="header__actions">
        <button
          type="button"
          className="header__menu"
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <button
          type="button"
          className="header__bag"
          aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`}
          onClick={() => store.setBagOpen(true)}
          data-bag-trigger
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6.5 8.5h11l-.8 10.2a1.5 1.5 0 0 1-1.5 1.3H8.8a1.5 1.5 0 0 1-1.5-1.3z" />
            <path d="M9.3 8.5V7a2.7 2.7 0 0 1 5.4 0v1.5" />
          </svg>
          {count > 0 && <span className="header__count">{count}</span>}
        </button>
        <a
          href="#order"
          className="pill header__order"
          onClick={(e) => {
            go(e, '#shakes');
            window.setTimeout(() => document.querySelector<HTMLElement>('.builder input:checked')?.focus({ preventScroll: true }), 450);
          }}
        >
          Order now
        </a>
      </div>
    </header>
  );
}
