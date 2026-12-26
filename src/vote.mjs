// The voter pages under /vote/, built from data/.
import { page, esc } from "./layout.mjs";

/** Plain-words label and explanation for each place confidence. */
export const PLACE_LABELS = {
  official: ["Official", "From a PNGEC or government source."],
  derived: ["Estimate", "Grouped by this site from the suburb list in its count simulator, which is no longer published. Not from an official boundary map."],
  unconfirmed: ["Not confirmed", "The seat for this place is not yet known for 2027. It may change when PNGEC publishes the new boundaries."],
};

const COPY = {
  howToVote: {
    title: "How to vote",
    description: "How to mark a 1-2-3 ballot in the NCD and how to check your enrolment, with the source for each rule.",
    eyebrow: "Vote",
    h1: "How to vote",
    lede: (regional) => `How to mark your ballot under 1-2-3 voting (limited preferential voting), and how to check you are enrolled. ${esc(regional)}`,
    markingH: "Marking your ballot",
    bothBallots: "Mark your Open ballot and your Regional ballot the same way:",
    informalPending: (href, title) => `This site has not confirmed what makes a ballot informal, so ask the <a href="${href}">${title}</a>.`,
    sourceLine: (links) => `Source: ${links}.`,
    enrolmentH: "Check your enrolment",
    enrolmentPending: (href, title) => `The PNG Electoral Commission keeps the electoral roll. This site has not yet confirmed how voters can check their enrolment for 2027, so ask the <a href="${href}">${title}</a>.`,
    whichSeat: "Not sure which seat you are in? Find your suburb or village",
  },
  whichSeat: {
    title: "Which seat am I in",
    description: "Find your suburb or village and see which of the five NCD seats it is in, and how sure that is.",
    eyebrow: "Vote · Which seat",
    h1: "Which seat am I in?",
    lede: (regional) => `Find your suburb or village below to see which Open seat it is in. ${esc(regional)}`,
    caution: (href, title) => `This list is this site's best guide, not an official boundary map. Each place says how sure it is. To be certain, check your enrolment with the <a href="${href}">${title}</a>.`,
    filterLabel: "Type your suburb or village",
    shown: (n, total) => `Showing ${n} of ${total} places.`,
    none: "No place matches. Try a shorter name, or look through the list.",
    boundary: {
      unchanged: "No boundary change has been reported for 2027.",
      changed: "It has been reported that the boundaries of this seat change for 2027.",
      pending: "This is a new seat for 2027 and its boundaries have not been published yet, so it is not yet known exactly which suburbs and villages are in it. Every place listed for this seat is marked as not confirmed for that reason. This page will be updated when the PNG Electoral Commission publishes the boundaries.",
    },
    boundarySource: (links) => `Source: ${links}.`,
    regional: "The Regional seat covers the whole of the National Capital District, so every NCD voter is in it as well as one Open seat.",
    noPlaces: "No places listed yet.",
    also: (others) => `Also listed as ${others}.`,
    keyH: "What the labels mean",
    sourcesH: "Sources",
  },
};

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Places in the order given, each with the other places that share one of its names. */
function placeLinks(places) {
  return places.map((p) => {
    const names = new Set(p.aliases.map(norm));
    const others = places.filter((q) => q !== p && q.aliases.some((a) => names.has(norm(a))));
    return { ...p, others };
  });
}

// Filters the list as the reader types. The list works without it.
const FILTER_SCRIPT = `<script>(function(){var w=document.getElementById("placeFilter"),q=document.getElementById("placeQ"),c=document.getElementById("placeCount"),
items=[].slice.call(document.querySelectorAll("[data-names]")),secs=[].slice.call(document.querySelectorAll(".seat-places")),
uniq=function(l){var o={};l.forEach(function(li){o[li.getAttribute("data-id")]=1});return Object.keys(o).length},total=uniq(items),
norm=function(s){return s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim()};w.hidden=false;
function run(){var v=norm(q.value),shown=[];items.forEach(function(li){var ok=!v||li.getAttribute("data-names").indexOf(v)>-1;li.hidden=!ok;if(ok)shown.push(li)});var n=uniq(shown);
secs.forEach(function(s){s.hidden=!!v&&!s.querySelector("[data-names]:not([hidden])")});
c.textContent=v?(n?c.getAttribute("data-shown").replace("{n}",n).replace("{t}",total):c.getAttribute("data-none")):""}
q.addEventListener("input",run)})();</script>`;

export function whichSeatHtml(data) {
  const t = COPY.whichSeat;
  const L = PLACE_LABELS;
  const src = new Map(data.sources.map((s) => [s.id, s]));
  const seatName = new Map(data.seats.map((s) => [s.id, s.name]));
  const regional = data.seats.find((s) => s.kind === "regional");
  const pngec = src.get("pngec-home");
  const places = placeLinks(data.places);
  const item = (p) => {
    const names = [p.name, ...p.aliases, ...p.seats.map((id) => seatName.get(id))].map(norm).join("|");
    const also = p.others.length ? `<br><span class="note">${t.also(p.others.map((o) => `"${esc(o.name)}" under ${o.seats.map((id) => esc(seatName.get(id))).join(" and ")}`).join("; "))}</span>` : "";
    return `      <li data-id="${esc(p.id)}" data-names="${esc(names)}"><b>${esc(p.name)}</b> <span class="tag">${L[p.confidence][0]}</span>${also}</li>`;
  };
  const sourceItem = (s) => `<a href="${esc(s.url)}">${esc(s.title)}</a> (${esc(s.publisher)}${s.official ? "" : ", not official"})`;
  /** What is known about the seat's boundaries, with the seat's sources when a change is reported. */
  const boundary = (s) => `    <p>${t.boundary[s.boundary_status]}</p>${s.boundary_status === "unchanged" ? "" : `
    <p class="note">${t.boundarySource(s.sources.map((id) => sourceItem(src.get(id))).join("; "))}</p>`}`;
  const groups = data.seats.filter((s) => s.kind === "open").map((s) => {
    const list = places.filter((p) => p.seats.includes(s.id));
    return `  <section class="seat-places" aria-labelledby="seat-${esc(s.id)}">
    <h2 id="seat-${esc(s.id)}">${esc(s.name)}</h2>
${boundary(s)}
${list.length ? `    <ul class="places">\n${list.map(item).join("\n")}\n    </ul>` : `    <p class="empty">${t.noPlaces}</p>`}
  </section>`;
  });
  // Every NCD voter is in the Regional seat, so the filter never hides it (it is not a .seat-places section).
  const regionalSection = regional ? `
  <section aria-labelledby="seat-${esc(regional.id)}">
    <h2 id="seat-${esc(regional.id)}">${esc(regional.name)}</h2>
    <p>${t.regional}</p>
  </section>` : "";
  const used = [...new Set(data.places.map((p) => p.source))].map((id) => src.get(id));
  return page({
    path: "vote/which-seat/index.html",
    title: t.title,
    description: t.description,
    eyebrow: t.eyebrow,
    h1: t.h1,
    lede: t.lede(regional ? regional.blurb : ""),
    body: `
  <p>${t.caution(esc(pngec.url), esc(pngec.title))}</p>
  <div class="filter" id="placeFilter" hidden>
    <label for="placeQ">${t.filterLabel}</label>
    <input id="placeQ" type="search" autocomplete="off" spellcheck="false">
    <p id="placeCount" aria-live="polite" data-shown="${esc(t.shown("{n}", "{t}"))}" data-none="${esc(t.none)}"></p>
  </div>
${groups.join("\n")}${regionalSection}

  <h2>${t.keyH}</h2>
  <ul>
${Object.values(L).map(([label, text]) => `    <li><b>${label}</b>: ${text}</li>`).join("\n")}
  </ul>

  <h2>${t.sourcesH}</h2>
  <ul>
${used.map((s) => `    <li>${sourceItem(s)}</li>`).join("\n")}
  </ul>
${FILTER_SCRIPT}`,
  });
}

export function howToVoteHtml(data) {
  const t = COPY.howToVote;
  const src = new Map(data.sources.map((s) => [s.id, s]));
  const pngec = src.get("pngec-home");
  const regional = data.seats.find((s) => s.kind === "regional");
  const confirmed = (group) => data.ballot.filter((r) => r.group === group && r.status === "confirmed");
  /** One source line for the given rules, naming each source once. */
  const sourceLine = (rules) => {
    const links = rules.map((r) => `<a href="${esc(src.get(r.source).url)}">${esc(src.get(r.source).title)}</a>${r.section ? `, ${esc(r.section)}` : ""}`);
    return `  <p class="note">${t.sourceLine([...new Set(links)].join("; "))}</p>`;
  };
  /** Each confirmed rule in the group as text plus source, or `pending` when there is none. */
  const rules = (group, pending) =>
    confirmed(group).map((r) => `  <p>${esc(r.text)}</p>\n${sourceLine([r])}`).join("\n") || `  <p>${pending(esc(pngec.url), esc(pngec.title))}</p>`;
  const marking = confirmed("marking");
  return page({
    path: "vote/index.html",
    title: t.title,
    description: t.description,
    eyebrow: t.eyebrow,
    h1: t.h1,
    lede: t.lede(regional ? regional.blurb : ""),
    body: `
  <h2>${t.markingH}</h2>
  <p>${t.bothBallots}</p>
  <ul>
${marking.map((r) => `    <li>${esc(r.text)}</li>`).join("\n")}
  </ul>
${sourceLine(marking)}
${rules("formality", t.informalPending)}

  <h2>${t.enrolmentH}</h2>
${rules("enrolment", t.enrolmentPending)}

  <p><a href="which-seat/">${t.whichSeat}</a></p>`,
  });
}

/** All pages under /vote/ as a Map of site path to HTML. */
export function votePages(data) {
  return new Map([["vote/index.html", howToVoteHtml(data)], ["vote/which-seat/index.html", whichSeatHtml(data)]]);
}
