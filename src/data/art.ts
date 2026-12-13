import placements from './art-placements.json';

type Box = [number, number, number, number];

const urls = import.meta.glob('../assets/art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<
  string,
  string
>;
const url = (name: string) => {
  const u = urls[`../assets/art/${name}.webp`];
  if (!u) throw new Error(`Missing art asset ${name}`);
  return u;
};

export type LayerId = 'glass' | 'scoop' | 'a' | 'b' | 'c' | 'fg';
export interface Layer {
  id: LayerId;
  src: string;
  /** x, y, width, height in the 1280 × 760 reference frame. */
  box: Box;
  /** How much farther than the glass this layer travels during a swap. */
  depth: number;
  /** Ambient float animation variant. */
  float: number;
}

export interface FlavourArt {
  layers: Layer[];
  glassCx: number;
  thumb: string;
  tile: string;
  tileSize: [number, number];
  scoop: string;
  scoopSize: [number, number];
  cardItem: string;
  cardItemSize: [number, number];
  glass: string;
  glassBox: Box;
  cardGlass: string;
  cardGlassSize: [number, number];
}

type Raw = {
  glass: Box;
  glassCx: number;
  scoop: Box;
  a: Box;
  b: Box;
  c: Box;
  fg: Box;
  tile: [number, number];
  cardItem: [number, number];
  scoopSize: [number, number];
  cardGlass: [number, number];
};

const raw = placements as unknown as Record<string, Raw> & { emptyGlass: [number, number] };

const DEPTH: Record<LayerId, number> = { glass: 1, scoop: 1.22, a: 1.32, b: 1.38, c: 1.18, fg: 1.75 };
const FLOAT: Record<LayerId, number> = { glass: 0, scoop: 1, a: 2, b: 3, c: 4, fg: 5 };

export function artFor(slug: string): FlavourArt {
  const r = raw[slug];
  const ids: LayerId[] = ['fg', 'scoop', 'c', 'glass', 'a', 'b'];
  return {
    layers: ids.map((id) => ({ id, src: url(`${slug}-${id}`), box: r[id], depth: DEPTH[id], float: FLOAT[id] })),
    glassCx: r.glassCx,
    thumb: url(`${slug}-thumb`),
    tile: url(`${slug}-tile`),
    tileSize: r.tile,
    scoop: url(`${slug}-scoop`),
    scoopSize: r.scoopSize,
    cardItem: url(`${slug}-card-item`),
    cardItemSize: r.cardItem,
    glass: url(`${slug}-glass`),
    glassBox: r.glass,
    cardGlass: url(`${slug}-card-glass`),
    cardGlassSize: r.cardGlass,
  };
}

export const EMPTY_GLASS = { src: url('empty-glass'), size: raw.emptyGlass };

/** Decode the art for a flavour ahead of time so a swap never waits on image decoding. */
export function predecode(slug: string) {
  for (const l of artFor(slug).layers) {
    const img = new Image();
    img.src = l.src;
    img.decode?.().catch(() => undefined);
  }
}
