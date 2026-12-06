# AGENTS.md

Static voter-information site for the five National Capital District (Port Moresby) seats in PNG's 2027 election. `build.mjs` fills `src/` templates from `data/*.json` into `_site/`, which GitHub Pages serves. The site is public and makes a credibility promise (the charter at `/about/`), so correctness of facts and sources matters more than features.

## Commands

```bash
npm run check                          # validate data → node:test → build → check-site. Under 1 s, no install needed
node --test tests/engine.test.mjs      # one test file
node --test --test-name-pattern="trust pages" "tests/*.test.mjs"   # tests by name
node scripts/validate-data.mjs         # data only
node build.mjs                         # build _site/ only
npm ci && npm run check:browser        # Chromium at 360 px, JS on/off, axe light+dark, theme switch (~1 min)
python3 -m http.server -d _site 8765   # preview
```

There is no linter, formatter or typecheck. Match the surrounding style: ES modules, double quotes, semicolons, dense one-line helpers.

## Hard constraints

- **Node built-ins only** in `build.mjs`, `src/` and `scripts/` (except `check-browser.mjs`). Never add runtime dependencies; `playwright` and `axe-core` are dev-only and pinned exactly.
- **No third-party resources.** Pages may not load scripts, styles, fonts, images or frames from any other host (`RESOURCE_HOSTS = []` in `scripts/check-site.mjs`). Plain `<a href>` links to sources are fine. No CDNs, Google Fonts, analytics or embeds.
- **Every page** needs `lang`, a `<title>`, a meta description, exactly one `<h1>`, and a `<footer>` containing `footer(path)` from `src/layout.mjs` (independence statement, pngec.gov.pg link, five trust links, theme switch). `check-site` fails otherwise.
- **Content pages must work without JavaScript** (h1 visible, no sideways scroll at 360 px). Only paths under `count-lab/` or `tools/` are "tools", exempt from no-JS and given the larger gzip budget (150 KB vs 30 KB). That prefix list is duplicated in `check-site.mjs` and `check-browser.mjs`; change both together.
- **Never put facts as literals in templates.** Dates, seats and sources live in `data/` and reach pages through `{{@token}}` or generated HTML. If a fact appears on two pages, it belongs in `data/`.
- **Never invent or upgrade facts.** A date may leave `"status": "unconfirmed"` only if its source has `"official": true` (PNGEC, National Gazette, government). Newspapers are never official. A `changed` date must record `previous.start`. Do not fabricate URLs, retrieval dates or figures; leave `null` and say so.
- IMPORTANT: **The Count Lab engine is frozen by a golden test** (`tests/engine.test.mjs`), run against both `src/count-lab/index.html` and the built page. Do not edit code inside `<script id="engine">` unless the task is to change simulator output. If it is, say so explicitly, get the user's agreement, then update `GOLDEN` in the same commit with the reason.

## Architecture

- `build.mjs`: `fill()` handles tokens; `renderPages()` lists **every output file explicitly**. A new page or asset is not built until you add it there (or return it from a generator like `aboutPages`).
- Tokens: `{{@footer}}`, `{{@theme-head}}`, `{{@independence}}`, `{{@dates}}`, `{{@dates:short}}`, `{{@seats}}`, `{{@date:<id>.<start|end>[:daymonth]}}`. An unknown or unfillable token throws; that is intended. Add new tokens in the `fill()` switch, with a test in `tests/build.test.mjs`.
- Two page styles:
  - Hand-written HTML templates (`src/home.html`, `src/count-lab/index.html`) that use tokens. Count Lab is a single 1,900-line file with its **own inline CSS** (not `site.css`), the engine script, then a UI script.
  - Generated pages (`src/about.mjs`) built with `page({...})` from `src/layout.mjs`, using `src/assets/site.css`. Prefer this for new content pages.
- In generated HTML, pass every value from `data/` through `esc()`. `lede` and `body` are raw HTML.
- Links are relative. Use `rel(path)` from `layout.mjs` for the root prefix; never root-absolute `/…` (the Pages URL may have a subpath). Every internal link must resolve to a built file.
- Theme: `data-theme="light|dark"` on `<html>`, saved in `localStorage.theme`, and applied before first paint by `THEME_HEAD`. Every page needs both light and dark colours that pass axe contrast (light `--muted` was darkened to `#606C66` for this). Dark-mode variables are duplicated in `site.css` and Count Lab's inline `<style>`.
- Count Lab saves user state in `localStorage` key `mcl3` (`{v:3, state}`). If you change the state shape, migrate or bump the key so saved plans don't break.
- `data/` areas: `sources`, `dates`, `seats`, `funding`, `corrections`, `config`. Schemas and enums are in `scripts/validate-data.mjs`; update the validator and `tests/validate.test.mjs` when you add a field or kind. All source URLs must be `https`.
- `data/config.json` `contact_email` is `null` on purpose (owner decision). Do not set it.

## Audience jobs (`tests/jobs.json`)

This tracks the plan's user jobs. When you ship a feature for a `planned` job, set `"status": "live"` and `"page": "<site path>/"`, and put `data-job="<id>"` on that page's relevant element. `check-site` then requires the page to be **within two links of home**, so link it from `src/home.html` or a page linked from home. The `subtask` codes (F1–F5 done; U, V, M, H, R pending) refer to an implementation plan that is **not in this repo**. Ask the user for its contents rather than guessing scope.

## Verification before finishing

1. `npm run check`: must end with every area `OK`.
2. If you touched HTML, CSS, layout, the theme or any client JS: `npm ci` (once) then `npm run check:browser`. Every line must start `OK`. Overflow is also tested with a wide fallback font, so allow long labels to wrap (`white-space: nowrap` caused a CI-only failure before).
3. For a new data-driven page, add a `node:test` that renders it via `renderPages()` or the generator, and asserts the data appears (see `tests/about.test.mjs`).
4. Never commit `_site/` or `node_modules/`.

## Writing and copy

- Site copy is plain, short English for a general PNG audience, in British/PNG spelling (enrolment, licence, kina as `K2,500`). Say "PNGEC" or "PNG Electoral Commission". Never imply the site is official.
- If a change alters a published fact, add an entry to `data/corrections.json` (`page` is a site path like `"count-lab/"`, not a URL). Record any payment in `data/funding.json`. Both pages build from those files.
- Keep `README.md` in step when you add top-level paths, data files or commands. Its path table is the human-facing index.

## Git / PR

- Commit subject: imperative, plain-English description of the user-visible effect (e.g. "Stop the Count Lab overflowing at 360 px when fallback fonts are wide"). The body explains why in short bullets or prose, citing plan subtask codes when relevant.
- CI (`.github/workflows/pages.yml`) runs `check` and `browser` on every push and PR. Deploy happens only from `main` after both pass, so a red check blocks publishing.
