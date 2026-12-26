// Date formatting shared by the build and the generated pages.
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parts(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m: m - 1, d };
}

/** "6 May 2027". */
export function formatDate(iso) {
  const { y, m, d } = parts(iso);
  return `${d} ${MONTHS[m]} ${y}`;
}

/** "29 Apr – 6 May 2027". */
export function formatSpan(entry) {
  const a = parts(entry.start);
  if (!entry.end) return formatDate(entry.start);
  const b = parts(entry.end);
  const left = a.y === b.y ? `${a.d} ${MONTHS[a.m]}` : `${a.d} ${MONTHS[a.m]} ${a.y}`;
  return `${left} – ${formatDate(entry.end)}`;
}

/** Plain-words label for each date status: "Short label: longer explanation". */
export const STATUS_TEXT = {
  unconfirmed: "Unconfirmed: reported, but not yet backed by an official source",
  announced: "Announced by PNGEC",
  gazetted: "Published in the National Gazette",
  changed: "Changed from an earlier official date",
};

/** The short label alone: "Unconfirmed". */
export const statusShort = (status) => STATUS_TEXT[status].split(":")[0];

/** The short label for use mid-sentence: "announced by PNGEC". */
export const statusInline = (status) => statusShort(status).replace(/^./, (c) => c.toLowerCase());
