# AGENTS.md

Static voter-information site for the five National Capital District (Port Moresby) seats in PNG's 2027 election. `build.mjs` fills `src/` templates from `data/*.json` into `_site/`, which GitHub Pages serves. The site is public and makes a credibility promise (at `/about/`), so correctness of facts and sources matters more than features.

## Aim

A free, neutral voter guide for NCD voters on their phones: know your seat, who is standing in it, and how to vote. Agreed by the owner on 2026-12-26. Candidates are added once PNGEC publishes them. The site is not a tool for campaigns.

## Commands

```bash
npm run check                          # validate data → node:test → build → check-site. Under 1 s, no install needed
node --test tests/dates.test.mjs       # one test file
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
- **Every page must work without JavaScript** (h1 visible, no sideways scroll at 360 px) and stay under 30 KB gzipped.
- **Never put facts as literals in templates.** Dates, seats and sources live in `data/` and reach pages through `{{@token}}` or generated HTML. If a fact appears on two pages, it belongs in `data/`.
- **Never invent or upgrade facts.** A date may leave `"status": "unconfirmed"` only if its source has `"official": true` (PNGEC, National Gazette, government). Newspapers are never official. A `changed` date must record `previous.start`. Do not fabricate URLs, retrieval dates or figures; leave `null` and say so.

## Architecture

- `build.mjs`: `fill()` handles tokens; `renderPages()` lists **every output file explicitly**. A new page or asset is not built until you add it there (or return it from a generator like `votePages`).
- Tokens: `{{@footer}}`, `{{@dates}}`, `{{@seats}}`, `{{@candidates}}`. An unknown token throws; that is intended. Add new tokens in the `fill()` switch, with a test in `tests/build.test.mjs`.
- Two page styles:
  - One hand-written HTML template (`src/home.html`) that uses tokens.
  - Generated pages (`src/about.mjs`, `src/dates-page.mjs`, `src/vote.mjs`) built with `page({...})` from `src/layout.mjs`. Prefer this for new content pages.
  Both use `src/assets/site.css`.
- In generated HTML, pass every value from `data/` through `esc()`. `lede` and `body` are raw HTML.
- Links are relative. Use `rel(path)` from `layout.mjs` for the root prefix; never root-absolute `/…` (the Pages URL may have a subpath). Every internal link must resolve to a built file.
- Light and dark follow the device through `prefers-color-scheme`, with no JavaScript. Every page needs both light and dark colours that pass axe contrast (light `--muted` was darkened to `#606C66` for this).
- Home seat cards link to `/vote/which-seat/#seat-<id>`. `check-site` does not check fragments; a test in `tests/build.test.mjs` does.
- On `/vote/which-seat/`, the filter hides only `.seat-places` sections, so the Regional section always shows. A seat whose `boundary_status` is `changed` or `pending` needs at least one source, which is shown beside its note.
- `data/` areas: `sources`, `dates`, `seats`, `places`, `ballot`. Schemas and enums are in `scripts/validate-data.mjs`; update the validator and `tests/validate.test.mjs` when you add a field or kind. All source URLs must be `https`.
- `CONTACT_EMAIL` in `src/layout.mjs` is the owner's address, shown in every footer and on `/about/`. Change it only when the owner asks, and never to a made-up or placeholder one. If it is `null`, the footer leaves it out and `/about/` points to GitHub issues.
- Tests must never expect a particular live date, figure, status or suburb, or a data edit will block publishing. Tests about rendering or validation start from `tests/fixture.mjs`; tests over the real data loop over whatever is there.

## Lock after the cut to five pages

Change only `data/*.json` and the corrections in `src/about.mjs` until both are true: 14 days have passed since the cut to five pages deployed, and the launch rule below is met. The one exception is a page that a real tester reports broken.

- **Launch rule:** at least five residents (North-East, North-West, South and a Motu-Koita village) have tried `/vote/which-seat/` on mobile data, and at least one correction or missing suburb from them has shipped.
- No scripts, scrapers or bots for finding facts until the same update has been done by hand at least three times.
- **Watchlist:** bring back seat pages when PNGEC publishes candidate lists. Bring back Count Lab only if two real people ask for it. Both are in git history at `18c1716`.
- Dates stay `unconfirmed` until an official source backs them. News reports conflict on polling starting 19 or 26 June 2027.
- Motu-Koita stays `pending` until gazetted.
- Keep the `polling` and `nominations` date ids: the dates page and the home page use them.

## Verification before finishing

1. `npm run check`: must end with every area `OK`.
2. If you touched HTML, CSS, layout, colours or any client JS: `npm ci` (once) then `npm run check:browser`. Every line must start `OK`. Overflow is also tested with a wide fallback font, so allow long labels to wrap (`white-space: nowrap` caused a CI-only failure before).
3. For a new data-driven page, add a `node:test` that renders it via `renderPages()` or the generator, and asserts the data appears (see `tests/dates.test.mjs`).
4. Never commit `_site/` or `node_modules/`.

## Writing and copy

- Site copy is plain, short English for a general PNG audience, in British/PNG spelling (enrolment, licence, kina as `K2,500`). Say "PNGEC" or "PNG Electoral Commission". Never imply the site is official.
- If a change alters a published fact, add a dated one-line bullet at the top of `CORRECTIONS` in `src/about.mjs`, saying what was wrong and what is right now.
- Keep `README.md` in step when you add top-level paths, data files or commands. Its path table is the human-facing index.

## Git / PR

- Commit subject: imperative, plain-English description of the user-visible effect (e.g. "Show a contact email in every footer and on the about page"). The body explains why in short bullets or prose.
- CI (`.github/workflows/pages.yml`) runs `check` on every PR and every push to `main`. It does not run the browser check. Deploy happens only from `main` after `check` passes, so a red check blocks publishing. `main` has no other gate: run `npm run check:browser` yourself before merging a layout or CSS change.

## Decisions

- [docs/DECISIONS.md](docs/DECISIONS.md): what Neo has decided. Read it before starting, and add an entry when Neo makes a decision.
