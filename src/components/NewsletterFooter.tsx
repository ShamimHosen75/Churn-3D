import { useState } from 'react';
import { EMPTY_GLASS } from '../data/art';
import { RiseLines } from './RiseText';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Drips under the wordmark: x (% of wordmark width), length (em), width (em)
const DRIPS: [number, number, number][] = [
  [5.6, 0.16, 0.085], [12.4, 0.09, 0.07], [23.6, 0.1, 0.08], [38.4, 0.08, 0.075], [50.4, 0.33, 0.065],
  [63.2, 0.11, 0.075], [77.4, 0.06, 0.07], [96.6, 0.08, 0.075],
];

export function NewsletterFooter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{ kind: 'error' | 'info'; text: string } | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setStatus({ kind: 'error', text: 'That doesn’t look like an email address yet.' });
      return;
    }
    // No newsletter endpoint has been configured, so nothing is sent or stored.
    setEmail('');
    setStatus({
      kind: 'info',
      text: 'Looks good — but sign-ups aren’t connected yet, so nothing was sent or saved.',
    });
  };

  return (
    <footer id="visit" className="footer" data-header="dark" tabIndex={-1}>
      <div className="footer__grid">
        <div className="footer__signup">
          <h2 className="footer__title" data-rise>
            <RiseLines lines={['Be first', 'to', 'the', 'next', 'pour.']} />
          </h2>
          <p className="footer__note" data-fade="0.15">
            New flavours land on the first Friday of every month. Get the recipe card a week early.
          </p>
          <form className="signup" onSubmit={submit} noValidate data-fade="0.25">
            <label htmlFor="signup-email" className="sr-only">
              Email address
            </label>
            <input
              id="signup-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="your@email.com"
              value={email}
              aria-invalid={status?.kind === 'error' || undefined}
              aria-describedby="signup-status"
              onChange={(e) => {
                setEmail(e.target.value);
                if (status?.kind === 'error') setStatus(null);
              }}
            />
            <button type="submit" className="pill">
              Count me in
            </button>
          </form>
          <p id="signup-status" className={`signup__status${status ? ' is-' + status.kind : ''}`} role="status">
            {status?.text}
          </p>
        </div>
        <figure className="footer__glass">
          <img src={EMPTY_GLASS.src} alt="An empty fluted shake glass" loading="lazy" width={EMPTY_GLASS.size[0]} height={EMPTY_GLASS.size[1]} />
          <figcaption className="micro">07 / ??? · The glass is empty. For now.</figcaption>
        </figure>
        <div className="footer__cols" data-fade="0.2">
          <div>
            <h3 className="micro">Visit</h3>
            <ul>
              <li>14 Larder Lane</li>
              <li>Harbourside</li>
              <li>Open the door, follow the hum</li>
            </ul>
          </div>
          <div>
            <h3 className="micro">Hours</h3>
            <ul>
              <li>Mon–Thu 11–22</li>
              <li>Fri–Sat 11–24</li>
              <li>Sun 12–20</li>
            </ul>
          </div>
          <div>
            <h3 className="micro">Follow</h3>
            {/* Plain text until real profile URLs are supplied. */}
            <ul>
              <li>Instagram</li>
              <li>TikTok</li>
              <li>Recipe cards</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="wordmark" aria-hidden="true">
        <span className="wordmark__text" data-rise="fade">
          {'CHURN'.split('').map((c, i) => (
            <span key={i} data-rise-char>
              {c}
            </span>
          ))}
        </span>
        {DRIPS.map(([x, len, w], i) => (
          <span
            key={i}
            className="wordmark__drip"
            style={{ left: `${x}%`, ['--len' as string]: `${len}em`, ['--w' as string]: `${w}em` }}
          />
        ))}
      </div>
      <div className="footer__base micro">
        <span>© 2026 CHURN Thick Shake Parlour · A concept brand</span>
        <span>So thick the straw stands up.</span>
      </div>
    </footer>
  );
}
