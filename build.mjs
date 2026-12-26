// Builds the static site into _site/ from src/ and data/.
// Node built-ins only. Pages are HTML files with {{@token}} placeholders that
// are filled from data/; an unknown token fails the build.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadData } from "./scripts/validate-data.mjs";
import { footer, esc } from "./src/layout.mjs";
import { formatSpan, statusShort, statusInline } from "./src/dates.mjs";
import { aboutHtml } from "./src/about.mjs";
import { datesPages } from "./src/dates-page.mjs";
import { votePages } from "./src/vote.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));

export { formatDate, formatSpan } from "./src/dates.mjs";

const dateSpan = (d) => `    <span>${esc(d.label)}<b>${formatSpan(d)}</b>${statusShort(d.status)}</span>`;

const seatCard = (s) => {
  const tag = s.boundary_status === "pending" ? '<span class="tag">Boundaries pending</span>' : "";
  return `    <a class="card tool" href="vote/which-seat/#seat-${esc(s.id)}"><h3>${esc(s.name)}</h3><p>${esc(s.blurb)}</p>${tag}</a>`;
};

/** When candidates will be listed, with the nominations date and how sure it is when there is one. */
const candidatesNote = (dates) => {
  const noms = dates.find((d) => d.id === "nominations");
  return `<p>Candidates are not listed yet. ${noms ? `Nominations are due ${formatSpan(noms)} (${statusInline(noms.status)}). ` : ""}This site will list candidates once the PNG Electoral Commission publishes them, in ballot order once that is set.</p>`;
};

/** Fill {{@token}} placeholders. Throws on any token it does not know. */
export function fill(template, data, file, path = "index.html") {
  return template.replace(/\{\{@([^}]*)\}\}/g, (_, token) => {
    switch (token) {
      case "footer":
        return footer(path);
      case "dates":
        return data.dates.map(dateSpan).join("\n");
      case "seats":
        return data.seats.map(seatCard).join("\n");
      case "candidates":
        return candidatesNote(data.dates);
    }
    throw new Error(`${file}: unknown token {{@${token}}}`);
  });
}

/** Every output file as a Map of site path to contents. */
export function renderPages(root = ROOT) {
  const data = loadData(join(root, "data"));
  const read = (p) => readFileSync(join(root, "src", p), "utf8");
  const pages = new Map();
  pages.set("index.html", fill(read("home.html"), data, "src/home.html", "index.html"));
  pages.set("about/index.html", aboutHtml());
  for (const [path, html] of datesPages(data)) pages.set(path, html);
  for (const [path, html] of votePages(data)) pages.set(path, html);
  pages.set("assets/site.css", read("assets/site.css"));
  return pages;
}

export function buildSite(outDir = join(ROOT, "_site"), root = ROOT) {
  const pages = renderPages(root);
  rmSync(outDir, { recursive: true, force: true });
  for (const [path, body] of pages) {
    const dest = join(outDir, path);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, body);
  }
  // GitHub Pages: serve files as-is, no Jekyll.
  copyFileSync(join(root, ".nojekyll"), join(outDir, ".nojekyll"));
  return [...pages.keys()];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = buildSite();
  console.log(`build: OK (${files.length} files in _site/)`);
}
