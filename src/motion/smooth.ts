import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReduced } from './scroll';

let lenis: Lenis | null = null;

/** Inertial wheel scrolling, as in the reference recording. Touch keeps native scrolling. */
export function initSmoothScroll() {
  if (lenis || prefersReduced() || new URLSearchParams(location.search).has('nosmooth')) return () => undefined;
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

/** Scrolls to a position, using the smooth scroller when it is running. */
export function scrollToY(top: number, opts: { immediate?: boolean } = {}) {
  if (lenis) {
    lenis.scrollTo(top, { immediate: opts.immediate, duration: 1.4 });
    return;
  }
  window.scrollTo({ top, behavior: opts.immediate || prefersReduced() ? 'auto' : 'smooth' });
}

export const smoothScroller = () => lenis;
