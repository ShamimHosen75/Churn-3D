import { useId } from 'react';
import { FLAVOURS } from '../data/flavours';
import {
  type Config,
  MILKS,
  SIZES,
  SWEETNESSES,
  THICKNESSES,
  formatCents,
  formatUpcharge,
  lineCents,
} from '../lib/pricing';
import { store, useStore } from '../lib/store';

interface Option {
  id: string;
  label: string;
  priceCents: number;
}

function Segmented({
  label,
  name,
  options,
  value,
  onChange,
}: {
  label: string;
  name: string;
  options: Option[];
  value: string;
  onChange: (id: string) => void;
}) {
  const id = useId();
  return (
    <fieldset className="seg-field">
      <legend className="micro" id={id}>
        {label}
      </legend>
      <div className="seg">
        {options.map((o) => (
          <label key={o.id} className="seg__opt">
            <input
              type="radio"
              name={`${name}-${id}`}
              value={o.id}
              checked={value === o.id}
              onChange={() => onChange(o.id)}
            />
            <span className="seg__face">
              <span className="seg__label">{o.label}</span>
              {o.priceCents > 0 && <span className="seg__price">{formatUpcharge(o.priceCents)}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Builder({ index }: { index: number }) {
  const flavour = FLAVOURS[index];
  const config = useStore((s) => s.configs[flavour.slug]);
  const set = (patch: Partial<Config>) => store.updateConfig(flavour.slug, patch);
  const helper = THICKNESSES.find((t) => t.id === config.thickness)?.helper;
  const total = lineCents(flavour, config);

  return (
    <aside className="builder" aria-label={`Build your ${flavour.title}`} id="order">
      <div className="builder__content" data-panel-content>
        <header className="builder__head">
          <h2 className="builder__title">Build yours</h2>
          <p className="builder__flavour">{flavour.title}</p>
        </header>
        <Segmented label="Size" name="size" options={SIZES} value={config.size} onChange={(v) => set({ size: v as Config['size'] })} />
        <Segmented label="Milk" name="milk" options={MILKS} value={config.milk} onChange={(v) => set({ milk: v as Config['milk'] })} />
        <Segmented
          label="Thickness"
          name="thickness"
          options={THICKNESSES}
          value={config.thickness}
          onChange={(v) => set({ thickness: v as Config['thickness'] })}
        />
        <p className="builder__helper" aria-live="polite">
          {helper}
        </p>
        <Segmented
          label="Sweetness"
          name="sweetness"
          options={SWEETNESSES}
          value={config.sweetness}
          onChange={(v) => set({ sweetness: v as Config['sweetness'] })}
        />
        <fieldset className="finish">
          <legend className="micro">Finish</legend>
          {flavour.finishes.map((f) => (
            <label key={f.id} className="finish__row">
              <input
                type="checkbox"
                checked={config.finishes.includes(f.id)}
                onChange={() => store.toggleFinish(flavour.slug, f.id)}
              />
              <span className="finish__box" aria-hidden="true" />
              <span className="finish__label">{f.label}</span>
              <span className="finish__price">{formatUpcharge(f.priceCents)}</span>
            </label>
          ))}
        </fieldset>
        <div className="builder__foot">
          <div className="stepper" role="group" aria-label="Quantity">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => set({ quantity: Math.max(1, config.quantity - 1) })}
              disabled={config.quantity <= 1}
            >
              −
            </button>
            <output aria-live="polite" aria-label="Quantity">
              {config.quantity}
            </output>
            <button type="button" aria-label="Increase quantity" onClick={() => set({ quantity: Math.min(20, config.quantity + 1) })}>
              +
            </button>
          </div>
          <button
            type="button"
            className="add-to-bag"
            onClick={() => {
              store.addToBag(flavour.slug, config);
            }}
          >
            <span>Add to bag</span>
            <span className="add-to-bag__total">{formatCents(total)}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
