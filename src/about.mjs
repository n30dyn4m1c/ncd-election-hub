// The one page about the site itself. Corrections are edited here by hand.
import { page, esc, CONTACT_EMAIL } from "./layout.mjs";

const OWNER = "https://github.com/n30dyn4m1c";

/** Newest first. One line each: the date, what was wrong, and what is right now. */
const CORRECTIONS = [
  "<b>20 Dec 2026:</b> The count simulator said NCD Regional had 29 candidates in 2022. It had 30.",
  "<b>20 Dec 2026:</b> The count simulator's 2022 notes said the first-preference count covered 93% of polling teams in Moresby North-West and 97% in North-East. Those were estimates that PNGEC says run low where ballot boxes were combined; the first-preference totals equal all ballots cast. The notes no longer give a percentage.",
  "<b>20 Dec 2026:</b> The count simulator built its Moresby North-West and North-East rivals from vote shares after rounds of preferences (26.70% and 18.29% for the top two in North-West, 10.58% and 10.24% in North-East). It now uses shares of first preferences (26.62% and 18.25%, and 10.43% and 10.11%).",
  "<b>20 Dec 2026:</b> The count simulator gave the top two in Moresby North-East about 10,500 and 10,200 first preferences in 2022, which were totals after 31 rounds of preferences. The preliminary first-preference count was about 10,400 and 10,100.",
  "<b>20 Dec 2026:</b> The count simulator gave the top two in Moresby North-West 16,151 (26.7%) and 11,064 (18.3%) first preferences in 2022, which were totals after three rounds of preferences. The preliminary first-preference count was 16,106 (26.6%) and 11,041 (18.3%).",
];

export function aboutHtml(email = CONTACT_EMAIL) {
  const issues = `<a href="${OWNER}/ncd-election-hub/issues">GitHub issues page</a>`;
  return page({
    path: "about/index.html",
    email,
    title: "About",
    description: "Who runs the NCD Election Hub, how it is paid for, where its facts come from, what it stores about you, and what it has corrected.",
    eyebrow: "About",
    h1: "About this site",
    body: `
  <h2>Who runs it</h2>
  <p>This site is run by <a href="${OWNER}">n30dyn4m1c</a>. It is independent: it is not the PNG Electoral Commission (PNGEC), and it is not run by any party or candidate.</p>

  <h2>Money</h2>
  <p>The site is self-funded, takes no political advertising, and nobody can pay to change what it says.</p>

  <h2>Where the facts come from</h2>
  <p>Dates and voting rules are shown as confirmed only when an official source backs them. Everything else is labelled, for example as unconfirmed, preliminary or an estimate.</p>

  <h2>Privacy</h2>
  <p>The site has no accounts, no cookies and no analytics. Its count simulator saves your plan in your own browser and does not send it anywhere. The site is hosted on GitHub Pages, and GitHub may log visitors' IP addresses.</p>

  <h2>Contact</h2>
  <p>${email ? `Email <a href="mailto:${esc(email)}">${esc(email)}</a>` : `Use the site's ${issues}, which is public and needs a free GitHub account,`} to ask a question or report a mistake. Say which page is wrong and, if you can, where the right information is published.</p>

  <h2>Corrections</h2>
  <ul>
${CORRECTIONS.map((c) => `    <li>${c}</li>`).join("\n")}
  </ul>`,
  });
}
