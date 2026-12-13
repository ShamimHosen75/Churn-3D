import { artFor } from '../data/art';
import { FLAVOURS, pad2 } from '../data/flavours';

interface Props {
  active: number;
  onPick: (i: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function FlavourRail({ active, onPick, onPrev, onNext }: Props) {
  return (
    <nav className="rail" aria-label="Flavours">
      <div className="rail__row">
        <button type="button" className="rail__arrow" onClick={onPrev} aria-label="Previous flavour">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14.5 6.5 9 12l5.5 5.5" />
          </svg>
        </button>
        <ul className="rail__thumbs" style={{ ['--active' as string]: active }}>
          <li className="rail__ring" aria-hidden="true" />
          {FLAVOURS.map((f, i) => (
            <li key={f.slug}>
              <button
                type="button"
                className={`rail__thumb${i === active ? ' is-active' : ''}`}
                style={{ ['--thumb-bg' as string]: f.palette.glow }}
                aria-label={`${f.title}, ${i + 1} of ${FLAVOURS.length}`}
                aria-current={i === active ? 'true' : undefined}
                onClick={() => onPick(i)}
              >
                <img src={artFor(f.slug).thumb} alt="" draggable={false} />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="rail__arrow" onClick={onNext} aria-label="Next flavour">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9.5 6.5 15 12l-5.5 5.5" />
          </svg>
        </button>
      </div>
      <div className="rail__meta" aria-hidden="true">
        <span className="rail__count">
          <b>{pad2(active + 1)}</b> / {pad2(FLAVOURS.length)}
        </span>
        <span className="rail__progress">
          <span style={{ transform: `scaleX(${(active + 1) / FLAVOURS.length})` }} />
        </span>
        <span>Drag to explore</span>
      </div>
    </nav>
  );
}
