import { memo } from 'react';
import { artFor } from '../data/art';
import type { Flavour } from '../data/flavours';

interface Props {
  flavour: Flavour;
  role: 'cur' | 'in';
  priority?: boolean;
}

/** One flavour's product group. Each art layer is an independent element so the swap can move them separately. */
export const ShakeArtwork = memo(function ShakeArtwork({ flavour, role, priority }: Props) {
  const art = artFor(flavour.slug);
  return (
    <div className="scene" data-scene={role} aria-hidden="true">
      {art.layers.map((l) => (
        <div
          key={l.id}
          className={`layer layer--${l.id}`}
          data-layer={l.id}
          data-depth={l.depth}
          style={{
            left: `calc(${l.box[0]} * var(--u))`,
            top: `calc(${l.box[1]} * var(--u))`,
            width: `calc(${l.box[2]} * var(--u))`,
            height: `calc(${l.box[3]} * var(--u))`,
          }}
        >
          <div className={`float float--${l.float}`}>
            <div className="parallax" style={{ ['--k' as string]: l.depth - 0.9 }}>
              <img
                src={l.src}
                alt=""
                draggable={false}
                decoding={priority ? 'sync' : 'async'}
                fetchPriority={priority && l.id === 'glass' ? 'high' : 'auto'}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
});
