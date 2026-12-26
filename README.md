# NCD Election Hub

Independent voter information for the five National Capital District seats in
Papua New Guinea's 2027 general election.

**Live site: <https://n30dyn4m1c.github.io/ncd-election-hub/>**

Voters can check how to mark a 1-2-3 ballot, which seat their suburb or village
is in, the key election dates and how sure each one is, and a page for each
seat. The site is not the PNG Electoral Commission, and it is not run by any
party or candidate.

The published site is plain static HTML with no runtime dependencies. A small
build (Node 22 built-ins only) fills the pages from sourced data files, so a
fact such as a polling date is written once and used everywhere.

| Path | Holds |
|---|---|
| `src/home.html` | Hub home: voter pages, seats, key dates → `/` |
| `src/count-lab/index.html` | Moresby Count Lab, the LPV count simulator → `/count-lab/`. Still published, but not linked from other pages |
| `src/about.mjs` | The about page: who runs the site, money, sourcing, privacy, contact, corrections → `/about/` |
| `src/dates-page.mjs` | Election dates page → `/dates/` |
| `src/seats.mjs` | One page per seat: areas, boundaries, dates, 2022 result, sources → `/seats/<id>/` |
| `src/vote.mjs` | How to vote and which seat am I in → `/vote/`, `/vote/which-seat/` |
| `src/layout.mjs` | Shared page wrapper, footer (independence statement, about link), and `CONTACT_EMAIL` |
| `src/assets/site.css` | Shared stylesheet for content pages |
| `data/sources.json` | Every source: publisher, URL, archive copy, retrieval date, licence, official or not |
| `data/dates.json` | Election dates, each with a status (`unconfirmed`, `announced`, `gazetted`, `changed`) and a source |
| `data/seats.json` | The five seats, boundary status, sources, and a `result_2022` summary (figures stay `null` until checked against the source; `stage` says preliminary or final) |
| `data/places.json` | Suburbs and villages with their seat(s), a confidence (`official`, `derived`, `unconfirmed`) and a source. `official` needs an official source |
| `data/ballot.json` | Ballot and enrolment rules. A rule stays `unconfirmed`, with no wording, until an official source backs it |
| `build.mjs` | Builds `_site/` from `src/` and `data/` |
| `scripts/validate-data.mjs` | Checks the data: shapes, that every source id resolves, and that only officially sourced dates leave `unconfirmed` |
| `scripts/check-site.mjs` | Checks the built pages: `lang`, title, description, one `h1`, independence footer, internal links, no third-party resources, gzip budgets |
| `scripts/check-browser.mjs` | Loads each page in Chromium at 360 px, with and without JavaScript, and runs axe-core in light and dark |
| `SPECS.md`, `TODO.md` | Plan and task list for the run that cuts the site to five pages. Deleted when it finishes |
| `tests/` | `node:test` suites, including the Count Lab engine golden baseline. `tests/fixture.mjs` is invented data for tests, so editing `data/` never breaks them |

Pages use `{{@token}}` placeholders that the build fills from `data/`, for
example `{{@dates}}`, `{{@seats}}`, `{{@date:nominations.end}}` and
`{{@footer}}`. An unknown token fails the build.

## Working on it

```bash
npm run check          # validate data, run tests, build _site/, check pages (under a second)
npm run check:browser  # needs `npm ci` and a Playwright Chromium
node --test --test-name-pattern="dates page" "tests/*.test.mjs"   # one group: also "seat pages", "place lookup", "how to vote"
python3 -m http.server -d _site 8765   # preview at http://localhost:8765/
```

To record a correction, add a dated bullet at the top of `CORRECTIONS` in
`src/about.mjs`. To change the contact address, edit `CONTACT_EMAIL` in
`src/layout.mjs`; it shows in every footer and on `/about/`.

To change a date, edit `data/dates.json` and rebuild. A date can only move off
`unconfirmed` if its source is marked `"official": true`. When an official date
moves, set `status` to `changed` and keep the old value in `previous`
(`start`, `end`, `changed_on`); the dates page lists it under "What has changed".

To confirm a ballot rule, record the official source in `data/sources.json`,
then set the rule's `status`, `text`, `source` and `section`. It appears on
`/vote/` with its source. New rules can be added the same way.

The Count Lab engine (`<script id="engine">`) is pinned by a golden test.
Any change to its simulated output fails `npm run check`.

## Deploying

`.github/workflows/pages.yml` runs `npm run check` on every push and pull
request. On `main`, once it passes, it builds `_site/` and publishes it to
GitHub Pages. The browser check runs only when started by hand from the Actions
tab, so run `npm run check:browser` before merging a layout or CSS change.
