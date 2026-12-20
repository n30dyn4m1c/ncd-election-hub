import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { renderPages } from "../build.mjs";
import { seatHtml } from "../src/seats.mjs";
import { loadData } from "../scripts/validate-data.mjs";

const data = () => structuredClone(loadData(fileURLToPath(new URL("../data", import.meta.url))));

test("seat pages: one page per seat, each with its name, sources and 2022 section", () => {
  const d = data();
  const pages = renderPages();
  assert.equal(d.seats.length, 5);
  for (const s of d.seats) {
    const html = pages.get(`seats/${s.id}/index.html`);
    assert.ok(html, s.id);
    assert.match(html, new RegExp(`<h1>${s.name}</h1>`));
    assert.match(html, /data-job="seat-2022"/);
    for (const id of s.sources) assert.ok(html.includes(`href="${d.sources.find((x) => x.id === id).url}"`), `${s.id} → ${id}`);
    assert.ok(pages.get("index.html").includes(`href="seats/${s.id}/"`), `home links ${s.id}`);
    assert.match(html, /Candidates are not listed yet/);
  }
});

test("seat pages: Motu-Koita says its boundaries are pending and has no 2022 result", () => {
  const html = renderPages().get("seats/mk/index.html");
  assert.match(html, /boundaries have not been published yet/);
  assert.match(html, /new seat, so it has no 2022 result/);
  assert.match(html, /class="pending"/);
});

test("seat pages: 2022 figures appear only once recorded, with their stage", () => {
  const d = data();
  const reg = d.seats.find((s) => s.id === "reg");
  assert.match(seatHtml(reg, d), /Not yet captured/);
  const nw = d.seats.find((s) => s.id === "nw");
  const html = seatHtml(nw, d);
  assert.match(html, /Preliminary figures, not the final result<\/b>, last updated 7 Aug 2022/);
  assert.match(html, /Ballots cast: <b>63,359<\/b>/);
  assert.match(html, /Informal ballots: <b>4\.52%<\/b>/);
  assert.match(html, /Candidates: <b>27<\/b>/);
  assert.match(html, /unofficial copy/);
  assert.doesNotMatch(html, /winner/i);
  assert.match(html, /First preferences for the leading candidate: <b>16,106<\/b>/);
  assert.match(seatHtml(d.seats.find((s) => s.id === "ne"), d), /First preferences for the leading candidate: <b>10,391<\/b>/);
  const south = seatHtml(d.seats.find((s) => s.id === "south"), d);
  assert.match(south, /First preferences for the leading candidate: <b>28,111<\/b>/);
  assert.match(south, /Ballots cast: <b>50,658<\/b>/);
});

test("seat pages: areas come from places.json with their confidence", () => {
  const d = data();
  const html = renderPages().get("seats/south/index.html");
  for (const p of d.places.filter((x) => x.seats.includes("south"))) assert.ok(html.includes(`<b>${p.name}</b>`), p.name);
  assert.match(renderPages().get("seats/reg/index.html"), /whole of the National Capital District/);
});
