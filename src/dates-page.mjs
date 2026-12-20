// V4: the dates page (/dates/) and its calendar file, built from data/dates.json.
// Page copy is held in COPY by language so a Tok Pisin version can reuse the
// structure later; only English is published.
import { page, esc } from "./layout.mjs";
import { formatSpan, formatDate, STATUS_TEXT } from "./dates.mjs";

export const ICS_PATH = "dates/ncd-2027.ics";

const COPY = {
  en: {
    title: "Election dates",
    description: "Key dates for the 2027 election in the five NCD seats, how sure each one is, where it comes from, and what has changed. Add them to your calendar.",
    eyebrow: "Dates",
    h1: "Election dates",
    lede: "When nominations, polling and the return of writs are due, how sure each date is, and where it comes from. PNG election timetables can move, so check the label on each date.",
    datesH: "Key dates",
    status: "Status",
    source: "Source",
    calendarH: "Add the dates to your calendar",
    calendar: (href) => `<a href="${href}">Download the calendar file</a> (ncd-2027.ics). It works with most phone and computer calendars. If a date changes, download it again to update your calendar.`,
    changesH: "What has changed",
    changesNone: "No changes recorded yet.",
    changesNoneMore: "When an official date moves, the old and new dates will be listed here with the date of the change.",
    changeLine: (label, was, now, on) => `<b>${label}</b>: was ${was}, now ${now}. ${on ? `Changed ${on}.` : "Date of the change not recorded."}`,
    whenWhereH: "When and where do I vote",
    when: (span, status) => `Polling in the NCD is listed for <b>${span}</b> (${status.toLowerCase()}).`,
    where: (href, title) => `This site does not list polling places yet. For where to vote, check with the PNG Electoral Commission: <a href="${href}">${title}</a>.`,
    calName: "NCD Election Hub: 2027 dates",
    calSummary: (label, status) => `${label} (NCD 2027, ${status.toLowerCase()})`,
    calDesc: (status, title, url) => `Status: ${status}. Source: ${title} ${url}. From the NCD Election Hub, an independent site. It is not the PNG Electoral Commission.`,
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
  <p>${t.calendar("ncd-2027.ics")}</p>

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

const ymd = (iso) => iso.replace(/-/g, "");
const nextDay = (iso) => new Date(Date.parse(iso + "T00:00:00Z") + 86400000).toISOString().slice(0, 10);
/** Escape TEXT values (RFC 5545 §3.3.11). */
const icsText = (s) => String(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
/** Fold lines longer than 75 octets (RFC 5545 §3.1). */
function fold(line) {
  const out = [];
  let cur = "", size = 0;
  for (const ch of line) {
    const n = Buffer.byteLength(ch);
    if (size + n > (out.length ? 74 : 75)) { out.push(cur); cur = ""; size = 0; }
    cur += ch; size += n;
  }
  out.push(cur);
  return out.join("\r\n ");
}

/** The calendar file: one all-day VEVENT per date. DTEND is the day after the last day (exclusive). */
export function datesIcs(data, { stamp = new Date(), lang = "en" } = {}) {
  const t = COPY[lang];
  const src = new Map(data.sources.map((s) => [s.id, s]));
  const dtstamp = stamp.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NCD Election Hub//Election dates//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${icsText(t.calName)}`];
  for (const d of data.dates) {
    const s = src.get(d.source);
    lines.push("BEGIN:VEVENT",
      `UID:${d.id}-2027@ncd-election-hub`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${ymd(d.start)}`,
      `DTEND;VALUE=DATE:${ymd(nextDay(d.end || d.start))}`,
      `SUMMARY:${icsText(t.calSummary(d.label, statusShort(d.status)))}`,
      `DESCRIPTION:${icsText(t.calDesc(STATUS_TEXT[d.status], s.title, s.url))}`,
      `URL:${s.url}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}

/** Dates page and calendar file as a Map of site path to contents. */
export function datesPages(data, opts) {
  return new Map([["dates/index.html", datesHtml(data)], [ICS_PATH, datesIcs(data, opts)]]);
}
