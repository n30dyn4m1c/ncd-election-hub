import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { datesHtml, datesIcs, ICS_PATH } from "../src/dates-page.mjs";
import { renderPages, formatSpan } from "../build.mjs";
import { loadData } from "../scripts/validate-data.mjs";
import { STATUS_TEXT } from "../src/dates.mjs";
import { esc } from "../src/layout.mjs";
import { fixture } from "./fixture.mjs";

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
  const d = fixture();
  const ics = datesIcs(d, { stamp: STAMP });
  assert.match(ics, /UID:nominations-2027@ncd-election-hub\r\nDTSTAMP:20261220T000000Z\r\nDTSTART;VALUE=DATE:20310303\r\nDTEND;VALUE=DATE:20310411\r\n/); // ranged
  assert.match(ics, /UID:writs-2027@ncd-election-hub\r\nDTSTAMP:20261220T000000Z\r\nDTSTART;VALUE=DATE:20310620\r\nDTEND;VALUE=DATE:20310621\r\n/); // single day
  // Month and year roll over.
  d.dates = [{ ...d.dates[0], start: "2027-12-31", end: null }];
  assert.match(datesIcs(d, { stamp: STAMP }), /DTEND;VALUE=DATE:20280101/);
});

test("dates page: every date in data/ appears with its status and source", () => {
  const d = data();
  const pages = renderPages();
  const html = pages.get("dates/index.html");
  assert.ok(pages.has(ICS_PATH));
  assert.match(html, /href="ncd-2027\.ics"/);
  for (const x of d.dates) {
    const src = d.sources.find((s) => s.id === x.source);
    const item = html.split("<li>").find((li) => li.startsWith(`<b>${esc(x.label)}</b>: ${formatSpan(x)}`));
    assert.ok(item, x.label);
    assert.ok(item.includes(`Status: ${esc(STATUS_TEXT[x.status])}.`), `${x.id} status`);
    assert.ok(item.includes(`href="${esc(src.url)}"`), `${x.id} source`);
  }
  assert.match(html, /data-job="when-where"/);
  assert.match(html, /does not list polling places yet/);
  assert.match(html, /href="https:\/\/pngec\.gov\.pg"/);
  assert.match(html, /data-job="whats-changed"/);
  assert.match(pages.get("index.html"), /href="dates\/"/);
});

test("dates page: each status has its own label", () => {
  const d = fixture();
  d.dates[1].status = "announced";
  const html = datesHtml(d);
  assert.equal(html.match(/Status: Unconfirmed: reported/g).length, 2);
  assert.equal(html.match(/Status: Announced by PNGEC\./g).length, 1);
  assert.match(html, /Polling in the NCD is listed for <b>5 May – 16 May 2031<\/b> \(announced by pngec\)/);
});

test("dates page: changes are listed from previous values, with their date", () => {
  const d = fixture();
  assert.match(datesHtml(d), /No changes recorded yet/);
  d.dates[1].previous = { start: "2031-04-28", end: "2031-05-09", changed_on: "2031-02-01" };
  const html = datesHtml(d);
  assert.match(html, /<b>Polling<\/b>: was 28 Apr – 9 May 2031, now 5 May – 16 May 2031\. Changed 1 Feb 2031\./);
  assert.doesNotMatch(html, /No changes recorded yet/);
});
