# TODO: NCD Election Hub, voter essentials (V1–V4)

_Claude Code keeps this file updated. Read it first in every session, after SPECS.md and AGENTS.md._

## Status
**Current milestone:** done (PR #5 open; owner questions in Blockers)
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
- [x] Check each PNGEC 2022 result link in `sources.json`; where reachable, record a minimal verified 2022 summary in `data/seats.json` (new fields, validator + tests updated) with `retrieved` dates on the sources. Where not reachable or not clear, leave `null` and log it under Blockers
- [x] Generate `/seats/<id>/` for all five seats: kind, areas from `places.json`, key dates, 2022 summary or "not yet captured", candidate placeholder (no names), sources; honest pending section for Motu-Koita
- [x] Make home seat cards (`{{@seats}}`) link to the seat pages
- [x] `data-job="seat-2022"` on the 2022 section; update `tests/jobs.json`
- [x] Test named `seat pages`: five pages render, each shows its seat name and sources, Motu-Koita shows the pending note
- [x] Verify: `npm run check`, `npm run check:browser`

### M4: How to vote and practice ballot (V3)
- [x] Find and record official sources for formality rules and for checking enrolment (Organic Law, PNGEC). Add to `sources.json` with retrieval dates. If not confirmable, mark the rule unconfirmed on the page and log under Blockers
- [x] Put the rules in data (e.g. `data/ballot.json` or within a page module) so they are not literals and a Tok Pisin version can reuse the structure
- [x] Generate `/vote/`: how to mark 1-2-3, formal vs informal, how to check enrolment; print stylesheet for a one-page printout
- [x] Practice ballot as a progressive enhancement (inline script, no network, no storage), reporting formal or informal and why, using a pure function that mirrors the sourced rules
- [x] `data-job="formal-ballot"` and `data-job="enrolment"`; link `/vote/` from home; link which-seat from `/vote/`
- [x] Test named `ballot formality` covering each sourced rule, with formal and informal cases
- [x] Verify: `npm run check`, `npm run check:browser` (JS off: page readable, ballot section explains itself)

### M5: Finish and PR
- [x] Update `README.md` path table and commands for new pages and data files
- [x] Re-read all new copy against AGENTS.md "Writing and copy"; check no fact is a literal in a template
- [x] Confirm engine untouched: `git diff main -- src/count-lab/index.html`
- [x] Push `claude/voter-essentials`; open one PR to `main` with a summary, the job list, and open Blockers
- [x] Verify: `gh pr checks` shows `check` and `browser` green; tick every SPECS.md "Definition of done" box

## Blockers
- **Network (partly resolved).** The owner approved a new `ncd-election-hub` environment allowing PNGEC and PacLII hosts. Results now: `pngec.gov.pg` has an **expired TLS certificate** (not bypassed); `results.pngec.gov.pg` returns **502** from upstream; `www.paclii.org` returns a **Cloudflare block page**; `pacliirms.austlii.edu.au` **resets the connection**. Only `results.pngec.picl.co.uk` (the North-West mirror) answers.
- **2022 results (owner approved mirror sources, 2026-12-20).** New non-official sources `pngec-2022-ne-mirror`, `pngec-2022-south-mirror`, `pngec-2022-reg-mirror` (results.pngec.picl.co.uk). Every page is "Preliminary Results … not final". Recorded: NW and NE ballots cast, informal %, field size; South the same plus the leader's first preferences (count concluded on first preferences, winner shown declared). Regional stays "Not yet captured": its page is a partial count (58.12% counted, 135,466 ballots, 30 candidates).
- **Count Lab 2022 notes fixed (owner approved, 2026-12-20).** NW and NE `note2022` strings now give first-preference figures (16,106 / 11,041 and about 10,400 / 10,100) from the preliminary first-preference tables, with two `corrections.json` entries. Simulator output is unchanged (golden test untouched). The engine's `top`/`tailMass` for NW and NE now use first-preference shares too (owner approved; `GOLDEN` updated for nw and ne only, in the same commit; third corrections entry). Regional's `field2022` corrected from 29 to 30 (owner approved): both PNGEC mirror pages (whole seat and the NE district copy of the recorded source) list 30 candidates, each with votes; `top`/`tailMass` already matched the 30-candidate table. `GOLDEN` reg line updated in the same commit; fourth Count Lab corrections entry.
- **Ballot formality and enrolment rules are all unconfirmed.** No official text could be read: PacLII (Cloudflare block), pacliirms.austlii.edu.au (connection reset here, `ENOTFOUND` via web-fetch), pngec.gov.pg (expired certificate). The four rules in `data/ballot.json` (`how-to-mark`, `how-many-preferences`, `informal-ballots`, `check-enrolment`) stay `unconfirmed` with `text`, `source` and `check` null; `/vote/` says "Not yet confirmed" for each and points to PNGEC. The practice ballot is built and tested with fixture rules but does not render until a rule is confirmed. A search (not official) points to Organic Law s153 and s163 ("Informal ballot-papers") and the 2002 LPV amendment as the texts to read. **Owner action:** read those (or PNGEC voter material) from a network that reaches them, or allow a working host, then fill `text`, `source`, `section` and `check`.
- **Jobs `formal-ballot` and `enrolment` set back to `planned`** (owner decision, 2026-12-20) until the rules are sourced. `/vote/` keeps its markers so they can go live again by editing `tests/jobs.json` only.

## Progress log
<!-- Append one short entry per work block: what was done, what was verified, what's next. Newest at the bottom. -->
- 2026-12-20 M0: branch made from `main`; SPECS/TODO committed. Baseline `npm run check`: 29 tests pass; validator areas OK; build 8 files; site areas pages/footer/links/hosts/budget OK; `jobs: funding, corrections, lpv-win OK (17 planned)`. `npm ci && npm run check:browser`: all 7 pages OK (Chromium preinstalled). Sandbox network blocks pngec.gov.pg, results.pngec.gov.pg, paclii.org, thenational.com.pg; source checks go through the web-fetch route instead. Next: M1.
- 2026-12-20 M1: `/dates/` (`src/dates-page.mjs`) lists each date with status, source and a change list (empty state); `when-where` and `whats-changed` sections; `dates/ncd-2027.ics` with one all-day VEVENT per date (CRLF, folded at 75 octets, UID `<id>-2027@ncd-election-hub`, DTEND exclusive). Home links to it. Validator checks `previous.end` / `previous.changed_on`. Tests `ics` and `dates page` added. `npm run check`: 34 pass, jobs line adds when-where, whats-changed. `check:browser`: 8 pages OK. Next: M2.
- 2026-12-20 M2: `data/places.json` (19 places, one per Count Lab area name, read from `AREAS` without touching the engine), validated (`places: OK`, must-fail fixtures). New source `count-lab-areas` (not official). `/vote/which-seat/` groups places by Open seat with a confidence tag, cross-references places that share a name, and has a type-ahead filter hidden without JS. Home links to it. Test `place lookup` added. `npm run check`: 40 pass, jobs adds which-seat. `check:browser`: 9 pages OK; filter checked by hand in Playwright. Next: M3.
- 2026-12-20 M3: `/seats/<id>/` for all five seats (`src/seats.mjs`): kind, areas from places.json with confidence, boundaries (Motu-Koita pending section), key dates, 2022 section (`data-job="seat-2022"`), candidate placeholder with no names, sources. `seats.json` gains `result_2022` (null for Motu-Koita; per-figure nulls until checked) with validator checks and tests. NW filled from its recorded mirror source (retrieved 2026-12-20). Home seat cards and which-seat link to seat pages. Test `seat pages` added. `npm run check`: 45 pass, jobs adds seat-2022. `check:browser`: 14 pages OK. Next: M4.
- 2026-12-20 M4: official sources still unreachable (see Blockers), so no rule is stated. `data/ballot.json` holds the four rules as `unconfirmed`; the validator requires an official source and text before `confirmed`. `src/ballot.mjs` `formality()` applies only confirmed rules with a `check`; the same function is inlined into the page. `/vote/` (data-job formal-ballot, enrolment) has a pending notice, per-rule "Not yet confirmed", practice-ballot placeholder, enrolment pointer to PNGEC, link to which-seat; print stylesheet gives one A4 page. Home links it. Test `ballot formality` (fixture rules for each check kind, formal and informal). `npm run check`: 52 pass, 9 jobs live. `check:browser`: 15 pages OK; also ran it on a scratch build with fixture confirmed rules (practice ballot OK, axe clean, JS off OK) and clicked through formal/informal cases. Next: M5.
- 2026-12-20 M5: README path table, data files and commands updated. Copy re-read: NW boundary line now says "It has been reported…" (the only boundary source is a newspaper); dates lede no longer names events as literals. `git diff main -- src/count-lab/index.html tests/engine.test.mjs` is empty. Full DoD run: `npm run check` all areas OK (52 tests, 9 jobs live); `check:browser` 15 pages OK; named tests pass; all `_site` files exist; VEVENT 3 = 3 dates. Next: push, PR, CI.
- 2026-12-20 PR #5 opened against `main`. CI on `df6c0f4`: `check` success, `browser` success (push and pull_request runs). Definition of done ticked in SPECS.md. Remaining work is owner decisions and sourcing (see Blockers).
- 2026-12-20 Owner answers: mirror sources yes; formal-ballot/enrolment planned; merge PR. Added the three mirror sources. While reading them found NW's "16,151" was a round-3 running total, not first preferences; the PR (not yet deployed) now drops the leader figure for NW and NE and keeps it only for South. Tests updated (Regional now the not-captured case). `npm run check` 52 pass; `check:browser` 15 OK.
- 2026-12-20 Count Lab notes: fixed NW/NE `note2022` text (only those two strings inside the engine script), added two corrections; `about` empty-state test now uses an explicitly empty fixture, plus a test that every correction renders. `npm run check` 53 pass; `check:browser` 15 OK; golden test unchanged.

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
- 2022 figures are stored as printed on the source (informal as a percentage, not converted to a count), with `stage` and `as_of` so preliminary figures can never be shown as final. "First preferences for the leading candidate" replaces "winner's first preferences": the only reachable source shows no declaration.
- No 2022 candidate is named on seat pages. A 2022 winner is likely a 2027 prospective candidate, and the kickoff asks to name none.
- `seat-2022` job points at `seats/nw/`; every seat page carries the marker.
- Ballot rules are data with a machine `check` (`first-preference`, `min-preferences`, `no-repeats`, `sequence`). The check kinds are generic mechanisms, not claims; their parameters (e.g. how many preferences) only enter data with an official source.
- The practice ballot is not rendered while no rule is confirmed. A practice ballot judging by unsourced rules would break the charter.
- The practice ballot uses six made-up candidates ("Candidate A"…) and select boxes rather than free number entry, which is easier on phones and clearer for screen readers.
- The leader's first-preference figure comes from each page's first-preference table. NW (16,106) and NE (10,391) were first left out because the table captions give 93%/97% of polling teams, but the tables' totals equal all ballots cast, so they were added (owner approved, 2026-12-20). Regional still has no figures: its page is a partial count.
- Page copy for new pages sits in a `COPY` object keyed by language, with a `lang` argument on the generator, so Tok Pisin can be added later without restructuring.
