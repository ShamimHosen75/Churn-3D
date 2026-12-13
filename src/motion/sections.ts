import gsap from 'gsap';
import { ScrollTrigger } from './scroll';

// Full motion unless calm mode (?calm) is on; see motion/scroll.ts.
const calm = document.documentElement.classList.contains('calm');
const FULL = calm ? 'not all' : 'all';
const REDUCED = calm ? 'all' : 'not all';

/**
 * Scroll choreography for everything below the hero fold, modelled on the reference recording:
 * the hero lifts away with depth while its drips stretch, headings rise letter by letter,
 * cards and tiles stack up, the marquee is pushed by the scroll, and the footer pours in.
 */
export function initSectionMotion() {
  const mm = gsap.matchMedia();

  mm.add(FULL, () => {
    const hero = document.querySelector<HTMLElement>('.hero');
    // The hero exit is a CSS variable so it composes with the swap transforms.
    if (hero) {
      ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (st) => hero.style.setProperty('--hx', st.progress.toFixed(4)),
        onLeaveBack: () => hero.style.setProperty('--hx', '0'),
      });
    }

    // Big headings: letters rise out of a mask, staggered.
    gsap.utils.toArray<HTMLElement>('[data-rise]').forEach((title) => {
      const fade = title.dataset.rise === 'fade';
      gsap.from(title.querySelectorAll('[data-rise-char]'), {
        yPercent: fade ? 60 : 115,
        opacity: fade ? 0 : 1,
        rotate: 7,
        duration: 1.05,
        ease: 'expo.out',
        stagger: 0.035,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: title, start: 'top 85%', once: true },
      });
    });

    // Supporting lines fade up after their heading.
    gsap.utils.toArray<HTMLElement>('[data-fade]').forEach((el) => {
      gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        delay: Number(el.dataset.fade) || 0,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });

    // Menu cards and ingredient tiles stack up in rows.
    for (const sel of ['.menu__grid > .card', '.tiles > .tile']) {
      gsap.set(sel, { y: 120, opacity: 0, rotate: (i) => (i % 3 === 0 ? -2.5 : i % 3 === 2 ? 2.5 : 0) });
      ScrollTrigger.batch(sel, {
        start: 'top 92%',
        once: true,
        onEnter: (els) =>
          gsap.to(els, { y: 0, opacity: 1, rotate: 0, duration: 1.15, ease: 'expo.out', stagger: 0.11, clearProps: 'transform,opacity' }),
      });
    }

    // Inside each card and tile, the art drifts against the scroll. Driven through --sp (-1 → 1)
    // so it composes with the hover transforms in CSS.
    gsap.utils.toArray<HTMLElement>('.card, .tile').forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (st) => el.style.setProperty('--sp', (st.progress * 2 - 1).toFixed(4)),
      });
    });

    // Marquee: the page scroll pushes the band along on top of its slow drift.
    const drift = document.querySelector('.marquee__drift');
    if (drift) {
      gsap.fromTo(
        drift,
        { xPercent: 0 },
        { xPercent: -22, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 0.4 } },
      );
    }

    // Footer: the empty glass rises and tips upright, the wordmark drips stretch down.
    const glass = document.querySelector('.footer__glass img');
    if (glass) {
      gsap.from(glass, {
        y: 140,
        rotate: -14,
        opacity: 0,
        duration: 1.5,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.footer__glass', start: 'top 92%', once: true },
      });
    }
    const drips = gsap.utils.toArray<HTMLElement>('.wordmark__drip');
    if (drips.length) {
      gsap.fromTo(
        drips,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          stagger: 0.04,
          scrollTrigger: { trigger: '.wordmark', start: 'top 95%', end: 'bottom bottom', scrub: 0.6 },
        },
      );
    }
  });

  mm.add(REDUCED, () => {
    // Gentle fades only: nothing travels.
    gsap.utils.toArray<HTMLElement>('[data-rise], [data-fade], .menu__grid > .card, .tiles > .tile, .footer__glass').forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        duration: 0.6,
        ease: 'power1.out',
        clearProps: 'opacity',
        scrollTrigger: { trigger: el, start: 'top 95%', once: true },
      });
    });
  });

  // Images load lazily and fonts swap in; re-measure once things settle.
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener('load', refresh);
  document.fonts?.ready.then(refresh);

  return () => {
    window.removeEventListener('load', refresh);
    mm.revert();
  };
}
