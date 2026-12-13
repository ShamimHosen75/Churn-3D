// Lets components outside the hero (menu cards, keyboard, QA) drive the one hero controller.
import type { HeroController } from '../motion/heroController';

let controller: HeroController | null = null;
let active = 0;
const listeners = new Set<(i: number) => void>();

export const heroBus = {
  attach(c: HeroController | null) {
    controller = c;
  },
  get controller() {
    return controller;
  },
  go(i: number) {
    controller?.go(i);
  },
  setActive(i: number) {
    active = i;
    listeners.forEach((l) => l(i));
  },
  get active() {
    return active;
  },
  subscribe(l: (i: number) => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
