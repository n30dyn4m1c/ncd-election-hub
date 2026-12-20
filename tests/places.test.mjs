import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderPages } from "../build.mjs";
import { whichSeatHtml, PLACE_LABELS } from "../src/vote.mjs";
import { loadData } from "../scripts/validate-data.mjs";
import { esc } from "../src/layout.mjs";

const data = () => structuredClone(loadData(fileURLToPath(new URL("../data", import.meta.url))));

/** Area names in Count Lab's AREAS, read from the page source (the engine is not run or changed). */
function countLabAreas() {
  const src = readFileSync(fileURLToPath(new URL("../src/count-lab/index.html", import.meta.url)), "utf8");
  const block = src.match(/const AREAS = (\{[\s\S]*?\n  \});/)[1];
  return Object.entries(Function(`return ${block}`)()).flatMap(([seat, list]) => list.map((a) => ({ seat, name: a.name })));
}

test("place lookup: every Count Lab area is in places.json under the same seat", () => {
  const d = data();
  const areas = countLabAreas();
  assert.ok(areas.length >= 19);
  for (const a of areas) {
    const p = d.places.find((x) => x.name === a.name);
    assert.ok(p, `missing place "${a.name}"`);
    assert.ok(p.seats.includes(a.seat), `${a.name} should list seat ${a.seat}`);
  }
});

test("place lookup: Count Lab groupings are never more than derived", () => {
  for (const p of data().places.filter((x) => x.source === "count-lab-areas")) assert.notEqual(p.confidence, "official", p.id);
});

test("place lookup: the page renders every place with its confidence, grouped by seat", () => {
  const d = data();
  const html = renderPages().get("vote/which-seat/index.html");
  assert.match(html, /data-job="which-seat"/);
  for (const p of d.places) {
    const n = (html.match(new RegExp(`<b>${esc(p.name).replace(/[()]/g, "\\$&")}</b> <span class="tag">${PLACE_LABELS.en[p.confidence][0]}</span>`, "g")) || []).length;
    assert.equal(n, p.seats.length, `${p.name} appears once per seat`);
  }
  for (const s of d.seats.filter((x) => x.kind === "open")) assert.ok(html.includes(`<h2 id="seat-${s.id}">${s.name}</h2>`), s.name);
  assert.match(html, /id="placeFilter" hidden/, "filter hidden without JavaScript");
  assert.match(renderPages().get("index.html"), /href="vote\/which-seat\/"/);
});

test("place lookup: places sharing a name point to each other", () => {
  const html = whichSeatHtml(data());
  assert.match(html, /Also listed as "Pari and Vabukori" under Motu-Koita/);
});
