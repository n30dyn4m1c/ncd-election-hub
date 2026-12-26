import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { renderPages, fill, formatSpan, formatDate } from "../build.mjs";
import { loadData } from "../scripts/validate-data.mjs";
import { statusShort } from "../src/dates.mjs";
import { esc } from "../src/layout.mjs";
import { fixture } from "./fixture.mjs";

const data = loadData(fileURLToPath(new URL("../data", import.meta.url)));

test("build: date formats", () => {
  assert.equal(formatSpan({ start: "2027-04-29", end: "2027-05-06" }), "29 Apr – 6 May 2027");
  assert.equal(formatSpan({ start: "2027-07-30", end: null }), "30 Jul 2027");
  assert.equal(formatSpan({ start: "2027-12-30", end: "2028-01-02" }), "30 Dec 2027 – 2 Jan 2028");
  assert.equal(formatDate("2027-05-06"), "6 May 2027");
});

test("build: unknown tokens fail the build", () => {
  const d = fixture();
  assert.throws(() => fill("{{@nope}}", d, "t.html"), /unknown token/);
  assert.throws(() => fill("{{@dates:nope}}", d, "t.html"), /unknown token/);
});

test("build: date and seat tokens are filled from the data", () => {
  const d = fixture();
  d.dates[1].status = "announced";
  d.seats[2].boundary_status = "pending";
  assert.match(fill("{{@dates}}", d, "t.html"), /<span>Nominations<b>3 Mar – 10 Apr 2031<\/b>Unconfirmed<\/span>\n *<span>Polling<b>5 May – 16 May 2031<\/b>Announced by PNGEC<\/span>\n *<span>Writs return<b>20 Jun 2031<\/b>Unconfirmed<\/span>/);
  const seats = fill("{{@seats}}", d, "t.html");
  assert.match(seats, /href="vote\/which-seat\/#seat-bay"><h3>Bay Side<\/h3>.*Boundaries pending/);
  assert.equal(seats.match(/Boundaries pending/g).length, 1);
});

test("build: the site is five pages and one stylesheet", () => {
  assert.deepEqual([...renderPages().keys()].sort(), ["about/index.html", "assets/site.css", "dates/index.html", "index.html", "vote/index.html", "vote/which-seat/index.html"]);
});

test("build: home shows the dates and seats in data/", () => {
  const home = renderPages().get("index.html");
  assert.doesNotMatch(home, /\{\{@/);
  for (const d of data.dates) assert.ok(home.includes(`<span>${esc(d.label)}<b>${formatSpan(d)}</b>${statusShort(d.status)}</span>`), d.id);
  for (const s of data.seats) assert.ok(home.includes(`<h3>${esc(s.name)}</h3>`), s.name);
});

test("build: every home seat card lands on an id that exists on the which-seat page", () => {
  const pages = renderPages();
  const targets = [...pages.get("index.html").matchAll(/href="vote\/which-seat\/#([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(targets, data.seats.map((s) => `seat-${s.id}`));
  for (const id of targets) assert.equal(pages.get("vote/which-seat/index.html").split(` id="${id}"`).length - 1, 1, id);
});

test("build: home says candidates are not listed yet, with the nominations date when there is one", () => {
  const d = fixture();
  d.dates[0].status = "announced";
  assert.match(fill("{{@candidates}}", d, "t.html"), /Candidates are not listed yet\. Nominations are due 3 Mar – 10 Apr 2031 \(announced by PNGEC\)\. This site will list candidates once/);
  d.dates.shift();
  assert.match(fill("{{@candidates}}", d, "t.html"), /Candidates are not listed yet\. This site will list/);
  assert.match(renderPages().get("index.html"), /Candidates are not listed yet/);
});
