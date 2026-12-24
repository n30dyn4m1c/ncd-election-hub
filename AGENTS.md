# AGENTS.md

Static voter-information site for the five National Capital District (Port Moresby) seats in PNG's 2027 election. `build.mjs` fills `src/` templates from `data/*.json` into `_site/`, which GitHub Pages serves. The site is public and makes a credibility promise (at `/about/`), so correctness of facts and sources matters more than features.

## Commands

```bash
npm run check                          # validate data → node:test → build → check-site. Under 1 s, no install needed
node --test tests/engine.test.mjs      # one test file
node --test --test-name-pattern="about page" "tests/*.test.mjs"   # tests by name
node scripts/validate-data.mjs         # data only
node build.mjs                         # build _site/ only
npm ci && npm run check:browser        # Chromium at 360 px, JS on/off, axe light+dark (~1 min)
python3 -m http.server -d _site 8765   # preview
```

There is no linter, formatter or typecheck. Match the surrounding style: ES modules, double quotes, semicolons, dense one-line helpers.

## Hard constraints

- **Node built-ins only** in `build.mjs`, `src/` and `scripts/` (except `check-browser.mjs`). Never add runtime dependencies; `playwright` and `axe-core` are dev-only and pinned exactly.
- **No third-party resources.** Pages may not load scripts, styles, fonts, images or frames from any other host (`RESOURCE_HOSTS = []` in `scripts/check-site.mjs`). Plain `<a href>` links to sources are fine. No CDNs, Google Fonts, analytics or embeds.
- **Every page** needs `lang`, a `<title>`, a meta description, exactly one `<h1>`, and a `<footer>` containing `footer(path)` from `src/layout.mjs` (independence statement, pngec.gov.pg link, `/about/` link, contact email). `check-site` fails otherwise.
- **Content pages must work without JavaScript** (h1 visible, no sideways scroll at 360 px). Only paths under `count-lab/` or `tools/` are "tools", exempt from no-JS and given the larger gzip budget (150 KB vs 30 KB). That prefix list is duplicated in `check-site.mjs` and `check-browser.mjs`; change both together.
- **Never put facts as literals in templates.** Dates, seats and sources live in `data/` and reach pages through `{{@token}}` or generated HTML. If a fact appears on two pages, it belongs in `data/`.
- **Never invent or upgrade facts.** A date may leave `"status": "unconfirmed"` only if its source has `"official": true` (PNGEC, National Gazette, government). Newspapers are never official. A `changed` date must record `previous.start`. Do not fabricate URLs, retrieval dates or figures; leave `null` and say so.
- IMPORTANT: **The Count Lab engine is frozen by a golden test** (`tests/engine.test.mjs`), run against both `src/count-lab/index.html` and the built page. Do not edit code inside `<script id="engine">` unless the task is to change simulator output. If it is, say so explicitly, get the user's agreement, then update `GOLDEN` in the same commit with the reason.

## Architecture

- `build.mjs`: `fill()` handles tokens; `renderPages()` lists **every output file explicitly**. A new page or asset is not built until you add it there (or return it from a generator like `seatPages`).
- Tokens: `{{@footer}}`, `{{@independence}}`, `{{@dates}}`, `{{@dates:short}}`, `{{@seats}}`, `{{@date:<id>.<start|end>[:daymonth]}}`. An unknown or unfillable token throws; that is intended. Add new tokens in the `fill()` switch, with a test in `tests/build.test.mjs`.
- Two page styles:
  - Hand-written HTML templates (`src/home.html`, `src/count-lab/index.html`) that use tokens. Count Lab is a single 1,900-line file with its **own inline CSS** (not `site.css`), the engine script, then a UI script.
  - Generated pages (`src/about.mjs`) built with `page({...})` from `src/layout.mjs`, using `src/assets/site.css`. Prefer this for new content pages.
- In generated HTML, pass every value from `data/` through `esc()`. `lede` and `body` are raw HTML.
- Links are relative. Use `rel(path)` from `layout.mjs` for the root prefix; never root-absolute `/…` (the Pages URL may have a subpath). Every internal link must resolve to a built file.
- Light and dark follow the device through `prefers-color-scheme`, with no JavaScript. Every page needs both light and dark colours that pass axe contrast (light `--muted` was darkened to `#606C66` for this). Dark-mode variables are duplicated in `site.css` and Count Lab's inline `<style>`.
- Count Lab is hibernated: still built at `/count-lab/` so old links work, and still covered by the golden test, but no other page links to it (a test checks this). It saves user state in `localStorage` key `mcl3` (`{v:3, state}`). If you change the state shape, migrate or bump the key so saved plans don't break.
- `data/` areas: `sources`, `dates`, `seats`, `places`, `ballot`. Schemas and enums are in `scripts/validate-data.mjs`; update the validator and `tests/validate.test.mjs` when you add a field or kind. All source URLs must be `https`.
- `CONTACT_EMAIL` in `src/layout.mjs` is the owner's address, shown in every footer and on `/about/`. Change it only when the owner asks, and never to a made-up or placeholder one. If it is `null`, the footer leaves it out and `/about/` points to GitHub issues.
- Tests must never expect a particular live date, figure, status or suburb, or a data edit will block publishing. Tests about rendering or validation start from `tests/fixture.mjs`; tests over the real data loop over whatever is there.

## Data phase

For 14 days after the launch clean-up deploys, change only `data/*.json`, unless a real tester reports a broken page. Corrections are the one standing exception: they are bullets in `src/about.mjs`.

- Dates stay `unconfirmed` until an official source backs them. News reports conflict on polling starting 19 or 26 June 2027.
- A 2022 result is `final` only if its source says so. The mirror pages recorded so far all say "not final"; `results.pngec.gov.pg` was returning 502 on 2026-12-20.
- Motu-Koita stays `pending` until gazetted.
- Keep the `nominations` and `polling` date ids, and an `end` on `nominations`: Count Lab's page is filled from them.
- Launch is done when at least five residents (North-East, North-West, South and a Motu-Koita village) have tried `/vote/which-seat/` on mobile data, and at least one correction or missing suburb from them has shipped.

## Verification before finishing

1. `npm run check`: must end with every area `OK`.
2. If you touched HTML, CSS, layout, colours or any client JS: `npm ci` (once) then `npm run check:browser`. Every line must start `OK`. Overflow is also tested with a wide fallback font, so allow long labels to wrap (`white-space: nowrap` caused a CI-only failure before).
3. For a new data-driven page, add a `node:test` that renders it via `renderPages()` or the generator, and asserts the data appears (see `tests/seats.test.mjs`).
4. Never commit `_site/` or `node_modules/`.

## Writing and copy

- Site copy is plain, short English for a general PNG audience, in British/PNG spelling (enrolment, licence, kina as `K2,500`). Say "PNGEC" or "PNG Electoral Commission". Never imply the site is official.
- If a change alters a published fact, add a dated one-line bullet at the top of `CORRECTIONS` in `src/about.mjs`, saying what was wrong and what is right now.
- Keep `README.md` in step when you add top-level paths, data files or commands. Its path table is the human-facing index.

## Git / PR

- Commit subject: imperative, plain-English description of the user-visible effect (e.g. "Stop the Count Lab overflowing at 360 px when fallback fonts are wide"). The body explains why in short bullets or prose.
- CI (`.github/workflows/pages.yml`) runs `check` on every push and PR, and `browser` only when started by hand from the Actions tab. Deploy happens only from `main` after `check` passes, so a red check blocks publishing. `main` has no other gate: run `npm run check:browser` yourself before merging a layout or CSS change.
