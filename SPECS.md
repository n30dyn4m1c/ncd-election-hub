# SPECS: NCD Election Hub, launch cleanup (Track A)

## Goal
Cut the site back to what a voter needs (home, `/vote/`, `/vote/which-seat/`, `/dates/`, `/seats/<id>/`, one `/about/`), and leave the repo so that facts can then be updated by editing `data/*.json` alone. End state: one reviewable pull request with `npm run check` green, waiting for the owner to merge.

## Why
The hub is an independent, public voter-information site for the five National Capital District seats in PNG's 2027 election. Readers are mostly on phones and patchy data. The next phase (Track B) is two weeks of sourcing facts and testing with Port Moresby residents, with code frozen. Every extra feature is something to maintain during that time, so less is better. Correct and honestly labelled still beats complete.

## Current state
- Live on GitHub Pages; every push to `main` that passes CI deploys. `main` has no branch protection.
- `npm run check` passes (54 tests, about 0.8 s, 17 built files). Stack: Node 22 built-ins, no runtime dependencies.
- `AGENTS.md` describes the architecture and style. It still applies, **except where this spec changes it**. It currently requires a theme switch, five trust links, `tests/jobs.json`, entries in `corrections.json` and `funding.json`, a null `contact_email`, and a CI browser gate. The owner has decided to remove all of those; update `AGENTS.md` as part of the work.
- **Tests pin live data values.** Checked on 2026-12-24 with scratch copies: changing the polling date, recording a final 2022 result, splitting one suburb entry into two, or confirming the remaining ballot rules each makes `npm run check` fail, which blocks deployment. A second enrolment rule passes but shows its raw id as a heading. Track B needs to make exactly these edits, so Track A fixes this first.

## Constraints
- No new dependencies, scrapers, translators or test frameworks. No game features, points, badges or streaks (that idea moves to a separate repo).
- Do not change `data/sources.json`, `data/dates.json`, `data/seats.json` or `data/places.json`. Track B owns them.
- Keep `build.mjs`, `scripts/validate-data.mjs`, `scripts/check-site.mjs`, the `{{@token}}` model, the official-source rule for dates and ballot rules, and the `confidence` rule for places.
- Do not touch anything inside `<script id="engine">`. `GOLDEN` in `tests/engine.test.mjs` stays as it is.
- `npm run check` stays under a second.

## Scope
**In:**

1. **Tests independent of live data.** Tests about rendering or validation use fixture values set inside the test. Tests over the real data loop over whatever is there and never expect a particular date, figure, status or suburb. Drop the test tying `places.json` to Count Lab's `AREAS`. Keep the behaviour coverage.
2. **Ballot checker.** Delete `src/ballot.mjs`, the practice-ballot code, script and CSS, and the `check` field. `/vote/` shows four static bullets, held as confirmed `marking` rules in `data/ballot.json` and keeping the wording of the existing PNGEC poster rules: 1 beside your first choice; 2 and 3 beside your second and third; all three choices are required, using only those numbers; no other mark. One line above says to mark the Open and Regional ballots the same way. Show the source once below the list. Replace the "Rules not yet confirmed" box, the empty informal-ballot heading and the practice-ballot placeholder with one plain sentence: the site has not confirmed what makes a ballot informal, so ask PNGEC. Keep the unconfirmed `informal-ballots` entry in the data; once it is confirmed there, its text and source replace that sentence. Enrolment rules render as text plus source without needing a title, so new ones can be added in data.
3. **Calendar file.** Delete the `.ics` generator, link, tests and copy that mentions it (dates page, seat pages, home card).
4. **Theme switch.** Delete the switch, `THEME_HEAD`, the `{{@theme-head}}` token and their CSS. Light and dark follow `prefers-color-scheme` with no JavaScript. In Count Lab, remove only the `{{@theme-head}}` line; its leftover CSS is harmless.
5. **Audience jobs.** Delete `tests/jobs.json`, all `data-job` attributes, and the jobs and link-depth code in `check-site.mjs`.
6. **One `/about/` page**, replacing the five trust pages. Short, in this order:
   - Who runs it: `n30dyn4m1c`, linked to `https://github.com/n30dyn4m1c`; independent, not PNGEC, not run by any party or candidate.
   - Money, one line: self-funded, takes no political advertising, and nobody can pay to change what it says.
   - Sourcing: dates and voting rules are shown as confirmed only when an official source backs them; everything else is labelled.
   - Privacy: no accounts, cookies or analytics. Keep it true: the count simulator is still published and saves a plan in the reader's own browser, and GitHub hosts the site and may log IP addresses.
   - Contact.
   - Corrections: a hand-edited bullet list, newest first. Carry over all five entries from `data/corrections.json` as one-line dated bullets saying what was wrong and what is right now.
   Footer: independence statement, link to `/about/`, contact email once set.
7. **Contact email.** One exported constant in `src/layout.mjs`, `CONTACT_EMAIL`, set to `null` until the owner supplies it. When set, it shows as a `mailto:` link in every footer and on `/about/`. While null, the footer leaves it out and `/about/` points to the repo's GitHub issues page. Test both cases. Never publish a made-up or placeholder address.
8. **Delete** `data/funding.json`, `data/corrections.json`, `data/config.json` and their loader, validator and test branches.
9. **Count Lab hibernated.** Still built at `/count-lab/` so old links work, still covered by the golden test, but not linked from any other page. Home loses its whole "Tools" section, including the "Reader polls: coming soon" card, and its intro no longer promises polls or the count simulator.
10. **CI.** In `.github/workflows/pages.yml`, `deploy` needs only `check`. The `browser` job runs only on `workflow_dispatch`.
11. **`scripts/check-browser.mjs`** stays for manual runs. It currently fails any page without a theme button, so replace that test with an axe run using an emulated dark colour scheme.
12. **Docs.** Bring `AGENTS.md` and `README.md` into line. Add a short "Data phase" section to `AGENTS.md` with the Track B rules listed below.

**Track B rules to record in `AGENTS.md`:**
- For 14 days after Track A deploys, change only `data/*.json`, unless a real tester reports a broken page. Corrections are the one standing exception: they are bullets in `src/about.mjs`.
- Dates stay `unconfirmed` until an official source backs them. News reports conflict on polling starting 19 or 26 June 2027.
- A 2022 result is `final` only if its source says so. The mirror pages recorded so far all say "not final"; `results.pngec.gov.pg` was returning 502 on 2026-12-20.
- Motu-Koita stays `pending` until gazetted.
- Keep the `nominations` and `polling` date ids, and an `end` on `nominations`: Count Lab's page is filled from them.
- Launch is done when at least five residents (North-East, North-West, South and a Motu-Koita village) have tried `/vote/which-seat/` on mobile data, and at least one correction or missing suburb from them has shipped.

**Out:** Track B's own data work; any new page, tool or feature; Count Lab content; redirects for the removed URLs (`/about/funding/` and the like, and the `.ics` file will return 404, which the owner's plan accepts); Tok Pisin text; candidate names.

## Definition of done
- [ ] `npm run check` exits 0, every area `OK`, in under a second.
- [ ] Data-only edits work: in scratch copies, each of these leaves `npm run check` green with no other file changed: (a) polling moved to 19 June, `announced`, with an official fixture source; (b) a `final` result for NCD Regional and changed figures for North-West; (c) one suburb entry split into two; (d) all ballot rules confirmed plus a second enrolment rule, which must not show a raw id; (e) Motu-Koita `boundary_status` set to `changed`.
- [ ] `npm run check:browser` passes: every line starts `OK`, light and dark. Needed this once because layout and CSS change.
- [ ] `_site/about/` holds only `index.html`; there is no `.ics` file; no page outside `count-lab/` links to Count Lab.
- [ ] No page outside `count-lab/` shows `null`, `undefined`, `NaN` or "Coming soon". Honest labels such as "Unconfirmed" or "Not yet captured" are fine.
- [ ] No dead references: searching `build.mjs`, `src/` (except `count-lab/`), `scripts/`, `tests/`, `.github/`, `README.md` and `AGENTS.md` for `themeBtn`, `theme-btn`, `THEME_`, `theme-head`, `data-job`, `jobs.json`, `ballot.mjs`, `ncd-2027`, `ICS_PATH`, `funding.json`, `corrections.json`, `config.json` and `contact_email` finds nothing. CSS rules that only served removed features are gone too.
- [ ] `git diff origin/main` is empty for the four Track B data files, and shows one removed line for `src/count-lab/index.html`.
- [ ] Pull request open against `main`; in its CI run `check` succeeds and `browser` is skipped. It lists every deleted and modified file, the assumptions below, and open questions.
- [ ] `SPECS.md` and `TODO.md` deleted, with their README rows, in the final commit.

After the owner merges: the deploy job on `main` succeeds, and `/`, `/about/` and `/vote/` load on the live site.

## How to verify
- Fast suite: `npm run check`
- Browser suite: `npm ci` once, then `npm run check:browser` (about a minute; Chromium is preinstalled in cloud sessions)
- Preview: `node build.mjs && python3 -m http.server -d _site 8765`

## Assumptions
- Work goes through a pull request, not straight to `main`. The plan says both "push to main" and "stop so I can review"; the second is safer because a push to `main` publishes.
- Dark mode stays, following the device, because it needs no JavaScript and already passes contrast checks.
- "Keep the browser script for manual runs" includes a manual run from GitHub's Actions tab.
- The two published promises on money (no political advertising, no paid influence) are kept inside the one-line funding statement rather than silently dropped. The rest of the six-rule charter goes, as the plan asks.
- "Mark both ballots the same way" comes from the owner's plan. The PNGEC poster covers limited preferential ballots in general and does not name the two seats.
