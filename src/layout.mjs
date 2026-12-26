// Shared page furniture: relative paths, footer, and the
// wrapper for generated content pages.

export const INDEPENDENCE =
  'This site is independent. It is not the PNG Electoral Commission. For official enrolment, polling places and results, see <a href="https://pngec.gov.pg">pngec.gov.pg</a>.';

/** The site's public contact address, supplied by the owner. Null leaves it out. Never a placeholder. */
export const CONTACT_EMAIL = "neomalesa@protonmail.com";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** Prefix from a built file back to the site root: "index.html" → "", "vote/which-seat/index.html" → "../../". */
export const rel = (path) => "../".repeat(path.split("/").length - 1);

/** Footer contents for a page at `path`: independence statement, about link and, once set, the contact address. */
export function footer(path, email = CONTACT_EMAIL) {
  const contact = email ? ` · <a href="mailto:${esc(email)}">${esc(email)}</a>` : "";
  return `<p>${INDEPENDENCE}</p>
    <p class="foot-links"><a href="${rel(path)}about/">About this site</a>${contact}</p>`;
}

/** A complete content page using the shared stylesheet. */
export function page({ path, title, description, eyebrow, h1, lede, body, email = CONTACT_EMAIL }) {
  const root = rel(path);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · NCD Election Hub</title>
<meta name="description" content="${esc(description)}">
<link rel="stylesheet" href="${root}assets/site.css">
</head>
<body>
<div class="wrap">
  <nav class="crumb"><a href="${root}">← NCD Election Hub</a></nav>
  <div class="eyebrow">${esc(eyebrow)}</div>
  <h1>${esc(h1)}</h1>
  ${lede ? `<p class="lede">${lede}</p>` : ""}
${body}
  <footer>
    ${footer(path, email)}
  </footer>
</div>
</body>
</html>
`;
}
