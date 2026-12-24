// A small made-up data set for tests about rendering and validation, so they
// never depend on what data/ says today. Every value here is invented except
// the pngec-home source, which the pages look up by id.
const source = (id, official, extra) => ({ id, publisher: `Publisher ${id}`, title: `Title ${id}`, url: `https://${id}.example/page`, archive_url: null, retrieved: null, licence: null, official, ...extra });
const date = (id, label, start, end) => ({ id, label, start, end, status: "unconfirmed", source: "news", previous: null });
const seat = (id, name, extra) => ({ id, name, kind: "open", blurb: `Blurb ${id}.`, boundary_status: "unchanged", enrolment: null, official_candidate_count: null, sources: ["news"], result_2022: { source: "official", stage: null, as_of: null, ballots_cast: null, informal_pct: null, field_size: null, leader_first_prefs: null }, ...extra });
const place = (id, name, aliases, seats) => ({ id, name, aliases, seats, confidence: "derived", source: "news" });

export const fixture = () => ({
  sources: [
    source("pngec-home", true, { publisher: "PNG Electoral Commission", title: "PNG Electoral Commission", url: "https://pngec.gov.pg" }),
    source("official", true),
    source("news", false),
  ],
  dates: [date("nominations", "Nominations", "2031-03-03", "2031-04-10"), date("polling", "Polling", "2031-05-05", "2031-05-16"), date("writs", "Writs return", "2031-06-20", null)],
  seats: [seat("whole", "Whole City", { kind: "regional" }), seat("east", "East Side"), seat("bay", "Bay Side")],
  places: [place("hill", "Hill and Creek", ["Hill", "Creek"], ["east"]), place("creek-village", "Creek village", ["Creek"], ["bay"])],
  ballot: [
    { id: "mark", group: "marking", status: "confirmed", text: "Fixture marking rule.", source: "official", section: "page 9", check: null },
    { id: "informal", group: "formality", status: "unconfirmed", text: null, source: null, section: null, check: null },
    { id: "enrol", group: "enrolment", status: "unconfirmed", text: null, source: null, section: null, check: null },
  ],
  funding: [],
  corrections: [],
  config: { contact_email: null },
});
