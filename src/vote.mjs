// V2 and V3: the voter pages under /vote/, built from data/. Page copy is held
// in COPY by language so a Tok Pisin version can reuse the structure later;
// only English is published.
import { page, esc } from "./layout.mjs";
import { formality } from "./ballot.mjs";

/** Plain-words label and explanation for each place confidence. */
export const PLACE_LABELS = {
  en: {
    official: ["Official", "From a PNGEC or government source."],
    derived: ["Estimate", "Grouped by this site from its count simulator's suburb list. Not from an official boundary map."],
    unconfirmed: ["Not confirmed", "The seat for this place is not yet known for 2027. It may change when PNGEC publishes the new boundaries."],
  },
};

const COPY = {
  en: {
    howToVote: {
      title: "How to vote",
      description: "How to mark a formal 1-2-3 ballot in the NCD, what makes a ballot informal, and how to check your enrolment, with the source for each rule.",
      eyebrow: "Vote",
      h1: "How to vote",
      lede: (regional) => `How to mark your ballot under 1-2-3 voting (limited preferential voting), what makes a ballot informal, and how to check you are enrolled. ${esc(regional)}`,
      pendingH: "Rules not yet confirmed",
      pendingSomeH: "Some rules are not yet confirmed",
      pending: (href, title) => `This site only publishes election rules it has checked against the Organic Law on National and Local-level Government Elections or material from the PNG Electoral Commission. Rules it has not yet checked say "Not yet confirmed" below. Until they are confirmed, follow the instructions on your ballot paper and from polling officials, and see the <a href="${href}">${title}</a>.`,
      markingH: "Marking your ballot",
      ruleTitle: {
        "how-to-mark": "How to mark your choices",
        "how-many-preferences": "How many choices to number",
        "informal-ballots": "What makes a ballot informal",
        "check-enrolment": "How to check your enrolment",
      },
      unconfirmed: "Not yet confirmed",
      unconfirmedText: "This site has not yet checked this rule against an official source, so it does not state it here.",
      sourceLine: (link, section) => `Source: ${link}${section ? `, ${section}` : ""}.`,
      practiceH: "Practice ballot",
      practiceWaiting: "A practice ballot will appear here once the rules above are confirmed, so it can never tell you something the official rules do not say.",
      practiceIntro: "Number the boxes as you would on the day, then check your ballot. The candidates are made up. Nothing you enter leaves this device.",
      practiceNoJs: "The practice ballot needs JavaScript. The rules above are all you need to mark a real ballot.",
      candidate: (i) => `Candidate ${"ABCDEFGH"[i]}`,
      blank: "No number",
      checkBtn: "Check my ballot",
      formal: "Formal: this ballot follows every confirmed rule above.",
      informal: "Informal: this ballot would not be counted, because it breaks these rules:",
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
      seatLink: "About this seat",
      noPlaces: "No places listed yet.",
      also: (others) => `Also listed as ${others}.`,
      keyH: "What the labels mean",
      sourcesH: "Sources",
    },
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

export function whichSeatHtml(data, lang = "en") {
  const t = COPY[lang].whichSeat;
  const L = PLACE_LABELS[lang];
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
  const groups = data.seats.filter((s) => s.kind === "open").map((s) => {
    const list = places.filter((p) => p.seats.includes(s.id));
    return `  <section class="seat-places" aria-labelledby="seat-${esc(s.id)}">
    <h2 id="seat-${esc(s.id)}">${esc(s.name)}</h2>
    <p><a href="../../seats/${esc(s.id)}/">${t.seatLink}: ${esc(s.name)}</a></p>
${list.length ? `    <ul class="places">\n${list.map(item).join("\n")}\n    </ul>` : `    <p class="empty">${t.noPlaces}</p>`}
  </section>`;
  });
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
  <div data-job="which-seat">
${groups.join("\n")}
  </div>

  <h2>${t.keyH}</h2>
  <ul>
${Object.values(L).map(([label, text]) => `    <li><b>${label}</b>: ${text}</li>`).join("\n")}
  </ul>

  <h2>${t.sourcesH}</h2>
  <ul>
${used.map((s) => `    <li><a href="${esc(s.url)}">${esc(s.title)}</a> (${esc(s.publisher)}${s.official ? "" : ", not official"})</li>`).join("\n")}
  </ul>
${FILTER_SCRIPT}`,
  });
}

const BALLOT_SIZE = 6;

/** Practice ballot: only rendered when at least one confirmed rule carries a check. */
function practiceBallot(rules, t) {
  const live = rules.filter((r) => r.status === "confirmed" && r.check).map((r) => ({ id: r.id, status: r.status, check: r.check, text: r.text }));
  if (!live.length) return `  <p class="empty">${t.practiceWaiting}</p>`;
  const opts = `<option value="">${t.blank}</option>` + Array.from({ length: BALLOT_SIZE }, (_, i) => `<option>${i + 1}</option>`).join("");
  const rows = Array.from({ length: BALLOT_SIZE }, (_, i) =>
    `      <li><label for="pb${i}">${t.candidate(i)}</label> <select id="pb${i}" class="pb-mark">${opts}</select></li>`).join("\n");
  return `  <p class="js-off">${t.practiceNoJs}</p>
  <form class="practice" id="practice" hidden>
    <p>${t.practiceIntro}</p>
    <ol class="ballot">
${rows}
    </ol>
    <button type="submit">${t.checkBtn}</button>
    <div id="pbResult" aria-live="polite"></div>
  </form>
<script>(function(){var formality=${formality.toString()};
var rules=${JSON.stringify(live).replace(/</g, "\\u003c")},f=document.getElementById("practice"),out=document.getElementById("pbResult"),
T={formal:${JSON.stringify(t.formal)},informal:${JSON.stringify(t.informal)}};
f.hidden=false;[].forEach.call(document.querySelectorAll(".js-off"),function(e){e.hidden=true});
f.addEventListener("submit",function(e){e.preventDefault();var marks=[].map.call(f.querySelectorAll(".pb-mark"),function(s){return s.value?parseInt(s.value,10):null}),
r=formality(marks,rules);out.textContent="";var p=document.createElement("p");p.textContent=r.formal?T.formal:T.informal;out.appendChild(p);
if(!r.formal){var ul=document.createElement("ul");rules.forEach(function(x){if(r.broken.indexOf(x.id)>-1){var li=document.createElement("li");li.textContent=x.text;ul.appendChild(li)}});out.appendChild(ul)}})})();</script>`;
}

export function howToVoteHtml(data, lang = "en") {
  const t = COPY[lang].howToVote;
  const src = new Map(data.sources.map((s) => [s.id, s]));
  const pngec = src.get("pngec-home");
  const regional = data.seats.find((s) => s.kind === "regional");
  const rule = (r) => {
    const title = t.ruleTitle[r.id] || r.id;
    if (r.status !== "confirmed") return `  <h3>${title} <span class="tag">${t.unconfirmed}</span></h3>
  <p>${t.unconfirmedText}</p>`;
    const s = src.get(r.source);
    return `  <h3>${title}</h3>
  <p>${esc(r.text)}</p>
  <p class="note">${t.sourceLine(`<a href="${esc(s.url)}">${esc(s.title)}</a>`, r.section && esc(r.section))}</p>`;
  };
  const group = (g) => data.ballot.filter((r) => r.group === g);
  const anyPending = data.ballot.some((r) => r.status !== "confirmed");
  const enrol = group("enrolment");
  return page({
    path: "vote/index.html",
    title: t.title,
    description: t.description,
    eyebrow: t.eyebrow,
    h1: t.h1,
    lede: t.lede(regional ? regional.blurb : ""),
    body: `
${anyPending ? `  <div class="empty pending">
  <p><b>${data.ballot.some((r) => r.status === "confirmed") ? t.pendingSomeH : t.pendingH}.</b> ${t.pending(esc(pngec.url), esc(pngec.title))}</p>
  </div>
` : ""}
  <section data-job="formal-ballot">
  <h2>${t.markingH}</h2>
${[...group("marking"), ...group("formality")].map(rule).join("\n")}
  </section>

  <section class="no-print">
  <h2>${t.practiceH}</h2>
${practiceBallot(data.ballot, t)}
  </section>

  <section data-job="enrolment">
  <h2>${t.enrolmentH}</h2>
${enrol.some((r) => r.status === "confirmed") ? enrol.map(rule).join("\n") : `  <p>${t.enrolmentPending(esc(pngec.url), esc(pngec.title))}</p>`}
  </section>

  <p><a href="which-seat/">${t.whichSeat}</a></p>`,
  });
}

/** All pages under /vote/ as a Map of site path to HTML. */
export function votePages(data) {
  return new Map([["vote/index.html", howToVoteHtml(data)], ["vote/which-seat/index.html", whichSeatHtml(data)]]);
}
