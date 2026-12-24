// The dates page (/dates/), built from data/dates.json.
// Page copy is held in COPY by language so a Tok Pisin version can reuse the
// structure later; only English is published.
import { page, esc } from "./layout.mjs";
import { formatSpan, formatDate, STATUS_TEXT } from "./dates.mjs";

const COPY = {
  en: {
    title: "Election dates",
    description: "Key dates for the 2027 election in the five NCD seats, how sure each one is, where it comes from, and what has changed.",
    eyebrow: "Dates",
    h1: "Election dates",
    lede: "Key dates for the 2027 election in the NCD, how sure each one is, and where it comes from. PNG election timetables can move, so check the label on each date.",
    datesH: "Key dates",
    status: "Status",
    source: "Source",
    changesH: "What has changed",
    changesNone: "No changes recorded yet.",
    changesNoneMore: "When an official date moves, the old and new dates will be listed here with the date of the change.",
    changeLine: (label, was, now, on) => `<b>${label}</b>: was ${was}, now ${now}. ${on ? `Changed ${on}.` : "Date of the change not recorded."}`,
    whenWhereH: "When and where do I vote",
    when: (span, status) => `Polling in the NCD is listed for <b>${span}</b> (${status.toLowerCase()}).`,
    where: (href, title) => `This site does not list polling places yet. For where to vote, check with the PNG Electoral Commission: <a href="${href}">${title}</a>.`,
  },
};

const statusShort = (s) => STATUS_TEXT[s].split(":")[0];

/** The dates page HTML. */
export function datesHtml(data, lang = "en") {
  const t = COPY[lang];
  const src = new Map(data.sources.map((s) => [s.id, s]));
  const link = (id) => { const s = src.get(id); return `<a href="${esc(s.url)}">${esc(s.title)}</a>`; };
  const items = data.dates.map((d) => `    <li><b>${esc(d.label)}</b>: ${formatSpan(d)}<br>
      ${t.status}: ${esc(STATUS_TEXT[d.status])}.<br>
      ${t.source}: ${link(d.source)}</li>`).join("\n");
  const changes = data.dates.filter((d) => d.previous && d.previous.start).map((d) =>
    `    <li>${t.changeLine(esc(d.label), formatSpan(d.previous), formatSpan(d), d.previous.changed_on ? formatDate(d.previous.changed_on) : null)}</li>`);
  const changeBody = changes.length
    ? `  <ul>\n${changes.join("\n")}\n  </ul>`
    : `  <p class="empty"><b>${t.changesNone}</b> ${t.changesNoneMore}</p>`;
  const polling = data.dates.find((d) => d.id === "polling");
  const pngec = src.get("pngec-home");
  return page({
    path: "dates/index.html",
    title: t.title,
    description: t.description,
    eyebrow: t.eyebrow,
    h1: t.h1,
    lede: t.lede,
    body: `
  <h2>${t.datesH}</h2>
  <ul class="rules">
${items}
  </ul>

  <section data-job="when-where">
  <h2>${t.whenWhereH}</h2>
${polling ? `  <p>${t.when(formatSpan(polling), statusShort(polling.status))}</p>\n` : ""}  <p>${t.where(esc(pngec.url), esc(pngec.title))}</p>
  </section>

  <section data-job="whats-changed">
  <h2>${t.changesH}</h2>
${changeBody}
  </section>`,
  });
}

/** The dates page as a Map of site path to HTML. */
export function datesPages(data) {
  return new Map([["dates/index.html", datesHtml(data)]]);
}
