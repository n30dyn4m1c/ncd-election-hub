# TODO: NCD Election Hub, launch cleanup (Track A)

_Claude Code keeps this file updated. Read it first in every session, after SPECS.md and AGENTS.md._

## Status
**Current milestone:** M5
**Last updated:** 2026-12-24 (in progress)
**Blockers / questions for the owner:**
- Contact email address. Build with `CONTACT_EMAIL = null`; the pull request stays a draft until the owner supplies it.

## Milestones
Every commit leaves `npm run check` green, so remove a feature together with its validator branch, tests, CSS and copy.

### M0: Baseline
- [x] Set up the branch; run `npm run check`; log the test count, time and built files

### M1: Make data-only edits possible (scope 1)
- [x] `tests/build.test.mjs`, `tests/dates.test.mjs`: no expected live dates; use fixtures or values computed from the data
- [x] `tests/seats.test.mjs`, `tests/validate.test.mjs`: 2022 figures, stages, boundary status and ballot statuses come from fixtures
- [x] `tests/places.test.mjs`: drop the Count Lab `AREAS` test; use a fixture for the shared-name test
- [x] Verify: the scratch-copy edits (a), (b), (c) and (e) in SPECS.md pass

### M2: Remove features (scope 2–5)
- [x] Ballot checker out; four sourced bullets on `/vote/`; enrolment rules render without a title; `/vote/` lede, meta description and home card no longer promise what makes a ballot informal
- [x] Verify: scratch-copy edit (d) passes and shows no raw id
- [x] Calendar file out, with its copy on the dates page, seat pages and home
- [x] Theme switch out, including the token in `src/home.html` and Count Lab; `check-browser.mjs` tests dark by emulation instead (scope 11)
- [x] Audience jobs out: `tests/jobs.json`, `data-job`, and the jobs code in `check-site.mjs`
- [x] Verify: `npm run check`; engine golden test unchanged

### M3: One about page (scope 6–8)
- [x] `src/about.mjs` builds a single `/about/`; five corrections carried over as bullets
- [x] `CONTACT_EMAIL` in `src/layout.mjs`, with tests for set and null; footer links only `/about/`
- [x] Delete `funding.json`, `corrections.json`, `config.json` and their loader, validator and test branches; update the footer check in `check-site.mjs`
- [x] Verify: `npm run check`; `_site/about/` holds one file

### M4: Hibernate and CI (scope 9–10)
- [x] Home: remove the Tools section and rewrite the intro; no page links to Count Lab
- [x] `pages.yml`: `deploy` needs only `check`; `browser` runs only on `workflow_dispatch`
- [x] Verify: `npm run check`

### M5: Docs, full check, pull request (scope 12)
- [x] `AGENTS.md`: remove outdated rules, add the "Data phase" section
- [x] `README.md`: path table, commands, how-to notes, deploying section
- [x] Remove CSS that only served deleted features
- [x] Full check: every SPECS.md "Definition of done" item up to the pull request
- [ ] Push and open a draft pull request with the file list, assumptions, corrections wording and open questions
- [ ] Verify: CI shows `check` passed and `browser` skipped
- [ ] Copy anything still open into the pull request, then delete `SPECS.md` and `TODO.md` in the last commit and push

## Progress log
<!-- Append one short entry per work block: what was done, what was verified, what's next. Newest at the bottom. -->
- 2026-12-24 M0: branch `claude/dazzling-franklin-27rez9`, fast-forwarded onto the unmerged spec commit from PR 11 so either can merge first. Baseline `npm run check`: 54 tests pass, 17 files built, 0.87 s, every area OK.
- 2026-12-24 M1: tests no longer pin live data. Scratch-copy edits (a) polling moved, (b) final Regional result plus new North-West figures, (c) suburb entries split and (e) Motu-Koita changed each leave `npm run check` green with only `data/` edited. 56 tests.
- 2026-12-24 M2: ballot checker removed; `/vote/` shows four marking bullets with one source line. Scratch-copy edit (d) passes with no raw id, and so do (a)–(e) applied together.
- 2026-12-24 M2 done: calendar file, theme switch and audience jobs removed. `npm run check` green; `git diff origin/main -- tests/engine.test.mjs` empty; Count Lab lost one line. `check:browser` after the theme change: 15 pages OK, and breaking a dark colour in a scratch copy makes it fail.
- 2026-12-24 M3: one `/about/` page; `CONTACT_EMAIL = null` in `src/layout.mjs`; funding, corrections and config data files gone. `npm run check` green (46 tests, 12 files); `_site/about/` holds one file; a scratch copy with `CONTACT_EMAIL` set also passes.
- 2026-12-24 M4: home has no Tools section; no page links to Count Lab; `deploy` needs only `check` and `browser` runs only on `workflow_dispatch` (parsed the YAML; CI run still to be seen). `npm run check` green, 47 tests.
- 2026-12-24 M5: AGENTS.md and README.md updated, "Data phase" section added. A script comparing `site.css` classes with the built pages found none unused; the dead-reference search finds nothing.
- 2026-12-24 Full check on `ce58215`: `npm run check` 47 pass in 0.80–0.93 s; edits (a)–(e), alone and together, green; `check:browser` 11 pages OK, exit 0; four Track B data files and the golden test unchanged against `origin/main`. Next: draft PR, CI, then delete this file.

## Decisions
<!-- Non-obvious choices made during the run, each with a one-line reason. -->
- 2026-12-24 (owner) `/about/` names the GitHub username `n30dyn4m1c` as who runs the site.
- 2026-12-24 (owner) The five published corrections are kept as short bullets.
- 2026-12-24 (owner) The contact email will be supplied later.
- Tests share one small invented data set, `tests/fixture.mjs`, and set the values under test on top of it. Repeating a whole data set inside every test would be longer and no clearer.
- The two poster rules in `data/ballot.json` are split into four entries, one per bullet, with their wording unchanged except that "and" clauses became sentences. The page then only loops over the data.
- The "same way" line sits above the bullets as page copy, outside the sourced list, because the poster does not name the two seats.
- A theme saved by an earlier visit stays in that browser's storage, unread and harmless. No clean-up script was added, because the point was to need no JavaScript.
- The three M3 tasks went in as one commit: the page, footer and data files depend on each other, so splitting them would break `npm run check` in between.
- All five corrections share one date, so "newest first" follows the order they were recorded. The bullets for North-West and North-East leave out the 93% and 97% figures, because a later correction withdrew them.
- The table CSS went with the trust pages, which were its only users.
- Count Lab keeps its one `data-job` attribute: scope 5 says to delete them all, but the definition of done allows only the theme line to change in that file.
- The which-seat page still cites Count Lab's source file on GitHub as the source of its suburb groupings. That is a citation from `data/sources.json`, which this run may not change, not a link to the published page.
