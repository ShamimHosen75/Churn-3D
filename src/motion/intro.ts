import gsap from 'gsap';
import { setIntro } from './heroController';
import { prefersReduced } from './scroll';

/**
 * Page-load entrance for the hero: the background word rises, the glass lifts into place,
 * ingredients pop in around it, then copy, panel and rail settle. Any swap settles it first.
 */
export function playHeroIntro(root: HTMLElement) {
  const params = new URLSearchParams(location.search);
  // QA compares settled frames, so the intro only runs there when asked for.
  if (params.has('qa') && !params.has('intro')) return () => undefined;

  const q = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));
  const header = document.querySelector<HTMLElement>('.header');
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => setIntro(null) });

  if (prefersReduced()) {
    tl.from([root.querySelector('.hero__stage'), root.querySelector('.builder')], { opacity: 0, duration: 0.6, ease: 'power1.out', clearProps: 'opacity' });
    setIntro(tl);
    return () => tl.kill();
  }

  const layers = q('[data-scene="cur"] [data-layer]');
  const glass = layers.filter((l) => l.dataset.layer === 'glass');
  const fg = layers.filter((l) => l.dataset.layer === 'fg');
  const bits = layers.filter((l) => l.dataset.layer !== 'glass' && l.dataset.layer !== 'fg');
  const clear = 'transform,opacity,filter';

  tl.from(q('[data-bg="cur"] [data-char]'), { yPercent: 70, opacity: 0, duration: 1.3, stagger: 0.07, clearProps: clear }, 0)
    .from(glass, { y: () => window.innerHeight * 0.45, scale: 0.86, opacity: 0, duration: 1.4, clearProps: clear }, 0.15)
    .from(
      bits,
      {
        scale: 0.2,
        opacity: 0,
        rotate: (i) => (i % 2 ? 40 : -40),
        x: (_i: number, el: HTMLElement) => (el.offsetLeft + el.offsetWidth / 2 < root.clientWidth * 0.36 ? 90 : -90),
        y: 60,
        duration: 1.2,
        ease: 'back.out(1.5)',
        stagger: 0.09,
        clearProps: clear,
      },
      0.5,
    )
    .from(fg, { scale: 1.35, opacity: 0, filter: 'blur(30px)', duration: 1.4, clearProps: clear }, 0.45)
    .from(q('[data-copy="cur"] .copy__eyebrow'), { y: 20, opacity: 0, duration: 0.8, clearProps: clear }, 0.45)
    .from(q('[data-copy="cur"] .copy__char'), { yPercent: 90, opacity: 0, rotate: 6, duration: 0.9, stagger: 0.035, clearProps: clear }, 0.5)
    .from(
      q('[data-copy="cur"] .copy__slogan, [data-copy="cur"] .copy__body, [data-copy="cur"] .tag, [data-copy="cur"] .copy__price'),
      { y: 26, opacity: 0, duration: 0.9, stagger: 0.06, clearProps: clear },
      0.75,
    )
    .from(root.querySelector('.builder'), { x: 70, opacity: 0, duration: 1.2, clearProps: clear }, 0.55)
    .from(q('.builder [data-panel-content] > *'), { y: 18, opacity: 0, duration: 0.8, stagger: 0.05, clearProps: clear }, 0.75)
    .from(root.querySelector('.rail'), { y: 40, opacity: 0, duration: 1, clearProps: clear }, 0.9)
    .from(q('.rail__thumbs > li:not(.rail__ring)'), { scale: 0.4, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'back.out(2)', clearProps: clear }, 1);
  if (header) tl.from(header, { y: -40, opacity: 0, duration: 1, clearProps: clear }, 0.2);

  setIntro(tl);
  return () => {
    tl.progress(1).kill();
    setIntro(null);
  };
}
