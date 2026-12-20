# TODO: NCD Election Hub, voter essentials (V1–V4)

_Claude Code keeps this file updated. Read it first in every session, after SPECS.md and AGENTS.md._

## Status
**Current milestone:** M3
**Last updated:** 2026-12-20
**Blockers / questions for the owner:** see Blockers below

## Milestones

### M0: Set up
- [x] Create branch `claude/voter-essentials` from `main`; commit SPECS.md and TODO.md; add both to the README path table
- [x] Run `npm run check` and record the baseline output in the progress log
- [x] `npm ci` and `npm run check:browser` to confirm the browser suite runs here (install Chromium if needed)
- [x] Verify: both suites pass on the untouched branch

### M1: Dates page and calendar (V4)
- [x] Add a `/dates/` generator (new module, e.g. `src/vote.mjs` or `src/dates-page.mjs`) using `page({...})`; register it in `renderPages()`
- [x] Show each date with label, span, status label in plain words, and source link; list changes from `previous` values with dates (empty state: "No changes recorded yet")
- [x] Generate `dates/ncd-2027.ics` (RFC 5545, CRLF, stable UIDs, all-day events; end date exclusive per spec) and link it from the page
- [x] Add `data-job="whats-changed"` and `data-job="when-where"`; the "where" part links to PNGEC and says polling places are not listed yet
- [x] Link `/dates/` from home
- [x] Tests named `ics` (VEVENT count, CRLF, DTSTART/DTEND for a ranged and a single date) and a page-render test asserting each date appears
- [x] Update `tests/jobs.json` (`whats-changed`, `when-where` → live, page `dates/`)
- [x] Verify: `npm run check`, `npm run check:browser`

### M2: Places data and which-seat page (V2)
- [x] Define `data/places.json` schema; add validator checks (ids unique, seats resolve, confidence enum, `official` only with an official source, aliases array) and `tests/validate.test.mjs` cases including a must-fail fixture
- [x] Populate from Count Lab `AREAS` (read-only; do not edit the engine). Confidence `derived`, sourced to a new `sources.json` entry describing the Count Lab groupings, or better if an official/boundary source is found and recorded
- [x] Generate `/vote/which-seat/`: list grouped by seat, works without JS; small type-ahead filter as enhancement; each place shows its confidence in plain words
- [x] `data-job="which-seat"`, link from home
- [x] Test named `place lookup`: every Count Lab area name is present in `places.json`, and the page renders every place
- [x] Verify: `npm run check` prints `places: OK`; `npm run check:browser`

### M3: Seat pages (V1)
- [ ] Check each PNGEC 2022 result link in `sources.json`; where reachable, record a minimal verified 2022 summary in `data/seats.json` (new fields, validator + tests updated) with `retrieved` dates on the sources. Where not reachable or not clear, leave `null` and log it under Blockers
- [ ] Generate `/seats/<id>/` for all five seats: kind, areas from `places.json`, key dates, 2022 summary or "not yet captured", candidate placeholder (no names), sources; honest pending section for Motu-Koita
- [ ] Make home seat cards (`{{@seats}}`) link to the seat pages
- [ ] `data-job="seat-2022"` on the 2022 section; update `tests/jobs.json`
- [ ] Test named `seat pages`: five pages render, each shows its seat name and sources, Motu-Koita shows the pending note
- [ ] Verify: `npm run check`, `npm run check:browser`

### M4: How to vote and practice ballot (V3)
- [ ] Find and record official sources for formality rules and for checking enrolment (Organic Law, PNGEC). Add to `sources.json` with retrieval dates. If not confirmable, mark the rule unconfirmed on the page and log under Blockers
- [ ] Put the rules in data (e.g. `data/ballot.json` or within a page module) so they are not literals and a Tok Pisin version can reuse the structure
- [ ] Generate `/vote/`: how to mark 1-2-3, formal vs informal, how to check enrolment; print stylesheet for a one-page printout
- [ ] Practice ballot as a progressive enhancement (inline script, no network, no storage), reporting formal or informal and why, using a pure function that mirrors the sourced rules
- [ ] `data-job="formal-ballot"` and `data-job="enrolment"`; link `/vote/` from home; link which-seat from `/vote/`
- [ ] Test named `ballot formality` covering each sourced rule, with formal and informal cases
- [ ] Verify: `npm run check`, `npm run check:browser` (JS off: page readable, ballot section explains itself)

### M5: Finish and PR
- [ ] Update `README.md` path table and commands for new pages and data files
- [ ] Re-read all new copy against AGENTS.md "Writing and copy"; check no fact is a literal in a template
- [ ] Confirm engine untouched: `git diff main -- src/count-lab/index.html`
- [ ] Push `claude/voter-essentials`; open one PR to `main` with a summary, the job list, and open Blockers
- [ ] Verify: `gh pr checks` shows `check` and `browser` green; tick every SPECS.md "Definition of done" box

## Blockers
- **Network: official sources unreachable from this session.** The sandbox proxy refuses pngec.gov.pg, results.pngec.gov.pg, paclii.org and thenational.com.pg, and the web-fetch route cannot resolve them either (`ENOTFOUND`). So far this blocks: PNGEC 2022 result figures (M3), Organic Law formality rules and PNGEC enrolment checks (M4). Until reached, those values stay `null` / unconfirmed. A web search (not an official source) points to Organic Law s153 and s163 ("Informal ballot-papers") as the sections to read.

## Progress log
<!-- Append one short entry per work block: what was done, what was verified, what's next. Newest at the bottom. -->
- 2026-12-20 M0: branch made from `main`; SPECS/TODO committed. Baseline `npm run check`: 29 tests pass; validator areas OK; build 8 files; site areas pages/footer/links/hosts/budget OK; `jobs: funding, corrections, lpv-win OK (17 planned)`. `npm ci && npm run check:browser`: all 7 pages OK (Chromium preinstalled). Sandbox network blocks pngec.gov.pg, results.pngec.gov.pg, paclii.org, thenational.com.pg; source checks go through the web-fetch route instead. Next: M1.
- 2026-12-20 M1: `/dates/` (`src/dates-page.mjs`) lists each date with status, source and a change list (empty state); `when-where` and `whats-changed` sections; `dates/ncd-2027.ics` with one all-day VEVENT per date (CRLF, folded at 75 octets, UID `<id>-2027@ncd-election-hub`, DTEND exclusive). Home links to it. Validator checks `previous.end` / `previous.changed_on`. Tests `ics` and `dates page` added. `npm run check`: 34 pass, jobs line adds when-where, whats-changed. `check:browser`: 8 pages OK. Next: M2.
- 2026-12-20 M2: `data/places.json` (19 places, one per Count Lab area name, read from `AREAS` without touching the engine), validated (`places: OK`, must-fail fixtures). New source `count-lab-areas` (not official). `/vote/which-seat/` groups places by Open seat with a confidence tag, cross-references places that share a name, and has a type-ahead filter hidden without JS. Home links to it. Test `place lookup` added. `npm run check`: 40 pass, jobs adds which-seat. `check:browser`: 9 pages OK; filter checked by hand in Playwright. Next: M3.

## Decisions
<!-- Non-obvious choices made during the run, each with a one-line reason. -->
- Branch is `claude/voter-essentials` as the kickoff names, not the session's default branch: the owner's run docs name it explicitly.
- Status labels (`STATUS_TEXT`) moved from `src/about.mjs` to `src/dates.mjs`: the dates page and methodology now share one wording.
- The change list's date comes from a new optional `previous.changed_on` field. It is optional so existing `previous` records stay valid; when absent the page says "Date of the change not recorded" rather than guessing.
- Calendar `DTSTAMP` is the build time (RFC 5545 requires it); UIDs stay stable so calendars update events instead of duplicating them.
- `places.json` keeps one entry per Count Lab area name, listing each seat Count Lab puts it under. No place gets a seat Count Lab does not give it.
- Any place that shares a name with a Motu-Koita grouping (Hanuabada, Tatana, Baruni, Pari, Vabukori, Korobosea, Napa Napa) is `unconfirmed`, not `derived`: Motu-Koita's boundaries are not published, so its 2027 seat is not known. The page links each such pair ("Also listed as … under Motu-Koita").
- The `count-lab-areas` source points at Count Lab's source file on GitHub, because the groupings live there; it is marked not official.
- Places do not list NCD Regional: every NCD voter is in it, and the page says so from the Regional seat's blurb.
- Page copy for new pages sits in a `COPY` object keyed by language, with a `lang` argument on the generator, so Tok Pisin can be added later without restructuring.
