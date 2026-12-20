import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { datesHtml, datesIcs, ICS_PATH } from "../src/dates-page.mjs";
import { renderPages, formatSpan } from "../build.mjs";
import { loadData } from "../scripts/validate-data.mjs";

const data = () => structuredClone(loadData(fileURLToPath(new URL("../data", import.meta.url))));
const STAMP = new Date("2026-12-20T00:00:00Z");

test("ics: one VEVENT per dated entry, CRLF line endings, stable UIDs", () => {
  const d = data();
  const ics = datesIcs(d, { stamp: STAMP });
  assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, d.dates.length);
  assert.equal((ics.match(/END:VEVENT/g) || []).length, d.dates.length);
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.doesNotMatch(ics.replace(/\r\n/g, ""), /[\r\n]/, "every line ends with CRLF");
  for (const line of ics.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, `line too long: ${line}`);
  for (const x of d.dates) assert.match(ics, new RegExp(`UID:${x.id}-2027@ncd-election-hub\\r\\n`));
  assert.equal(ics, datesIcs(d, { stamp: STAMP }), "same input, same file");
});

test("ics: all-day dates, end date exclusive", () => {
  const ics = datesIcs(data(), { stamp: STAMP });
  // Ranged: nominations 29 Apr – 6 May 2027 → DTEND is 7 May.
  assert.match(ics, /UID:nominations-2027@ncd-election-hub\r\nDTSTAMP:20261220T000000Z\r\nDTSTART;VALUE=DATE:20270429\r\nDTEND;VALUE=DATE:20270507\r\n/);
  // Single day: writs 30 Jul 2027 → DTEND is 31 Jul.
  assert.match(ics, /UID:writs-2027@ncd-election-hub\r\nDTSTAMP:20261220T000000Z\r\nDTSTART;VALUE=DATE:20270730\r\nDTEND;VALUE=DATE:20270731\r\n/);
  // Month and year roll over.
  const d = data();
  d.dates = [{ ...d.dates[0], start: "2027-12-31", end: null }];
  assert.match(datesIcs(d, { stamp: STAMP }), /DTEND;VALUE=DATE:20280101/);
});

test("dates page: every date appears with its status and source", () => {
  const d = data();
  const pages = renderPages();
  const html = pages.get("dates/index.html");
  assert.ok(pages.has(ICS_PATH));
  assert.match(html, /href="ncd-2027\.ics"/);
  for (const x of d.dates) {
    assert.ok(html.includes(`<b>${x.label}</b>: ${formatSpan(x)}`), x.label);
    const src = d.sources.find((s) => s.id === x.source);
    assert.ok(html.includes(`href="${src.url}"`), x.source);
  }
  assert.equal((html.match(/Status: Unconfirmed: reported/g) || []).length, d.dates.filter((x) => x.status === "unconfirmed").length);
  assert.match(html, /data-job="when-where"/);
  assert.match(html, /does not list polling places yet/);
  assert.match(html, /href="https:\/\/pngec\.gov\.pg"/);
  assert.match(html, /data-job="whats-changed"/);
  assert.match(html, /No changes recorded yet/);
  assert.match(pages.get("index.html"), /href="dates\/"/);
});

test("dates page: changes are listed from previous values, with their date", () => {
  const d = data();
  d.dates[1].previous = { start: "2027-06-19", end: "2027-07-02", changed_on: "2027-02-01" };
  const html = datesHtml(d);
  assert.match(html, /<b>Polling<\/b>: was 19 Jun – 2 Jul 2027, now 26 Jun – 9 Jul 2027\. Changed 1 Feb 2027\./);
  assert.doesNotMatch(html, /No changes recorded yet/);
});
