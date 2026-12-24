import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { renderPages } from "../build.mjs";
import { seatHtml } from "../src/seats.mjs";
import { esc } from "../src/layout.mjs";
import { loadData } from "../scripts/validate-data.mjs";
import { fixture } from "./fixture.mjs";

const data = () => structuredClone(loadData(fileURLToPath(new URL("../data", import.meta.url))));

test("seat pages: one page per seat, each with its name, sources, areas and 2022 section", () => {
  const d = data();
  const pages = renderPages();
  for (const s of d.seats) {
    const html = pages.get(`seats/${s.id}/index.html`);
    assert.ok(html, s.id);
    assert.ok(html.includes(`<h1>${esc(s.name)}</h1>`), s.id);
    for (const id of s.sources) assert.ok(html.includes(`href="${esc(d.sources.find((x) => x.id === id).url)}"`), `${s.id} → ${id}`);
    if (s.kind === "open") for (const p of d.places.filter((x) => x.seats.includes(s.id))) assert.ok(html.includes(`<b>${esc(p.name)}</b>`), `${s.id}: ${p.name}`);
    else assert.match(html, /whole of the National Capital District/);
    assert.ok(pages.get("index.html").includes(`href="seats/${s.id}/"`), `home links ${s.id}`);
    assert.match(html, /Candidates are not listed yet/);
  }
});

test("seat pages: each boundary status has its own wording", () => {
  const d = fixture();
  const html = (status) => seatHtml({ ...d.seats[1], boundary_status: status }, d);
  assert.match(html("pending"), /<section class="pending">[\s\S]*boundaries have not been published yet/);
  assert.match(html("changed"), /reported that the boundaries of this seat change/);
  assert.match(html("unchanged"), /No boundary change has been reported/);
  for (const s of ["changed", "unchanged"]) assert.doesNotMatch(html(s), /have not been published yet/);
});

test("seat pages: a new seat has no 2022 result", () => {
  const d = fixture();
  assert.match(seatHtml({ ...d.seats[1], result_2022: null }, d), /new seat, so it has no 2022 result/);
});

test("seat pages: 2022 figures appear only once recorded, with their stage", () => {
  const d = fixture();
  const east = d.seats[1];
  assert.match(seatHtml(east, d), /Not yet captured/);
  east.result_2022 = { source: "news", stage: "preliminary", as_of: "2022-08-07", ballots_cast: 12345, informal_pct: 4.56, field_size: 9, leader_first_prefs: null };
  let html = seatHtml(east, d);
  assert.match(html, /Preliminary figures, not the final result<\/b>, last updated 7 Aug 2022/);
  assert.match(html, /Ballots cast: <b>12,345<\/b>/);
  assert.match(html, /Informal ballots: <b>4\.56%<\/b>/);
  assert.match(html, /Candidates: <b>9<\/b>/);
  assert.match(html, /Title news<\/a>\. Publisher: Publisher news, not official\./);
  assert.doesNotMatch(html, /First preferences|Not yet captured|winner/i);
  Object.assign(east.result_2022, { source: "official", stage: "final", leader_first_prefs: 6789 });
  html = seatHtml(east, d);
  assert.match(html, /<b>Final result<\/b>/);
  assert.match(html, /First preferences for the leading candidate: <b>6,789<\/b>/);
  assert.doesNotMatch(html, /Preliminary/);
  assert.match(html, /Title official<\/a>\. Publisher: Publisher official\./);
});

test("seat pages: date labels keep their capitals mid-sentence", () => {
  const d = fixture();
  for (const x of d.dates) x.status = "announced";
  const html = seatHtml(d.seats[1], d);
  assert.match(html, /<b>Polling<\/b>: 5 May – 16 May 2031 \(announced by PNGEC\)/);
  assert.match(html, /Nominations are due 3 Mar – 10 Apr 2031 \(announced by PNGEC\)/);
});

test("seat pages: areas come from the places data with their confidence", () => {
  const d = fixture();
  assert.match(seatHtml(d.seats[1], d), /<b>Hill and Creek<\/b> <span class="tag">Estimate<\/span>/);
  assert.doesNotMatch(seatHtml(d.seats[1], d), /Creek village/);
});
