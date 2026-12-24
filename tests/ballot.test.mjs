import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { howToVoteHtml } from "../src/vote.mjs";
import { esc } from "../src/layout.mjs";
import { renderPages } from "../build.mjs";
import { loadData } from "../scripts/validate-data.mjs";
import { fixture } from "./fixture.mjs";

const confirm = (r, text) => Object.assign(r, { status: "confirmed", text, source: "official", section: "s. 1" });

test("how to vote: every confirmed rule in data/ appears with its source", () => {
  const d = loadData(fileURLToPath(new URL("../data", import.meta.url)));
  const pages = renderPages();
  const html = pages.get("vote/index.html");
  for (const r of d.ballot.filter((x) => x.status === "confirmed")) {
    const s = d.sources.find((x) => x.id === r.source);
    assert.ok(html.includes(`>${esc(r.text)}<`), `${r.id} text`);
    assert.ok(html.includes(`<a href="${esc(s.url)}">${esc(s.title)}</a>${r.section ? `, ${esc(r.section)}` : ""}`), `${r.id} source`);
  }
  assert.match(html, /href="which-seat\/"/);
  assert.match(pages.get("index.html"), /href="vote\/"/);
});

test("how to vote: marking rules are bullets with their shared source shown once", () => {
  const d = fixture();
  d.ballot.push({ ...d.ballot[0], id: "mark-two", text: "Second marking rule." });
  const html = howToVoteHtml(d);
  assert.match(html, /Open ballot and your Regional ballot the same way:<\/p>\s*<ul>\s*<li>Fixture marking rule\.<\/li>\s*<li>Second marking rule\.<\/li>\s*<\/ul>/);
  assert.equal(html.split("Title official").length - 1, 1);
  assert.match(html, /Source: <a href="https:\/\/official\.example\/page">Title official<\/a>, page 9\./);
});

test("how to vote: unconfirmed rules point to PNGEC and state nothing", () => {
  const html = howToVoteHtml(fixture());
  assert.match(html, /has not confirmed what makes a ballot informal, so ask the <a href="https:\/\/pngec\.gov\.pg">/);
  assert.match(html, /not yet confirmed how voters can check their enrolment/);
});

test("how to vote: a confirmed rule replaces its pending sentence, without showing its id", () => {
  const d = fixture();
  confirm(d.ballot[1], "Informal rule.");
  confirm(d.ballot[2], "Enrolment rule.");
  d.ballot.push({ ...d.ballot[2], id: "enrol-two", text: "Second enrolment rule." });
  const html = howToVoteHtml(d);
  for (const text of ["Informal rule.", "Enrolment rule.", "Second enrolment rule."])
    assert.ok(html.includes(`<p>${text}</p>\n  <p class="note">Source: <a href="https://official.example/page">Title official</a>, s. 1.</p>`), text);
  assert.doesNotMatch(html, /has not confirmed|not yet confirmed|enrol-two/);
});
