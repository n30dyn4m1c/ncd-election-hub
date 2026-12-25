# SPECS: NCD Election Hub, cut to five pages

## Goal
Cut the site from 11 pages to 5 (home, `/vote/`, `/vote/which-seat/`, `/dates/`, `/about/`) and remove the code, data and checks that only served the rest. End state: one reviewable pull request with `npm run check` green, waiting for the owner to merge.

## Why
Voters in the five National Capital District seats, mostly on phones and patchy data, need three answers: which seat am I in, how do I vote, and when. Launch means five residents have tried `/vote/which-seat/` and at least one fix from them is live. Everything else costs upkeep without moving that. The owner agreed these cuts on 2026-12-25 and lifted the code freeze once for them, so residents test the final version. Correct and honestly labelled beats complete.

## Current state
- Live on GitHub Pages. Every push to `main` that passes CI deploys; `main` has no other gate.
- `npm run check` passes at `18c1716`: 48 tests, 12 built files (11 pages and `assets/site.css`).
- Node 22 built-ins, no runtime dependencies. `AGENTS.md` describes the architecture and style and still applies, **except where this spec changes it**. Its rules protecting Count Lab, its engine and the golden test end with this run, with the owner's agreement.
- Key files: `build.mjs`, `src/vote.mjs`, `src/seats.mjs`, `src/dates.mjs`, `src/home.html`, `src/about.mjs`, `scripts/`, `tests/`, `data/seats.json`, `data/sources.json`.

## Constraints
- No new pages, features, dependencies or test frameworks.
- Do not change `data/dates.json`, `data/places.json` or `data/ballot.json`.
- Keep the rule that dates and ballot rules leave `unconfirmed` only with an official source, the `confidence` rule for places, and every remaining check in `check-site.mjs`. If these go, a wrong date could be published without anyone noticing.
- Tests must not expect particular live data values; use `tests/fixture.mjs`.
- Do not change what the site says about any place, date, boundary or ballot rule. This run moves and removes text; it does not re-research facts.

## Scope
**In:**

1. **Count Lab.** Delete `src/count-lab/`, `tests/engine.test.mjs` and every mention that only served it: the build entry, the tool page prefixes and tool gzip budget in both check scripts (every page must now work without JavaScript), the tokens `{{@independence}}`, `{{@dates:short}}` and `{{@date:…}}`, and the `daymonth` and `withYear` date options.
   - `data/sources.json` id `count-lab-areas` is the source for 16 suburb entries, so keep it. Point its URL at the permanent copy: `https://github.com/n30dyn4m1c/ncd-election-hub/blob/18c17163d05a03c56dabe8fcb9672bd3956606a0/src/count-lab/index.html` (checked: loads). Its note, and the "Estimate" label text in `src/vote.mjs`, should say the simulator is no longer published.
   - `/about/`: remove the sentence about the simulator saving a plan. Keep all five corrections word for word, under one new sentence saying the count simulator they mention is no longer published.
2. **Seat pages.** Delete `src/seats.mjs`, its tests and `/seats/<id>/`. On `/vote/which-seat/`:
   - each Open seat's section gains its boundary note, using the existing wording for its status. Fix words that no longer fit, such as "listed above" and "the sources below", and link the seat's own sources beside any `changed` or `pending` note;
   - a short Regional section with id `seat-reg` carries the existing sentence that the Regional seat covers the whole NCD. The filter never hides it;
   - the "About this seat" links go;
   - all sections keep the id pattern `seat-<id>`.
   Home seat cards link to `vote/which-seat/#seat-<id>`. `check-site` does not check fragments, so add a test that every home card's target id exists.
3. **2022 results.** Delete `result_2022` from `data/seats.json`, with its validator, fixture and tests.
4. **Unused data.** Delete `enrolment` and `official_candidate_count` from seats, and `archive_url` and `licence` from sources. In each seat's `sources`, drop the ones about 2022 results; keep `national-new-electorates` and `national-motu-koita-wards` where they are now. Then delete every source nothing refers to. Six should remain: `pngec-home`, `pngec-lpv-poster-2005`, `national-ge2027-dates`, `national-new-electorates`, `count-lab-areas`, `national-motu-koita-wards`.
   Validator: a seat with `changed` or `pending` boundaries needs at least one source; an `unchanged` seat may have none.
5. **Language scaffolding.** Remove the `COPY.en` and `lang` layers from `src/vote.mjs` and `src/dates-page.mjs`. English wording stays the same.
6. **CI.** In `.github/workflows/pages.yml`, delete the `browser` job and `workflow_dispatch`, and run on pushes to `main` and on pull requests, so a pull request is checked once and not twice. `npm run check:browser` stays for local use.
7. **Docs and leftovers.** Bring `AGENTS.md` and `README.md` into line and remove CSS nothing uses. Replace the "Data phase" section of `AGENTS.md` with the lock below.

**Lock to record in `AGENTS.md`:**
- After this run deploys, change only `data/*.json` and the corrections in `src/about.mjs` until both are true: 14 days have passed, and the launch rule is met. The one exception is a page that a real tester reports broken.
- Keep the launch rule as written: five residents (North-East, North-West, South and a Motu-Koita village) on mobile data, and at least one correction or missing suburb from them shipped.
- No scripts, scrapers or bots for finding facts until the same update has been done by hand at least three times.
- Watchlist: bring back seat pages when PNGEC publishes candidate lists; bring back Count Lab only if two real people ask for it. Both are in git history at `18c1716`.
- Keep the existing rules on unconfirmed dates and on Motu-Koita staying `pending` until gazetted. Keep the `polling` date id, which the dates page uses.

**Out:** new suburb or date research; candidate lists; Tok Pisin text; redirects or stub pages for removed URLs (they will return 404); Git history rewriting; restyling.

## Definition of done
- [ ] `npm run check` exits 0 with every area `OK`.
- [ ] `_site/` holds exactly six files: `index.html`, `vote/index.html`, `vote/which-seat/index.html`, `dates/index.html`, `about/index.html`, `assets/site.css` (plus `.nojekyll`).
- [ ] Every home seat card lands on an id that exists on `/vote/which-seat/`, covered by a test.
- [ ] `npm run check:browser` exits 0 with every page line starting `OK`.
- [ ] Data-only edits still work. In scratch copies, each leaves `npm run check` green with no other file changed: (a) polling moved, `announced`, with an official test source; (b) one suburb entry split in two; (c) Motu-Koita `boundary_status` set to `changed`; (d) all ballot rules confirmed from an official test source.
- [ ] Outside `SPECS.md`, `TODO.md`, the corrections, the `count-lab-areas` source and label, and the `AGENTS.md` watchlist, a search for `count-lab`, `Count Lab`, `result_2022`, `official_candidate_count`, `archive_url`, `licence`, `daymonth`, `withYear`, `TOOL_PREFIXES` and `seats.mjs` finds nothing. (`licence` in the spelling guidance in `AGENTS.md` is fine.)
- [ ] `git diff origin/main` is empty for `data/dates.json`, `data/places.json` and `data/ballot.json`.
- [ ] Pull request open against `main` with its `check` run passed. It lists what was removed, the assumptions, and the open question below.
- [ ] `SPECS.md`, `TODO.md` and their README row deleted in the final commit.

## How to verify
- Fast suite: `npm run check`
- Browser suite: `npm ci` once, then `npm run check:browser` (about a minute)
- Preview: `node build.mjs && python3 -m http.server -d _site 8765`. Look at `/vote/which-seat/` at 360 px: each boundary note is readable and the filter still works.

## Assumptions
- The owner merges the pull request; the run never merges, because a push to `main` publishes.
- Removed URLs may return 404, as the owner accepted for the earlier clean-up.
- Removing the 2022 figures and the simulator is not a correction, because nothing published is being called wrong.

## Open question for the owner (not for this run to settle)
- Pari, Vabukori and Korobosea are listed under both Moresby South and Motu-Koita, while Moresby South is marked `unchanged` and Motu-Koita is described as split from North-West only. At least one of these may be wrong. It needs a source, so report it and leave the data alone.
