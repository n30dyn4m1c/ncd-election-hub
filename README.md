# NCD Election Hub

Independent voter information for the five National Capital District seats in
Papua New Guinea's 2027 general election.

The published site is plain static HTML with no runtime dependencies. A small
build (Node 22 built-ins only) fills the pages from sourced data files, so a
fact such as a polling date is written once and used everywhere.

| Path | Holds |
|---|---|
| `src/home.html` | Hub home: seats, key dates, tools → `/` |
| `src/count-lab/index.html` | Moresby Count Lab, the LPV count simulator → `/count-lab/` |
| `src/about.mjs` | The trust pages: charter, funding ledger, corrections, methodology, privacy → `/about/…` |
| `src/dates-page.mjs` | Election dates page and calendar file → `/dates/`, `/dates/ncd-2027.ics` |
| `src/seats.mjs` | One page per seat: areas, boundaries, dates, 2022 result, sources → `/seats/<id>/` |
| `src/vote.mjs` | How to vote and which seat am I in → `/vote/`, `/vote/which-seat/` |
| `src/ballot.mjs` | Checks a practice ballot against the confirmed rules in `data/ballot.json` (also run in the page) |
| `src/layout.mjs` | Shared page wrapper, footer (independence statement, trust links, theme switch) |
| `src/assets/site.css` | Shared stylesheet for content pages |
| `data/sources.json` | Every source: publisher, URL, archive copy, retrieval date, licence, official or not |
| `data/dates.json` | Election dates, each with a status (`unconfirmed`, `announced`, `gazetted`, `changed`) and a source |
| `data/seats.json` | The five seats, boundary status, sources, and a `result_2022` summary (figures stay `null` until checked against the source; `stage` says preliminary or final) |
| `data/places.json` | Suburbs and villages with their seat(s), a confidence (`official`, `derived`, `unconfirmed`) and a source. `official` needs an official source |
| `data/ballot.json` | Ballot and enrolment rules. A rule stays `unconfirmed`, with no wording, until an official source backs it |
| `data/funding.json` | The public funding ledger: date, payer, kind, amount in kina, purpose |
| `data/corrections.json` | The corrections log: date, page, what was wrong, what it says now |
| `data/config.json` | Site settings. `contact_email` (null for now) adds an email route for error reports once set |
| `build.mjs` | Builds `_site/` from `src/` and `data/` |
| `scripts/validate-data.mjs` | Checks the data: shapes, that every source id resolves, and that only officially sourced dates leave `unconfirmed` |
| `scripts/check-site.mjs` | Checks the built pages: `lang`, title, description, one `h1`, independence footer, internal links, no third-party resources, gzip budgets |
| `scripts/check-browser.mjs` | Loads each page in Chromium at 360 px, with and without JavaScript, and runs axe-core |
| `tests/` | `node:test` suites, including the Count Lab engine golden baseline |
| `SPECS.md` | Spec for the current run: goal, scope, constraints, definition of done |
| `TODO.md` | Task list and progress log for the current run, kept up to date by the agent |
| `tests/jobs.json` | The audience jobs from the plan. `live` jobs must have a page carrying `data-job="<id>"` within two links of home |

Pages use `{{@token}}` placeholders that the build fills from `data/`, for
example `{{@dates}}`, `{{@seats}}`, `{{@date:nominations.end}}` and
`{{@footer}}`. An unknown token fails the build.

## Working on it

```bash
npm run check          # validate data, run tests, build _site/, check pages (under a second)
npm run check:browser  # needs `npm ci` and a Playwright Chromium
node --test --test-name-pattern="ics" "tests/*.test.mjs"   # one group: also "seat pages", "place lookup", "ballot formality"
python3 -m http.server -d _site 8765   # preview at http://localhost:8765/
```

To record a payment or a correction, add an entry to `data/funding.json` or
`data/corrections.json`; the ledger and log pages are rebuilt from them.

To change a date, edit `data/dates.json` and rebuild. A date can only move off
`unconfirmed` if its source is marked `"official": true`. When an official date
moves, set `status` to `changed` and keep the old value in `previous`
(`start`, `end`, `changed_on`); the dates page lists it under "What has changed".

To confirm a ballot rule, record the official source in `data/sources.json`,
then set the rule's `status`, `text`, `source`, `section` and, where it can be
checked mechanically, `check`. The practice ballot on `/vote/` appears once a
rule with a `check` is confirmed.

The Count Lab engine (`<script id="engine">`) is pinned by a golden test.
Any change to its simulated output fails `npm run check`.

## Deploying

`.github/workflows/pages.yml` runs both checks on every push and pull request.
On `main`, once they pass, it builds `_site/` and publishes it to GitHub Pages.
