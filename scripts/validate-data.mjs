// Validates everything under data/. Prints one "<area>: OK" line per area and
// exits non-zero on any error. Import { loadData, validate } to test fixtures.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { CHECK_KINDS } from "../src/ballot.mjs";

export const DATE_STATUSES = ["unconfirmed", "announced", "gazetted", "changed"];
export const BOUNDARY_STATUSES = ["unchanged", "changed", "pending"];
export const SEAT_KINDS = ["open", "regional"];
export const RESULT_STAGES = ["preliminary", "final"];
export const RULE_STATUSES = ["confirmed", "unconfirmed"];
export const RULE_GROUPS = ["marking", "formality", "enrolment"];
export const PLACE_CONFIDENCE = ["official", "derived", "unconfirmed"];
export const FUNDING_KINDS = ["enhanced-profile", "briefing", "sponsorship", "grant", "partnership", "test"];

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const isIso = (s) => typeof s === "string" && ISO.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z"));
const isHttps = (s) => typeof s === "string" && /^https:\/\/[^\s]+$/.test(s);

export function loadData(dir) {
  const read = (f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
  return {
    sources: read("sources.json"), dates: read("dates.json"), seats: read("seats.json"),
    places: read("places.json"), ballot: read("ballot.json"), funding: read("funding.json"), corrections: read("corrections.json"), config: read("config.json"),
  };
}

function checkSources(sources, err) {
  if (!Array.isArray(sources)) return err("must be an array");
  const seen = new Set();
  sources.forEach((s, i) => {
    const at = `sources[${i}]${s && s.id ? ` (${s.id})` : ""}`;
    if (!s || typeof s.id !== "string" || !s.id) return err(`${at}: missing id`);
    if (seen.has(s.id)) err(`${at}: duplicate id`);
    seen.add(s.id);
    for (const k of ["publisher", "title"]) if (typeof s[k] !== "string" || !s[k]) err(`${at}: missing ${k}`);
    if (!isHttps(s.url)) err(`${at}: url must be https`);
    if (s.archive_url !== null && !isHttps(s.archive_url)) err(`${at}: archive_url must be https or null`);
    if (s.retrieved !== null && !isIso(s.retrieved)) err(`${at}: retrieved must be YYYY-MM-DD or null`);
    if (typeof s.official !== "boolean") err(`${at}: official must be true or false`);
  });
}

function checkDates(dates, byId, err) {
  if (!Array.isArray(dates)) return err("must be an array");
  const seen = new Set();
  dates.forEach((d, i) => {
    const at = `dates[${i}]${d && d.id ? ` (${d.id})` : ""}`;
    if (!d || typeof d.id !== "string" || !d.id) return err(`${at}: missing id`);
    if (seen.has(d.id)) err(`${at}: duplicate id`);
    seen.add(d.id);
    if (typeof d.label !== "string" || !d.label) err(`${at}: missing label`);
    if (!isIso(d.start)) err(`${at}: start must be YYYY-MM-DD`);
    if (d.end !== null && !isIso(d.end)) err(`${at}: end must be YYYY-MM-DD or null`);
    if (isIso(d.start) && isIso(d.end) && d.end < d.start) err(`${at}: end is before start`);
    if (!DATE_STATUSES.includes(d.status)) err(`${at}: status must be one of ${DATE_STATUSES.join(", ")}`);
    const src = byId.get(d.source);
    if (!src) err(`${at}: source "${d.source}" does not resolve`);
    // U1 acceptance: a date is either backed by an official source or marked unconfirmed.
    else if (d.status !== "unconfirmed" && !src.official) err(`${at}: status "${d.status}" needs an official source; "${d.source}" is not`);
    if (d.status === "changed" && (!d.previous || !isIso(d.previous.start))) err(`${at}: a changed date must record previous.start`);
    if (d.previous !== null && d.previous !== undefined) {
      const p = d.previous;
      if (typeof p !== "object" || !isIso(p.start)) err(`${at}: previous must be null or record previous.start`);
      else {
        if (p.end != null && !isIso(p.end)) err(`${at}: previous.end must be YYYY-MM-DD or null`);
        if (p.changed_on != null && !isIso(p.changed_on)) err(`${at}: previous.changed_on must be YYYY-MM-DD or null`);
      }
    }
  });
}

function checkSeats(seats, byId, err) {
  if (!Array.isArray(seats)) return err("must be an array");
  const seen = new Set();
  seats.forEach((s, i) => {
    const at = `seats[${i}]${s && s.id ? ` (${s.id})` : ""}`;
    if (!s || typeof s.id !== "string" || !s.id) return err(`${at}: missing id`);
    if (seen.has(s.id)) err(`${at}: duplicate id`);
    seen.add(s.id);
    for (const k of ["name", "blurb"]) if (typeof s[k] !== "string" || !s[k]) err(`${at}: missing ${k}`);
    if (!SEAT_KINDS.includes(s.kind)) err(`${at}: kind must be one of ${SEAT_KINDS.join(", ")}`);
    if (!BOUNDARY_STATUSES.includes(s.boundary_status)) err(`${at}: boundary_status must be one of ${BOUNDARY_STATUSES.join(", ")}`);
    for (const k of ["enrolment", "official_candidate_count"])
      if (s[k] !== null && !(Number.isInteger(s[k]) && s[k] >= 0)) err(`${at}: ${k} must be a whole number or null`);
    if (!Array.isArray(s.sources) || !s.sources.length) err(`${at}: needs at least one source`);
    else for (const id of s.sources) if (!byId.has(id)) err(`${at}: source "${id}" does not resolve`);
    checkResult(s.result_2022, `${at}: result_2022`, byId, err);
  });
}

/** A seat's 2022 summary: null for a new seat, else a source and figures that are each null until checked against it. */
function checkResult(r, at, byId, err) {
  if (r === null) return;
  if (!r || typeof r !== "object" || Array.isArray(r)) return err(`${at} must be an object or null`);
  if (!byId.has(r.source)) err(`${at}: source "${r.source}" does not resolve`);
  const figures = ["ballots_cast", "informal_pct", "field_size", "leader_first_prefs"];
  for (const k of ["ballots_cast", "field_size", "leader_first_prefs"])
    if (r[k] !== null && !(Number.isInteger(r[k]) && r[k] >= 0)) err(`${at}: ${k} must be a whole number or null`);
  if (r.informal_pct !== null && !(typeof r.informal_pct === "number" && r.informal_pct >= 0 && r.informal_pct <= 100)) err(`${at}: informal_pct must be a percentage or null`);
  const any = figures.some((k) => r[k] !== null);
  if (any && !RESULT_STAGES.includes(r.stage)) err(`${at}: figures need a stage (${RESULT_STAGES.join(" or ")})`);
  if (!any && r.stage !== null) err(`${at}: stage must be null when no figures are recorded`);
  if (any ? !isIso(r.as_of) : r.as_of !== null) err(`${at}: as_of must be the date the figures were last updated, or null with no figures`);
  if (any && byId.has(r.source) && !byId.get(r.source).retrieved) err(`${at}: source "${r.source}" needs a retrieved date before its figures are used`);
}

function checkPlaces(places, byId, seatIds, err) {
  if (!Array.isArray(places)) return err("must be an array");
  const seen = new Set();
  places.forEach((p, i) => {
    const at = `places[${i}]${p && p.id ? ` (${p.id})` : ""}`;
    if (!p || typeof p.id !== "string" || !p.id) return err(`${at}: missing id`);
    if (seen.has(p.id)) err(`${at}: duplicate id`);
    seen.add(p.id);
    if (typeof p.name !== "string" || !p.name) err(`${at}: missing name`);
    if (!Array.isArray(p.aliases) || !p.aliases.every((a) => typeof a === "string" && a)) err(`${at}: aliases must be an array of names`);
    if (!Array.isArray(p.seats) || !p.seats.length) err(`${at}: needs at least one seat`);
    else for (const id of p.seats) if (!seatIds.has(id)) err(`${at}: seat "${id}" does not resolve`);
    if (!PLACE_CONFIDENCE.includes(p.confidence)) err(`${at}: confidence must be one of ${PLACE_CONFIDENCE.join(", ")}`);
    const src = byId.get(p.source);
    if (!src) err(`${at}: source "${p.source}" does not resolve`);
    else if (p.confidence === "official" && !src.official) err(`${at}: confidence "official" needs an official source; "${p.source}" is not`);
  });
}

/** Ballot and enrolment rules: a rule's wording and check exist only once an official source backs it. */
function checkBallot(rules, byId, err) {
  if (!Array.isArray(rules)) return err("must be an array");
  const seen = new Set();
  rules.forEach((r, i) => {
    const at = `ballot[${i}]${r && r.id ? ` (${r.id})` : ""}`;
    if (!r || typeof r.id !== "string" || !r.id) return err(`${at}: missing id`);
    if (seen.has(r.id)) err(`${at}: duplicate id`);
    seen.add(r.id);
    if (!RULE_GROUPS.includes(r.group)) err(`${at}: group must be one of ${RULE_GROUPS.join(", ")}`);
    if (!RULE_STATUSES.includes(r.status)) err(`${at}: status must be one of ${RULE_STATUSES.join(", ")}`);
    if (r.status === "confirmed") {
      const src = byId.get(r.source);
      if (!src) err(`${at}: source "${r.source}" does not resolve`);
      else if (!src.official) err(`${at}: a confirmed rule needs an official source; "${r.source}" is not`);
      if (typeof r.text !== "string" || !r.text) err(`${at}: a confirmed rule needs its text`);
    } else {
      for (const k of ["text", "source", "check"]) if (r[k] !== null) err(`${at}: an unconfirmed rule must leave ${k} null`);
    }
    if (r.section !== null && (typeof r.section !== "string" || !r.section)) err(`${at}: section must be text or null`);
    if (r.check !== null && r.check !== undefined) {
      const params = CHECK_KINDS[r.check.kind];
      if (!params) err(`${at}: check kind must be one of ${Object.keys(CHECK_KINDS).join(", ")}`);
      else for (const k of params) if (!(Number.isInteger(r.check[k]) && r.check[k] > 0)) err(`${at}: check needs a whole number ${k}`);
    }
  });
}

function checkFunding(funding, err) {
  if (!Array.isArray(funding)) return err("must be an array");
  const seen = new Set();
  funding.forEach((f, i) => {
    const at = `funding[${i}]${f && f.id ? ` (${f.id})` : ""}`;
    if (!f || typeof f.id !== "string" || !f.id) return err(`${at}: missing id`);
    if (seen.has(f.id)) err(`${at}: duplicate id`);
    seen.add(f.id);
    if (!isIso(f.date)) err(`${at}: date must be YYYY-MM-DD`);
    for (const k of ["payer", "purpose"]) if (typeof f[k] !== "string" || !f[k]) err(`${at}: missing ${k}`);
    if (!FUNDING_KINDS.includes(f.kind)) err(`${at}: kind must be one of ${FUNDING_KINDS.join(", ")}`);
    if (typeof f.amount_kina !== "number" || !(f.amount_kina >= 0)) err(`${at}: amount_kina must be a number, 0 or more`);
  });
}

function checkCorrections(corrections, err) {
  if (!Array.isArray(corrections)) return err("must be an array");
  const seen = new Set();
  corrections.forEach((c, i) => {
    const at = `corrections[${i}]${c && c.id ? ` (${c.id})` : ""}`;
    if (!c || typeof c.id !== "string" || !c.id) return err(`${at}: missing id`);
    if (seen.has(c.id)) err(`${at}: duplicate id`);
    seen.add(c.id);
    if (!isIso(c.date)) err(`${at}: date must be YYYY-MM-DD`);
    for (const k of ["page", "page_title", "was", "now"]) if (typeof c[k] !== "string" || !c[k]) err(`${at}: missing ${k}`);
    if (typeof c.page === "string" && (/^[a-z]+:/i.test(c.page) || c.page.startsWith("/"))) err(`${at}: page must be a site path like "count-lab/"`);
  });
}

/** Returns { area: [error, ...] } for each area, in print order. */
export function validate(data) {
  const out = { sources: [], dates: [], seats: [], places: [], ballot: [], funding: [], corrections: [], config: [] };
  const errFor = (area) => (msg) => out[area].push(msg);
  checkSources(data.sources, errFor("sources"));
  const byId = new Map((Array.isArray(data.sources) ? data.sources : []).filter((s) => s && s.id).map((s) => [s.id, s]));
  checkDates(data.dates, byId, errFor("dates"));
  checkSeats(data.seats, byId, errFor("seats"));
  const seatIds = new Set((Array.isArray(data.seats) ? data.seats : []).filter((s) => s && s.id).map((s) => s.id));
  checkPlaces(data.places, byId, seatIds, errFor("places"));
  checkBallot(data.ballot, byId, errFor("ballot"));
  checkFunding(data.funding, errFor("funding"));
  checkCorrections(data.corrections, errFor("corrections"));
  const c = data.config, cerr = errFor("config");
  if (!c || typeof c !== "object" || Array.isArray(c)) cerr("must be an object");
  else if (c.contact_email !== null && !(typeof c.contact_email === "string" && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(c.contact_email))) cerr("contact_email must be an email address or null");
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), "..", "data");
  let failed = false;
  let result;
  try {
    result = validate(loadData(dir));
  } catch (e) {
    console.error(`data: could not load (${e.message})`);
    process.exit(1);
  }
  for (const [area, errors] of Object.entries(result)) {
    if (!errors.length) console.log(`${area}: OK`);
    else {
      failed = true;
      console.error(`${area}: ${errors.length} error(s)`);
      for (const e of errors) console.error(`  - ${e}`);
    }
  }
  process.exit(failed ? 1 : 0);
}
