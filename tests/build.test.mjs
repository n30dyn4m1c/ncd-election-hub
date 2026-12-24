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
  assert.equal(formatSpan({ start: "2027-04-29", end: "2027-05-06" }, { withYear: false }), "29 Apr – 6 May");
  assert.equal(formatSpan({ start: "2027-07-30", end: null }, { withYear: false }), "30 Jul 2027");
  assert.equal(formatSpan({ start: "2027-12-30", end: "2028-01-02" }, { withYear: false }), "30 Dec 2027 – 2 Jan 2028");
  assert.equal(formatDate("2027-05-06"), "6 May 2027");
  assert.equal(formatDate("2027-06-26", "daymonth"), "26 June");
});

test("build: unknown tokens fail the build", () => {
  const d = fixture();
  assert.throws(() => fill("{{@nope}}", d, "t.html"), /unknown or unfillable token/);
  assert.throws(() => fill("{{@date:missing.start}}", d, "t.html"), /unfillable/);
  assert.throws(() => fill("{{@date:writs.end}}", d, "t.html"), /unfillable/); // the fixture's writs has no end date
});

test("build: date and seat tokens are filled from the data", () => {
  const d = fixture();
  d.dates[1].status = "announced";
  d.seats[2].boundary_status = "pending";
  assert.match(fill("{{@dates}}", d, "t.html"), /<span>Nominations<b>3 Mar – 10 Apr 2031<\/b>Unconfirmed<\/span>\n *<span>Polling<b>5 May – 16 May 2031<\/b>Announced by PNGEC<\/span>\n *<span>Writs return<b>20 Jun 2031<\/b>Unconfirmed<\/span>/);
  assert.match(fill("{{@dates:short}}", d, "t.html"), /<span>Polling<b>5 May – 16 May<\/b><\/span>/);
  assert.equal(fill("{{@date:nominations.end}} {{@date:polling.start:daymonth}}", d, "t.html"), "10 Apr 2031 5 May");
  const seats = fill("{{@seats}}", d, "t.html");
  assert.match(seats, /href="seats\/bay\/"><h3>Bay Side<\/h3>.*Boundaries pending/);
  assert.equal(seats.match(/Boundaries pending/g).length, 1);
});

test("build: home and Count Lab show the dates and seats in data/", () => {
  const pages = renderPages();
  const home = pages.get("index.html");
  const lab = pages.get("count-lab/index.html");
  for (const html of [home, lab]) assert.doesNotMatch(html, /\{\{@/);
  for (const d of data.dates) {
    assert.ok(home.includes(`<span>${esc(d.label)}<b>${formatSpan(d)}</b>${statusShort(d.status)}</span>`), d.id);
    assert.ok(lab.includes(`<span>${esc(d.label)}<b>${formatSpan(d, { withYear: false })}</b></span>`), d.id);
  }
  const at = (id) => data.dates.find((d) => d.id === id);
  assert.ok(lab.includes(`close of nominations (${formatDate(at("nominations").end)}) to polling (${formatDate(at("polling").start, "daymonth")})`));
  for (const s of data.seats) assert.ok(home.includes(`<h3>${esc(s.name)}</h3>`), s.name);
});

test("build: Count Lab is still published, but no other page links to it", () => {
  const pages = renderPages();
  assert.ok(pages.has("count-lab/index.html"));
  for (const [path, html] of pages) if (!path.startsWith("count-lab/")) assert.doesNotMatch(html, /href="(?!https:)[^"]*count-lab/, path);
});
