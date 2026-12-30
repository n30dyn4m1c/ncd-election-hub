# Decisions

What Neo decided or approved, newest first. Entries come from his own words or from pull requests he merged. Dates are Port Moresby time. Coding rules are in `AGENTS.md`, not here. This repo is public, so leave out client matters, prices, contact details, other people's names and anything about security.

- **2026-12-26: The aim is a free, neutral voter guide for NCD voters on their phones: your seat, who is standing, and how to vote. It is not a tool for campaigns.** Source: `AGENTS.md`, "Aim".
- **2026-12-26: The site has five pages: home, How to vote, Which seat am I in, Election dates, and About. The count simulator, seat pages and 2022 results are gone, with no redirects.** Why: residents should test the final version. Source: PR #17.
- **2026-12-26: Say "suburb or area", not "village".** Why: the NCD is a city. Place names that contain "villages" stay as they are. Source: PR #17.
- **2026-12-25: After the cut to five pages, only the data and the corrections list change until the launch rule in `AGENTS.md` is met.** Source: PRs #12 and #17, `AGENTS.md`, "Lock after the cut to five pages".
- **2026-12-25: Every page shows a contact email.** Why: readers can report a mistake without a GitHub account. Source: PR #13.
- **2026-12-21: PNGEC's 2005 poster on preferential voting counts as an official source, although another site hosts it.** Why: PNGEC produced it. Source: PR #10.
- **Standing: The site is self-funded, takes no political advertising, and nobody can pay to change what it says.** Source: `src/about.mjs`.
