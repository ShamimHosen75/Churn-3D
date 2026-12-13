import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { predecode } from '../data/art';
import { FLAVOURS, type Flavour } from '../data/flavours';
import { heroBus } from '../lib/heroBus';
import { type Dir, HeroController, SWAP_SECONDS, applyTheme } from '../motion/heroController';
import { Builder } from './Builder';
import { FlavourCopy } from './FlavourCopy';
import { FlavourRail } from './FlavourRail';
import { HeroDrips } from './HeroDrips';
import { playHeroIntro } from '../motion/intro';
import { ShakeArtwork } from './ShakeArtwork';

interface Scene {
  cur: number;
  incoming: number | null;
  dir: Dir;
}

function BgWord({ flavour }: { flavour: Flavour }) {
  return (
    <div className={`backdrop__word backdrop__word--${flavour.slug}`} style={{ ['--word' as string]: flavour.palette.word }}>
      {flavour.word.split('').map((c, i) => (
        <span key={i} data-char>
          {c}
        </span>
      ))}
    </div>
  );
}

function Backdrop({ flavour, role }: { flavour: Flavour; role: 'cur' | 'in' }) {
  const p = flavour.palette;
  return (
    <div
      className="backdrop"
      data-bg={role}
      aria-hidden="true"
      style={{
        ['--glow' as string]: p.glow,
        ['--base' as string]: p.base,
        ['--edge' as string]: p.edge,
      }}
    >
      {/* The outgoing word sits inside its own background so the pour covers it. */}
      {role === 'cur' && <BgWord flavour={flavour} />}
    </div>
  );
}

const isInteractive = (t: EventTarget | null) =>
  t instanceof Element && !!t.closest('button, a, input, label, select, textarea, .builder, .copy, [data-no-drag]');

export function ShakeHero() {
  const rootRef = useRef<HTMLElement>(null);
  const ctrlRef = useRef<HeroController | null>(null);
  const [scene, setScene] = useState<Scene>({ cur: 0, incoming: null, dir: 1 });
  const [rail, setRail] = useState(0);
  const [panel, setPanel] = useState(0);
  const [announce, setAnnounce] = useState('');

  useLayoutEffect(() => {
    applyTheme(0);
  }, []);

  // Entrance choreography; runs before first paint so nothing flashes in its settled place.
  useLayoutEffect(() => playHeroIntro(rootRef.current!), []);

  useEffect(() => {
    const root = rootRef.current!;
    const ctrl = new HeroController(root, {
      start(from, to, dir) {
        flushSync(() => {
          setScene({ cur: from, incoming: to, dir });
          setRail(to);
        });
        heroBus.setActive(to);
      },
      swapPanel(to) {
        setPanel(to);
      },
      end(to) {
        flushSync(() => setScene({ cur: to, incoming: null, dir: 1 }));
        setAnnounce(`${FLAVOURS[to].title}, ${to + 1} of ${FLAVOURS.length}.`);
        predecode(FLAVOURS[(to + 1) % FLAVOURS.length].slug);
        predecode(FLAVOURS[(to - 1 + FLAVOURS.length) % FLAVOURS.length].slug);
      },
    });
    ctrlRef.current = ctrl;
    heroBus.attach(ctrl);
    predecode(FLAVOURS[1].slug);
    predecode(FLAVOURS[5].slug);
    // Remaining flavours once the page is idle.
    const idle = window.setTimeout(() => FLAVOURS.forEach((f) => predecode(f.slug)), 1500);

    // QA hooks: only exposed in dev builds or with ?qa in the URL. They never run on their own.
    const qa = import.meta.env.DEV || new URLSearchParams(location.search).has('qa');
    if (qa) {
      (window as unknown as { __churn: unknown }).__churn = {
        go: (i: number) => ctrl.go(i),
        next: () => ctrl.next(),
        prev: () => ctrl.prev(),
        pause: () => ctrl.pause(),
        resume: () => ctrl.resume(),
        seek: (s: number) => ctrl.seek(s),
        /** Seek using source-frame numbers of the first forward swap (f27 = start, 30 fps). */
        seekFrame: (f: number) => ctrl.seek((f - 27) / 30),
        complete: () => ctrl.complete(),
        freezeAmbient: (on = true) => document.documentElement.classList.toggle('qa-freeze', on),
        get busy() {
          return ctrl.busy;
        },
        get current() {
          return ctrl.current;
        },
        duration: SWAP_SECONDS,
      };
    }
    return () => {
      window.clearTimeout(idle);
      ctrl.destroy();
      heroBus.attach(null);
    };
  }, []);

  // Pointer parallax: lerp toward the pointer in one rAF loop that sleeps when settled.
  useEffect(() => {
    const root = rootRef.current!;
    const fine = window.matchMedia('(pointer: fine)');
    const reduce = { get matches() { return document.documentElement.classList.contains('calm'); } };
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const tick = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      root.style.setProperty('--px', x.toFixed(2) + 'px');
      root.style.setProperty('--py', y.toFixed(2) + 'px');
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.05 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!fine.matches || reduce.matches || e.pointerType !== 'mouse') return;
      const r = root.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * -18;
      ty = ((e.clientY - r.top) / r.height - 0.5) * -12;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    root.addEventListener('pointermove', onMove);
    return () => {
      root.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Horizontal drag / swipe. touch-action: pan-y keeps vertical page scrolling native.
  useEffect(() => {
    const root = rootRef.current!;
    const stage = root.querySelector<HTMLElement>('.hero__art')!;
    let start: { x: number; y: number; id: number } | null = null;
    let horizontal = false;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || isInteractive(e.target)) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      horizontal = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (!horizontal) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
          start = null; // vertical intent: let the page scroll
          return;
        }
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          horizontal = true;
          try {
            root.setPointerCapture(e.pointerId);
          } catch {
            /* pointer already released */
          }
        }
      }
      if (horizontal) stage.style.setProperty('--drag', `${Math.max(-60, Math.min(60, dx * 0.18))}px`);
    };
    const onUp = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      if (horizontal && Math.abs(dx) > 60) {
        if (dx < 0) ctrlRef.current?.next();
        else ctrlRef.current?.prev();
      }
      if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);
      stage.style.setProperty('--drag', '0px');
      start = null;
      horizontal = false;
    };
    const onCancel = () => {
      start = null;
      horizontal = false;
      stage.style.setProperty('--drag', '0px');
    };
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onCancel);
    return () => {
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointercancel', onCancel);
    };
  }, []);

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest('input, .builder')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      ctrlRef.current?.next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      ctrlRef.current?.prev();
    }
  }, []);

  const cur = FLAVOURS[scene.cur];
  const inc = scene.incoming !== null ? FLAVOURS[scene.incoming] : null;

  return (
    <section
      ref={rootRef}
      id="shakes"
      className="hero"
      data-header="hero"
      data-follower
      aria-roledescription="carousel"
      aria-label="Thickshakes"
      onKeyDown={onKeyDown}
    >
      <div className="hero__bg">
        <Backdrop key={cur.slug} flavour={cur} role="cur" />
        {inc && <Backdrop key={inc.slug} flavour={inc} role="in" />}
        {/* The incoming word is not clipped: its letters exchange over both colours, as in the reference. */}
        {inc && (
          <div className="backdrop__in-word" data-bg-word="in" aria-hidden="true">
            <BgWord flavour={inc} />
          </div>
        )}
        <div className="hero__grain" aria-hidden="true" />
      </div>
      <div className="hero__stage">
        <div className="hero__art">
          <ShakeArtwork key={cur.slug} flavour={cur} role="cur" priority={scene.cur === 0} />
          {inc && <ShakeArtwork key={inc.slug} flavour={inc} role="in" />}
        </div>
        <div className="hero__copy" aria-live="off">
          <FlavourCopy key={cur.slug} flavour={cur} role="cur" />
          {inc && <FlavourCopy key={inc.slug} flavour={inc} role="in" />}
        </div>
        <FlavourRail
          active={rail}
          onPick={(i) => ctrlRef.current?.go(i)}
          onPrev={() => ctrlRef.current?.prev()}
          onNext={() => ctrlRef.current?.next()}
        />
      </div>
      <Builder index={panel} />
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      <HeroDrips />
    </section>
  );
}
