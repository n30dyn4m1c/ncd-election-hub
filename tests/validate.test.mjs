import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { loadData, validate } from "../scripts/validate-data.mjs";
import { fixture } from "./fixture.mjs";

const DATA = fileURLToPath(new URL("../data", import.meta.url));
const errors = (data) => Object.values(validate(data)).flat();

const CLEAN = { sources: [], dates: [], seats: [], places: [], ballot: [], funding: [], corrections: [], config: [] };

test("data validation: repository data is clean", () => {
  assert.deepEqual(validate(loadData(DATA)), CLEAN);
});

test("data validation: the fixture the tests start from is clean", () => {
  assert.deepEqual(validate(fixture()), CLEAN);
});

test("data validation: a gazetted date needs an official source", () => {
  const d = fixture();
  d.dates[0].status = "gazetted"; // its source is a newspaper
  assert.match(errors(d).join("\n"), /needs an official source/);
});

test("data validation: an unconfirmed date may rest on an unofficial source", () => {
  const d = fixture();
  d.dates[0].status = "unconfirmed";
  assert.deepEqual(errors(d), []);
});

test("data validation: source ids must resolve", () => {
  const d = fixture();
  d.dates[1].source = "nope";
  d.seats[0].sources = ["missing"];
  const e = errors(d).join("\n");
  assert.match(e, /source "nope" does not resolve/);
  assert.match(e, /source "missing" does not resolve/);
});

test("data validation: a changed date must keep its previous value", () => {
  const d = fixture();
  d.dates[2].source = "official";
  d.dates[2].status = "changed";
  assert.match(errors(d).join("\n"), /previous\.start/);
  d.dates[2].previous = { start: "2031-06-13", end: null };
  assert.deepEqual(errors(d), []);
});

test("data validation: bad shapes are reported, not thrown", () => {
  const d = fixture();
  d.dates[0].end = "2031-01-01"; // before start
  d.sources[0].url = "http://insecure.example";
  d.sources.push({ ...d.sources[1] }); // duplicate id
  d.seats[0].kind = "senate";
  const e = errors(d).join("\n");
  for (const re of [/end is before start/, /url must be https/, /duplicate id/, /kind must be one of/]) assert.match(e, re);
});

test("data validation: funding and corrections entries are checked", () => {
  const d = fixture();
  d.funding = [
    { id: "t1", date: "2027-01-10", payer: "Test", kind: "test", amount_kina: 1, purpose: "Test payment" },
    { id: "t1", date: "soon", payer: "", kind: "donation", amount_kina: -5, purpose: "x" },
  ];
  d.corrections = [{ id: "c1", date: "2027-01-11", page: "https://example.com", page_title: "Home", was: "a", now: "b" }];
  const e = validate(d);
  for (const re of [/duplicate id/, /date must be/, /missing payer/, /kind must be one of/, /amount_kina/]) assert.match(e.funding.join("\n"), re);
  assert.match(e.corrections.join("\n"), /page must be a site path/);
});

test("data validation: contact_email is an address or null", () => {
  const d = fixture();
  d.config.contact_email = "not an email";
  assert.match(validate(d).config.join(), /contact_email/);
  d.config.contact_email = "errors@example.org";
  assert.deepEqual(validate(d).config, []);
});

test("data validation: previous values and the change date are checked", () => {
  const d = fixture();
  d.dates[0].previous = { start: "someday", end: null };
  assert.match(errors(d).join("\n"), /previous must be null or record previous\.start/);
  d.dates[0].previous = { start: "2031-02-24", end: "2031-04-03", changed_on: "last week" };
  assert.match(errors(d).join("\n"), /previous\.changed_on must be/);
  d.dates[0].previous.changed_on = "2027-01-15";
  assert.deepEqual(errors(d), []);
});

test("data validation: places need unique ids, real seats, a confidence and a source", () => {
  const d = fixture();
  d.places.push({ ...d.places[0] }); // duplicate id
  d.places.push({ id: "bad", name: "", aliases: "Gerehu", seats: ["xx"], confidence: "certain", source: "nope" });
  d.places.push({ id: "empty", name: "Nowhere", aliases: [], seats: [], confidence: "derived", source: "news" });
  const e = validate(d).places.join("\n");
  for (const re of [/duplicate id/, /missing name/, /aliases must be an array/, /seat "xx" does not resolve/, /confidence must be one of/, /source "nope" does not resolve/, /needs at least one seat/]) assert.match(e, re);
});

test("data validation: a place is official only with an official source", () => {
  const d = fixture();
  d.places[0].confidence = "official"; // its source is not official
  assert.match(validate(d).places.join("\n"), /needs an official source/);
  d.places[0].source = "pngec-home";
  assert.deepEqual(validate(d).places, []);
});

test("data validation: 2022 figures need a stage, a date and a retrieved source", () => {
  const d = fixture();
  const east = d.seats[1]; // no 2022 figures recorded
  east.result_2022.ballots_cast = 1000; // figures with no stage or date, from an unretrieved source
  let e = validate(d).seats.join("\n");
  for (const re of [/figures need a stage/, /as_of must be/, /needs a retrieved date/]) assert.match(e, re);
  east.result_2022.stage = "final";
  east.result_2022.as_of = "2022-08-01";
  d.sources.find((s) => s.id === east.result_2022.source).retrieved = "2026-12-20";
  assert.deepEqual(validate(d).seats, []);
  east.result_2022.informal_pct = 140;
  east.result_2022.field_size = 2.5;
  east.result_2022.source = "nope";
  e = validate(d).seats.join("\n");
  for (const re of [/informal_pct must be a percentage/, /field_size must be a whole number/, /source "nope" does not resolve/]) assert.match(e, re);
});

test("data validation: a ballot rule is confirmed only with an official source and its text", () => {
  const d = fixture();
  const r = d.ballot.find((x) => x.status === "unconfirmed");
  r.status = "confirmed"; // no source, no text
  let e = validate(d).ballot.join("\n");
  assert.match(e, /source "null" does not resolve/);
  assert.match(e, /needs its text/);
  r.source = "news"; // not official
  r.text = "Some rule.";
  assert.match(validate(d).ballot.join("\n"), /needs an official source/);
  r.source = "pngec-home";
  r.check = { kind: "min-preferences", n: 0 };
  assert.match(validate(d).ballot.join("\n"), /whole number n/);
  r.check = { kind: "min-preferences", n: 3 };
  assert.deepEqual(validate(d).ballot, []);
});

test("data validation: an unconfirmed ballot rule carries no wording, source or check", () => {
  const d = fixture();
  const r = d.ballot.find((x) => x.status === "unconfirmed");
  r.text = "Written from memory.";
  r.check = { kind: "guess" };
  d.ballot.push({ ...d.ballot[0] });
  const e = validate(d).ballot.join("\n");
  for (const re of [/must leave text null/, /must leave check null/, /check kind must be one of/, /duplicate id/]) assert.match(e, re);
});
