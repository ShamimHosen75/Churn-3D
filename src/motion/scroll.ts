import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Adds a class once the element scrolls into view. Content is visible without JS and with reduced motion. */
export function revealOnce(el: HTMLElement, cls: string) {
  if (prefersReduced()) {
    el.classList.add(cls, 'no-anim');
    return () => undefined;
  }
  el.classList.add('will-reveal');
  const st = ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter: () => el.classList.add(cls),
  });
  // If the page is reloaded below the element, reveal immediately.
  if (el.getBoundingClientRect().top < window.innerHeight * 0.85) el.classList.add(cls);
  return () => st.kill();
}

/** Scrubbed word-by-word brightening, for the story quote. */
export function scrubWords(container: HTMLElement) {
  const words = container.querySelectorAll<HTMLElement>('[data-word]');
  if (prefersReduced()) return () => undefined;
  const tween = gsap.fromTo(
    words,
    { opacity: 0.18 },
    {
      opacity: 1,
      ease: 'none',
      stagger: 0.08,
      scrollTrigger: { trigger: container, start: 'top 80%', end: 'bottom 55%', scrub: 0.6 },
    },
  );
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
    gsap.set(words, { clearProps: 'opacity' });
  };
}

export { ScrollTrigger };
