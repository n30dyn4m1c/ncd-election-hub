import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { renderPages } from "../build.mjs";
import { whichSeatHtml, PLACE_LABELS } from "../src/vote.mjs";
import { loadData } from "../scripts/validate-data.mjs";
import { esc } from "../src/layout.mjs";
import { fixture } from "./fixture.mjs";

const data = () => structuredClone(loadData(fileURLToPath(new URL("../data", import.meta.url))));

test("place lookup: the count simulator's groupings are never more than derived", () => {
  for (const p of data().places.filter((x) => x.source === "count-lab-areas")) assert.notEqual(p.confidence, "official", p.id);
});

test("place lookup: the page renders every place with its confidence, grouped by seat", () => {
  const d = data();
  const html = renderPages().get("vote/which-seat/index.html");
  const open = d.seats.filter((s) => s.kind === "open").map((s) => s.id);
  for (const p of d.places) {
    const items = html.split("<li ").filter((li) => li.startsWith(`data-id="${esc(p.id)}"`));
    assert.equal(items.length, p.seats.filter((id) => open.includes(id)).length, `${p.name} appears once per Open seat`);
    for (const li of items) assert.ok(li.includes(`<b>${esc(p.name)}</b> <span class="tag">${PLACE_LABELS[p.confidence][0]}</span>`), p.name);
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

test("which seat: each Open seat says what is known about its boundaries", () => {
  const section = (status) => {
    const d = fixture();
    Object.assign(d.seats[1], { boundary_status: status, sources: status === "unchanged" ? [] : ["news", "official"] });
    return whichSeatHtml(d).match(/<section[^>]*aria-labelledby="seat-east">[\s\S]*?<\/section>/)[0];
  };
  const sources = '<p class="note">Source: <a href="https://news.example/page">Title news</a> (Publisher news, not official); <a href="https://official.example/page">Title official</a> (Publisher official).</p>';
  assert.match(section("unchanged"), /No boundary change has been reported/);
  assert.doesNotMatch(section("unchanged"), /Source:/);
  assert.match(section("changed"), /reported that the boundaries of this seat change/);
  assert.match(section("pending"), /boundaries have not been published yet/);
  for (const s of ["changed", "pending"]) assert.ok(section(s).includes(sources), s);
  for (const s of ["changed", "unchanged"]) assert.doesNotMatch(section(s), /have not been published yet/);
});

test("which seat: the Regional seat has a section that the filter never hides", () => {
  const html = whichSeatHtml(fixture());
  assert.match(html, /<section aria-labelledby="seat-whole">\s*<h2 id="seat-whole">Whole City<\/h2>\s*<p>The Regional seat covers the whole of the National Capital District/);
  assert.match(html, /querySelectorAll\("\.seat-places"\)/, "the filter hides only .seat-places sections");
});
