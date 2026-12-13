import { useSyncExternalStore } from 'react';
import { FLAVOURS } from '../data/flavours';
import { type Config, defaultConfig } from './pricing';

export interface BagLine {
  key: string;
  slug: string;
  config: Config;
}

interface State {
  configs: Record<string, Config>;
  bag: BagLine[];
  bagOpen: boolean;
  announcement: string;
}

const BAG_KEY = 'churn.bag.v1';

function loadBag(): BagLine[] {
  try {
    const raw = window.localStorage.getItem(BAG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BagLine[];
    return Array.isArray(parsed) ? parsed.filter((l) => FLAVOURS.some((f) => f.slug === l.slug)) : [];
  } catch {
    return [];
  }
}

function saveBag(bag: BagLine[]) {
  try {
    window.localStorage.setItem(BAG_KEY, JSON.stringify(bag));
  } catch {
    /* storage unavailable (private mode, quota) — the bag still works for this visit */
  }
}

let state: State = {
  configs: Object.fromEntries(FLAVOURS.map((f) => [f.slug, defaultConfig()])),
  bag: typeof window === 'undefined' ? [] : loadBag(),
  bagOpen: false,
  announcement: '',
};

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  if (patch.bag) saveBag(state.bag);
  emit();
}

export const store = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  updateConfig(slug: string, patch: Partial<Config>) {
    set({ configs: { ...state.configs, [slug]: { ...state.configs[slug], ...patch } } });
  },
  toggleFinish(slug: string, id: string) {
    const c = state.configs[slug];
    const finishes = c.finishes.includes(id) ? c.finishes.filter((f) => f !== id) : [...c.finishes, id];
    store.updateConfig(slug, { finishes });
  },
  addToBag(slug: string, config: Config) {
    const sig = JSON.stringify({ ...config, quantity: 0, finishes: [...config.finishes].sort() });
    const key = `${slug}:${sig}`;
    const existing = state.bag.find((l) => l.key === key);
    const bag = existing
      ? state.bag.map((l) =>
          l.key === key ? { ...l, config: { ...l.config, quantity: l.config.quantity + config.quantity } } : l,
        )
      : [...state.bag, { key, slug, config: { ...config, finishes: [...config.finishes] } }];
    const title = FLAVOURS.find((f) => f.slug === slug)?.title ?? slug;
    set({ bag, announcement: `Added ${config.quantity} × ${title} to your bag.` });
  },
  setLineQuantity(key: string, quantity: number) {
    if (quantity < 1) return store.removeLine(key);
    set({ bag: state.bag.map((l) => (l.key === key ? { ...l, config: { ...l.config, quantity } } : l)) });
  },
  removeLine(key: string) {
    set({ bag: state.bag.filter((l) => l.key !== key), announcement: 'Item removed from your bag.' });
  },
  setBagOpen(bagOpen: boolean) {
    set({ bagOpen });
  },
};

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => selector(state), () => selector(state));
}
