# NCD Election Hub

Independent voter information for the five National Capital District seats in
Papua New Guinea's 2027 general election.

**Live site: <https://n30dyn4m1c.github.io/ncd-election-hub/>**

Voters can check how to mark a 1-2-3 ballot, which seat their suburb or area
is in, and the key election dates and how sure each one is. The site is not the PNG Electoral Commission, and it is not run by any
party or candidate.

The published site is plain static HTML with no runtime dependencies. A small
build (Node 22 built-ins only) fills the pages from sourced data files, so a
fact such as a polling date is written once and used everywhere.

| Path | Holds |
|---|---|
| `src/home.html` | Hub home: voter pages, seats, key dates → `/` |
| `src/about.mjs` | The about page: who runs the site, money, sourcing, privacy, contact, corrections → `/about/` |
| `src/dates-page.mjs` | Election dates page → `/dates/` |
| `src/vote.mjs` | How to vote and which seat am I in → `/vote/`, `/vote/which-seat/` |
| `src/layout.mjs` | Shared page wrapper, footer (independence statement, about link), and `CONTACT_EMAIL` |
| `src/assets/site.css` | Shared stylesheet for content pages |
| `data/sources.json` | Every source: publisher, URL, retrieval date, official or not |
| `data/dates.json` | Election dates, each with a status (`unconfirmed`, `announced`, `gazetted`, `changed`) and a source |
| `data/seats.json` | The five seats, their boundary status, and the sources for any reported boundary change |
| `data/places.json` | Suburbs and areas with their seat(s), a confidence (`official`, `derived`, `unconfirmed`) and a source. `official` needs an official source |
| `data/ballot.json` | Ballot and enrolment rules. A rule stays `unconfirmed`, with no wording, until an official source backs it |
| `build.mjs` | Builds `_site/` from `src/` and `data/` |
| `scripts/validate-data.mjs` | Checks the data: shapes, that every source id resolves, and that only officially sourced dates leave `unconfirmed` |
| `scripts/check-site.mjs` | Checks the built pages: `lang`, title, description, one `h1`, independence footer, internal links, no third-party resources, gzip budgets |
| `scripts/check-browser.mjs` | Loads each page in Chromium at 360 px, with and without JavaScript, and runs axe-core in light and dark |
| `tests/` | `node:test` suites. `tests/fixture.mjs` is invented data for tests, so editing `data/` never breaks them |
| `docs/DECISIONS.md` | What the owner has decided, newest first |

Pages use `{{@token}}` placeholders that the build fills from `data/`, for
example `{{@dates}}`, `{{@seats}}`, `{{@candidates}}` and `{{@footer}}`. An unknown token fails
the build.

## Working on it

```bash
npm run check          # validate data, run tests, build _site/, check pages (under a second)
npm run check:browser  # needs `npm ci` and a Playwright Chromium
node --test --test-name-pattern="dates page" "tests/*.test.mjs"   # one group: also "which seat", "place lookup", "how to vote"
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

## Deploying

`.github/workflows/pages.yml` runs `npm run check` on every pull request and
every push to `main`. On `main`, once it passes, it builds `_site/` and
publishes it to GitHub Pages. The browser check does not run on GitHub, so run
`npm run check:browser` before merging a layout or CSS change.
