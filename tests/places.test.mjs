import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { renderPages } from "../build.mjs";
import { whichSeatHtml, PLACE_LABELS } from "../src/vote.mjs";
import { loadData } from "../scripts/validate-data.mjs";
import { esc } from "../src/layout.mjs";
import { fixture } from "./fixture.mjs";

const data = () => structuredClone(loadData(fileURLToPath(new URL("../data", import.meta.url))));

test("place lookup: Count Lab groupings are never more than derived", () => {
  for (const p of data().places.filter((x) => x.source === "count-lab-areas")) assert.notEqual(p.confidence, "official", p.id);
});

test("place lookup: the page renders every place with its confidence, grouped by seat", () => {
  const d = data();
  const html = renderPages().get("vote/which-seat/index.html");
  assert.match(html, /data-job="which-seat"/);
  const open = d.seats.filter((s) => s.kind === "open").map((s) => s.id);
  for (const p of d.places) {
    const items = html.split("<li ").filter((li) => li.startsWith(`data-id="${esc(p.id)}"`));
    assert.equal(items.length, p.seats.filter((id) => open.includes(id)).length, `${p.name} appears once per Open seat`);
    for (const li of items) assert.ok(li.includes(`<b>${esc(p.name)}</b> <span class="tag">${PLACE_LABELS.en[p.confidence][0]}</span>`), p.name);
  }
  for (const s of d.seats.filter((x) => x.kind === "open")) assert.ok(html.includes(`<h2 id="seat-${s.id}">${esc(s.name)}</h2>`), s.name);
  assert.match(html, /id="placeFilter" hidden/, "filter hidden without JavaScript");
  assert.match(renderPages().get("index.html"), /href="vote\/which-seat\/"/);
});

test("place lookup: places sharing a name point to each other", () => {
  const html = whichSeatHtml(fixture());
  assert.match(html, /<b>Hill and Creek<\/b>.*Also listed as "Creek village" under Bay Side\./);
  assert.match(html, /<b>Creek village<\/b>.*Also listed as "Hill and Creek" under East Side\./);
});
