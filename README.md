# CHURN — thick shake parlour

Interactive static site for the CHURN concept brand, built from the 17.37 s reference screen recording
(1280 × 760, 30 fps). Vite + React + TypeScript, authored CSS, GSAP (one hero timeline + ScrollTrigger reveals).
No backend, accounts or payments.

## Commands

```bash
npm install
npm run dev        # http://localhost:5173  (QA hooks enabled)
npm test           # pricing unit tests (vitest)
npm run typecheck
npm run build      # static output in dist/ (relative asset paths — host from any folder)
npm run preview    # serves dist/ on http://localhost:4173
npm run qa -- http://localhost:4173/ /path/to/reference.mp4   # interaction + visual QA (needs Playwright + ffmpeg)
```

`npm run qa` writes captures to `qa-output/` (git-ignored). With the reference MP4 path it also writes
side-by-side (`cmp-*.png`) and 50 % overlay (`overlay-*.png`) comparisons for each settled flavour and the
first crossover at source frames 30, 33, 36, 39, 42 and 48. The MP4 itself is never copied into the repo or the build.

## Structure

| Path | What it owns |
| --- | --- |
| `src/data/flavours.ts` | Typed data for the six products: copy, tags, prices (integer cents), palette, finishes, ingredient tile |
| `src/data/art.ts`, `art-placements.json` | Art layers per flavour and their positions in the 1280 × 760 reference frame |
| `src/lib/pricing.ts` | Builder options and price maths (`pricing.test.ts`) |
| `src/lib/store.ts` | Per-product builder state, bag (persisted to `localStorage` only) |
| `src/motion/heroController.ts` | The single interrupt-safe swap controller. Every value is a pure function of time, so it can be seeked |
| `src/motion/liquid.ts` | Deterministic liquid-wipe contour (12 lobes + hanging drops) rendered as a CSS `clip-path: path()` |
| `src/components/*` | Header, ShakeHero, ShakeArtwork, FlavourCopy, Builder, FlavourRail, HeroDrips, MenuSection, IngredientsSection, FlavourMarquee, Story, NewsletterFooter, BagDrawer, DragFollower |
| `tools/` | Python scripts used to cut the art out of the recording (rembg/BiRefNet) and export WebP |

Hero layout uses a calibration unit `--u` (1u = 1 px at 1280 × 760), so the desktop composition scales without
changing wraps. Under 820 px the hero restacks: copy, artwork window, rail, then the full builder.

## Motion

- `src/motion/smooth.ts`: Lenis inertial wheel scrolling, ticked by GSAP and synced to ScrollTrigger. Touch keeps native scrolling. Add `?nosmooth` to turn it off.
- `src/motion/intro.ts`: the hero's page-load entrance (word rises, glass lifts, ingredients pop in, copy, panel and rail settle). A swap settles it first. It is skipped under `?qa` unless `&intro` is added.
- `src/motion/sections.ts`: scroll choreography. The hero exit drives `--hx` (art lifts, word sinks, drips stretch); headings marked `data-rise` rise letter by letter; `data-fade` lines fade up; cards and tiles stack in by row; card and tile art drift via `--sp`; the marquee is pushed by the scroll; the footer glass rises and the wordmark drips stretch.
- Scroll-linked values go through CSS variables and the individual `translate` / `scale` / `rotate` properties, so they compose with the swap controller's and hover transforms.
- Motion plays for everyone, including when the OS asks for reduced motion (the owner's choice). Add `?calm` to the URL for a calm mode: no smooth scroll or travel, instant swaps, short fades.

## QA hooks

Open the site with `?qa` (or any dev build) and use `window.__churn` in the console:
`next()`, `prev()`, `go(i)`, `pause()`, `seek(seconds)`, `seekFrame(f)` (source frame of the first swap, f27 = start),
`complete()`, `freezeAmbient(true)`. Nothing advances on its own — the flavour only changes on user input.

## Inferred behaviour (not shown in the recording)

- Thickness helper text for Sippable and Spoon-only; the filter category of Ube Moon (set to Nut).
- ORDER NOW scrolls to the hero and focuses the builder. ADD + adds one default drink. Explore flavour selects it and returns to the hero.
- The bag drawer has no checkout; it says so. The newsletter validates locally and states that sign-ups aren't connected — no email is sent or stored.
- Instagram / TikTok / Recipe cards are plain text until real URLs exist.

## Assets and replacement notes

All product art was cut from settled frames of the recording (no original source files were supplied), so it is
limited to the recording's resolution (sharp at 1×, slightly soft on 2× screens). To replace, drop higher-resolution
transparent WebP/PNG files with the same names into `src/assets/art/` and adjust boxes in `art-placements.json`.

| File | Intended size | Known difference from the reference |
| --- | --- | --- |
| `{flavour}-glass.webp` | ~400 × 535 | Glass, ribbon, splash and topping are one layer (they overlap in every frame), so ribbon/splash can't move independently of the glass |
| `{flavour}-scoop.webp` | ~90 × 105 | Taken from the menu cards (hero scoops had text behind them) |
| `{flavour}-a/b/c.webp` | 40–90 px | Small side ingredients, cut individually |
| `{flavour}-fg.webp` | ~150–270 px | The defocused foreground pieces are the ingredient-tile cut-outs re-blurred, not the original blurred pixels |
| `{flavour}-card-glass.webp` | ~112 × 290 | Cherry glass top was under the header in the source frame, so the stem is slightly clipped |
| `{flavour}-thumb.webp` | 112 × 112 | Generated from the glass layer, not the original rail thumbnails |
| `empty-glass.webp` | 196 × 368 | Opaque on black, shown with `mix-blend-mode: screen` on the dark footer |

Fonts are licensed open fonts, self-hosted through Fontsource: Archivo variable (wide 125 % / 900 for the logo and
display, condensed for slogans, normal for UI), Instrument Serif (titles and italic quote) and Space Mono (micro-labels).
The original typefaces are unknown; these are close matches, not exact.
