// V1: one page per seat under /seats/<id>/, built from data/. Page copy is held
// in COPY by language so a Tok Pisin version can reuse the structure later;
// only English is published.
import { page, esc } from "./layout.mjs";
import { formatSpan, formatDate, STATUS_TEXT } from "./dates.mjs";
import { PLACE_LABELS } from "./vote.mjs";

const COPY = {
  en: {
    kind: { open: "Open electorate", regional: "Regional electorate" },
    description: (name) => `${name} in the 2027 PNG election: the areas it covers, key dates, its 2022 result and sources.`,
    eyebrow: (kind) => `Seat · ${kind}`,
    areasH: "Areas in this seat",
    areasRegional: "The Regional seat covers the whole of the National Capital District, so every NCD voter is in it as well as one Open seat.",
    areasNone: "No areas are listed for this seat yet.",
    areasMore: "Find your suburb or village on the which-seat page",
    areasCaution: "These are this site's best guide, not an official boundary map. Each place says how sure it is.",
    boundaryH: "Boundaries",
    boundary: {
      unchanged: "No boundary change has been reported for 2027.",
      changed: "It has been reported that the boundaries of this seat change for 2027. See the sources below for what has been reported.",
      pending: "This is a new seat for 2027 and its boundaries have not been published yet, so it is not yet known exactly which suburbs and villages are in it. Every place listed above is marked as not confirmed for that reason. This page will be updated when the PNG Electoral Commission publishes the boundaries.",
    },
    datesH: "Key dates",
    datesMore: "All dates, what has changed, and a calendar file",
    resultH: "The 2022 result",
    resultNew: "This is a new seat, so it has no 2022 result.",
    resultNone: (link) => `Not yet captured. This site has not yet recorded checked 2022 figures for this seat. They are published at ${link}.`,
    stage: { preliminary: "Preliminary figures, not the final result", final: "Final result" },
    asOf: (d) => `last updated ${d}`,
    ballots: "Ballots cast",
    informal: "Informal ballots",
    field: "Candidates",
    leader: "First preferences for the leading candidate",
    resultFrom: (link, official) => `From ${link}${official ? "" : " (an unofficial copy of the PNG Electoral Commission's results page)"}.`,
    candidatesH: "Candidates for 2027",
    candidates: (span) => `Candidates are not listed yet. Nominations are due ${span}. This site will list candidates once the PNG Electoral Commission publishes them, in ballot order once that is set.`,
    sourcesH: "Sources",
    notOfficial: "not official",
  },
};

const pct = (n) => `${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}%`;
const num = (n) => n.toLocaleString("en-US");

export function seatHtml(seat, data, lang = "en") {
  const t = COPY[lang];
  const src = new Map(data.sources.map((s) => [s.id, s]));
  const link = (id) => { const s = src.get(id); return `<a href="${esc(s.url)}">${esc(s.title)}</a>`; };
  const L = PLACE_LABELS[lang];
  const kind = t.kind[seat.kind];

  const places = data.places.filter((p) => p.seats.includes(seat.id));
  const areas = seat.kind === "regional"
    ? `  <p>${t.areasRegional}</p>`
    : places.length
      ? `  <p>${t.areasCaution}</p>
  <ul class="places">
${places.map((p) => `    <li><b>${esc(p.name)}</b> <span class="tag">${L[p.confidence][0]}</span></li>`).join("\n")}
  </ul>`
      : `  <p class="empty">${t.areasNone}</p>`;

  const r = seat.result_2022;
  let result;
  if (r === null) result = `  <p>${t.resultNew}</p>`;
  else if (r.stage === null) result = `  <p>${t.resultNone(link(r.source))}</p>`;
  else {
    const rows = [[t.ballots, r.ballots_cast, num], [t.informal, r.informal_pct, pct], [t.field, r.field_size, num], [t.leader, r.leader_first_prefs, num]]
      .filter(([, v]) => v !== null).map(([label, v, f]) => `    <li>${label}: <b>${f(v)}</b></li>`);
    result = `  <p><b>${t.stage[r.stage]}</b>, ${t.asOf(formatDate(r.as_of))}.</p>
  <ul>
${rows.join("\n")}
  </ul>
  <p>${t.resultFrom(link(r.source), src.get(r.source).official)}</p>`;
  }

  const noms = data.dates.find((d) => d.id === "nominations");
  return page({
    path: `seats/${seat.id}/index.html`,
    title: seat.name,
    description: t.description(seat.name),
    eyebrow: t.eyebrow(kind),
    h1: seat.name,
    lede: esc(seat.blurb),
    body: `
  <h2>${t.areasH}</h2>
${areas}
  <p><a href="../../vote/which-seat/">${t.areasMore}</a></p>

  <section${seat.boundary_status === "pending" ? ' class="pending"' : ""}>
  <h2>${t.boundaryH}</h2>
  <p>${t.boundary[seat.boundary_status]}</p>
  </section>

  <h2>${t.datesH}</h2>
  <ul>
${data.dates.map((d) => `    <li><b>${esc(d.label)}</b>: ${formatSpan(d)} (${STATUS_TEXT[d.status].split(":")[0].toLowerCase()})</li>`).join("\n")}
  </ul>
  <p><a href="../../dates/">${t.datesMore}</a></p>

  <section data-job="seat-2022">
  <h2>${t.resultH}</h2>
${result}
  </section>

  <h2>${t.candidatesH}</h2>
  <p>${t.candidates(noms ? formatSpan(noms) + ` (${STATUS_TEXT[noms.status].split(":")[0].toLowerCase()})` : "")}</p>

  <h2>${t.sourcesH}</h2>
  <ul>
${seat.sources.map((id) => `    <li>${link(id)} (${esc(src.get(id).publisher)}${src.get(id).official ? "" : `, ${t.notOfficial}`})</li>`).join("\n")}
  </ul>`,
  });
}

/** Every seat page as a Map of site path to HTML. */
export function seatPages(data) {
  return new Map(data.seats.map((s) => [`seats/${s.id}/index.html`, seatHtml(s, data)]));
}
