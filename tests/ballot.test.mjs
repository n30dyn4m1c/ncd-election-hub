import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { formality, CHECK_KINDS } from "../src/ballot.mjs";
import { howToVoteHtml } from "../src/vote.mjs";
import { renderPages } from "../build.mjs";
import { loadData, validate } from "../scripts/validate-data.mjs";

const data = () => structuredClone(loadData(fileURLToPath(new URL("../data", import.meta.url))));
// Fixture rules exercise the checker. They are not the real rules, which come
// only from data/ballot.json once an official source confirms them.
const rule = (id, check) => ({ id, group: "formality", status: "confirmed", text: `Fixture rule ${id}.`, source: "pngec-home", section: null, check });
const F = {
  first: rule("first", { kind: "first-preference" }),
  min3: rule("min3", { kind: "min-preferences", n: 3 }),
  min3capped: rule("min3capped", { kind: "min-preferences", n: 3, capped: true }),
  norep: rule("norep", { kind: "no-repeats" }),
  seq: rule("seq", { kind: "sequence" }),
};

test("ballot formality: every check kind has a formal and an informal case", () => {
  const cases = [
    [F.first, [1, null, null], true], [F.first, [2, 3, null], false],
    [F.min3, [1, 2, 3, null], true], [F.min3, [1, 2, null, null], false],
    [F.min3capped, [1, 2], true], [F.min3, [1, 2], false],
    [F.norep, [1, 2, 3], true], [F.norep, [1, 1, 2], false],
    [F.seq, [3, 1, 2, null], true], [F.seq, [1, 3, null, null], false],
  ];
  for (const [r, marks, want] of cases) assert.equal(formality(marks, [r]).formal, want, `${r.id} ${JSON.stringify(marks)}`);
  assert.deepEqual(Object.keys(CHECK_KINDS).sort(), ["first-preference", "min-preferences", "no-repeats", "sequence"]);
});

test("ballot formality: reports every broken rule, and ignores unconfirmed rules", () => {
  const r = formality([2, 2, null], [F.first, F.norep, F.min3, F.seq]);
  assert.equal(r.formal, false);
  assert.deepEqual(r.broken, ["first", "norep", "min3", "seq"]);
  const unconfirmed = { ...F.min3, status: "unconfirmed" };
  assert.deepEqual(formality([1, null, null], [unconfirmed]), { formal: false, broken: [], checked: 0 }, "no confirmed rule, no verdict");
});

test("ballot formality: each confirmed rule in data has an official source and a known check", () => {
  const d = data();
  assert.deepEqual(validate(d).ballot, []);
  for (const r of d.ballot.filter((x) => x.status === "confirmed")) {
    assert.ok(d.sources.find((s) => s.id === r.source).official, r.id);
    if (r.check) assert.ok(CHECK_KINDS[r.check.kind], r.id);
  }
});

test("ballot formality: the page states no unconfirmed rule and shows no practice ballot without one", () => {
  const d = data();
  const html = renderPages().get("vote/index.html");
  assert.match(html, /data-job="formal-ballot"/);
  assert.match(html, /data-job="enrolment"/);
  assert.match(html, /href="which-seat\/"/);
  assert.match(renderPages().get("index.html"), /href="vote\/"/);
  const pending = d.ballot.filter((r) => r.status !== "confirmed" && r.group !== "enrolment").length;
  assert.equal((html.match(/<span class="tag">Not yet confirmed<\/span>/g) || []).length, pending);
  if (!d.ballot.some((r) => r.status === "confirmed" && r.check)) {
    assert.doesNotMatch(html, /id="practice"/);
    assert.match(html, /practice ballot will appear here once the rules above are confirmed/);
  }
});

test("ballot formality: confirmed rules show their text and source, and switch on the practice ballot", () => {
  const d = data();
  d.ballot = [{ ...F.min3, id: "how-many-preferences", group: "marking", section: "s. 1 (fixture)" }];
  const html = howToVoteHtml(d);
  assert.match(html, /Fixture rule min3\./);
  assert.match(html, /Source: <a href="https:\/\/pngec\.gov\.pg">PNG Electoral Commission<\/a>, s\. 1 \(fixture\)\./);
  assert.match(html, /<form class="practice" id="practice" hidden>/);
  assert.equal((html.match(/class="pb-mark"/g) || []).length, 6);
  assert.match(html, /var formality=function formality/);
  assert.doesNotMatch(html, /Rules not yet confirmed/);
});

test("ballot formality: confirmed rules in data appear on the page with their official source", () => {
  const d = data();
  const html = renderPages().get("vote/index.html");
  for (const r of d.ballot.filter((x) => x.status === "confirmed")) {
    const s = d.sources.find((x) => x.id === r.source);
    assert.ok(s.official, r.id);
    assert.ok(html.includes(`<p>${r.text}</p>`), `${r.id} text`);
    assert.ok(html.includes(`<a href="${s.url}">${s.title}</a>${r.section ? `, ${r.section}` : ""}.`), `${r.id} source`);
  }
  // No confirmed rule says what makes a ballot informal, so the practice ballot stays off.
  if (!d.ballot.some((r) => r.status === "confirmed" && r.check)) assert.doesNotMatch(html, /id="practice"/);
});
