# TODO: NCD Election Hub, cut to five pages

_Claude Code keeps this file updated. Read it first in every session, after SPECS.md and AGENTS.md._

## Status
**Current milestone:** M1
**Last updated:** 2026-12-25 (planned, not started)
**Blockers / questions for the owner:** none

## Milestones
Every commit leaves `npm run check` green, so remove a feature together with its validator branch, tests, CSS and copy.

### M1: Seat pages into which-seat (scope 2, 3)
- [ ] Run `npm run check`; log the test count and built files
- [ ] Which-seat page: boundary notes with their sources, the Regional section, no "About this seat" links; tests from the fixture
- [ ] Home cards link to `#seat-<id>`, with a test that each target exists
- [ ] Delete the seat pages and `result_2022`, with their validator, fixture and tests
- [ ] Verify: `npm run check`; `_site/seats/` is gone

### M2: Count Lab out (scope 1)
- [ ] Repoint `count-lab-areas` to the permanent copy; update its note and the "Estimate" label
- [ ] Delete the page, engine test, build entry, tool prefixes and budget, unused tokens and date options
- [ ] `/about/`: privacy sentence out, one sentence above the corrections
- [ ] Verify: `npm run check`; `_site/` holds the six files in SPECS.md

### M3: Unused data, scaffolding, CI (scope 4–6)
- [ ] Unused fields and sources out; validator rule for seat sources, with a test
- [ ] Language layers out of `src/vote.mjs` and `src/dates-page.mjs`; built HTML for `/vote/`, `/vote/which-seat/` and `/dates/` is the same before and after
- [ ] `pages.yml`: browser job and manual trigger out; pushes to `main` and pull requests only
- [ ] Verify: `npm run check`

### M4: Docs, full check, pull request (scope 7)
- [ ] `AGENTS.md`, including the lock and watchlist; `README.md`; unused CSS
- [ ] Verify: every "Definition of done" item up to the pull request, including scratch-copy edits (a)–(d) and `npm run check:browser`
- [ ] Open the pull request; confirm its `check` run passes
- [ ] Copy anything still open into the pull request, then delete `SPECS.md`, `TODO.md` and their README row in the last commit

## Progress log
<!-- Append one short entry per work block: what was done, what was verified, what's next. Newest at the bottom. -->

## Decisions
<!-- Non-obvious choices made during the run, each with a one-line reason. -->
- 2026-12-25 (owner) Six cuts agreed: Count Lab, seat pages, 2022 results, unused sources and fields, Tok Pisin scaffolding, the browser job on GitHub.
- 2026-12-25 (owner) The code freeze is lifted once for this run, before residents test.
