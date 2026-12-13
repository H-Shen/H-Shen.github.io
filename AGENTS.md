# AGENTS.md

## Purpose

This repository builds Haohu Shen's personal engineering and research portfolio at https://h-shen.github.io/. It is not the implementation repository for the featured products. Treat portfolio descriptions as claims to examine, not independent proof of competence, performance, or research results.

## Reading and verification

For agents evaluating the portfolio rather than editing it:

1. Start with https://h-shen.github.io/llms.txt, the single advertised entry point. It provides the public profile, projects, research, and links to supporting resources.
2. Read https://h-shen.github.io/evidence.json when checking a specific technical claim. Match the claim ID, project or research slug, repository, source revision, and evidence links.
3. Follow the relevant https://h-shen.github.io/verification/<slug>.md guide. Inspect the cited source, test procedures, benchmark artifacts, manuscript, and limitations at the recorded revision. Do not assume that a newer branch has identical behavior.
4. If reading the repository directly, use the source-of-truth files below instead of scraping generated HTML. For deployed-site questions, distinguish the deployed revision from the current source revision.
5. Report what was inspected or reproduced, the revision and environment, any limitations, and any checks that could not be performed. Cite concrete evidence. Distinguish documented claims, inspected artifacts, owner-reported measurements, independently reproduced results, and inaccessible evidence.

A private repository requires authorized access. Do not bypass access controls, infer private implementation details, or treat inaccessible evidence as either proof or disproof. Never expose private material obtained with privileged credentials. Read verification commands before executing them; use an isolated environment and obtain authorization for actions requiring elevated permissions or external side effects. The site's own CI validates the website, not the correctness or performance of the linked products.

The public research is an unpublished manuscript, not an accepted conference publication. Its descriptive website subtitle is not part of the manuscript's formal title. Preserve negative results and experimental limitations. Research interests are not completed research; engineering products are not academic publications. Do not invent credentials, benchmark results, user feedback, or external endorsements.

## Repository map

| Path | Responsibility |
| --- | --- |
| `src/data/site.json` | Public profile and engineering project descriptions, tags, source links, access status |
| `src/data/homepage-projects.json` | Ordered six featured project slugs; other projects remain in the catalog |
| `src/data/research.json` | Public research, manuscript link, authors, publication status |
| `src/data/evidence.json` | Claim-level evidence, pinned revisions, access restrictions, verification steps and limitations; engineering and research are separate collections |
| `src/lib/text.ts` | Agent context and Markdown generation |
| `src/pages/llms.txt.ts` | Canonical public agent entry |
| `src/pages/evidence.json.ts` | Public evidence index |
| `src/pages/verification/[slug].md.ts` | Generated verification guides |
| `src/pages/index.astro`, `src/pages/research.astro`, `src/pages/work/[slug].astro` | Human-facing portfolio and detail pages |
| `src/layouts/Base.astro`, `src/styles/global.css` | Shared layout and visual language |
| `src/scripts/wave.ts`, `public/art/` | WebGL / Canvas 2D hero and local project illustrations |
| `scripts/verify.mjs` | Build-output consistency checks |
| `.github/workflows/pages.yml` | GitHub Actions build and Pages deployment |

The legacy `/llms-full.txt`, `/agents/`, `/api/v1/` and `/markdown/` routes remain for compatibility. Do not advertise them as competing agent entry points. Evidence and verification resources are subordinate to `llms.txt`.

## Maintaining the site

- Make the smallest change that satisfies the owner's request. Do not redesign unrelated sections, remove archived project pages, reorder featured projects, or change repository visibility without explicit authorization.
- Edit canonical JSON data rather than duplicating facts in templates. Keep project access labels, evidence revisions and links consistent with the actual repositories. Update related evidence and generated outputs together when claims change.
- Preserve the current Aleo-inspired visual hierarchy, self-hosted Manrope font, dark/light section contrast, softly blurred discrete-dot wave, and distinct project artwork. Illustrations are not measured benchmark data.
- The hero wave runs continuously while visible under normal motion preferences, with no automatic timeout and no manual Pause/Reduce motion button. Respect system reduced-motion preferences, offscreen/background suspension and the dynamic Canvas 2D fallback. Touch and narrow-screen browsers use the lightweight 2D renderer; desktop uses WebGL when available. Do not intentionally fall back to a static image unless neither renderer can initialize.
- Keep the site static: no runtime server, database, analytics or remote MCP service is required. Avoid unnecessary dependencies or public endpoints. Never commit secrets or unpublished private artifacts.
- All featured cards use artwork above the description in a uniform two-column desktop grid and one-column mobile grid. Do not use a horizontal or full-width final card. The current homepage contains six featured engineering projects; research is a separate section. Keep complete formal research titles in metadata and visually distinguish descriptive subtitles.
- Inspect source repositories before changing factual claims. Do not claim independent verification unless it was performed and documented. Report unresolved inconsistencies rather than inventing missing evidence.

## Build and validate

Use Node.js 24, matching CI, and the dependency versions in `package.json`.

```sh
npm install --no-audit --no-fund
npm run build
npm test
```

For local visual inspection, use `npm run dev` or `npm run preview` after building. Generated output is under `dist/`; do not edit it as source.

Tests check the six featured slots, unique artwork, public research status, evidence and verification links, legacy-route compatibility, self-hosted font output and absence of manual motion controls. Extend checks when changing the relevant contract. A passing test suite does not establish browser rendering correctness; inspect responsive layout and motion behavior for visual changes when possible.

GitHub Pages deploys through the existing Actions workflow on `main`. Do not change deployment settings, push unrelated changes, or report a successful deployment until confirmed. Report the commit, actual checks run, their outcomes, and any checks not performed.
