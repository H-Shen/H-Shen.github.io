# H-Shen.github.io

Personal engineering and research website. Astro static build, custom WebGL 2 dot-matrix hero with a traveling wave of dot sizes and brightness (no continuous wave strokes) with reduced-motion and non-WebGL fallback, and no runtime services.

## Development

Use Node.js 24 or newer compatible with Astro. Run `npm install`, `npm run dev`, then `npm run build && npm test`.

Edit `src/data/site.json` to update public project and profile content. HTML and the canonical agent document are generated from that data. Only publicly verifiable repositories are listed. Do not publish private repository contents, personal contact details or unsupported benchmark claims.

## Agent access

[llms.txt](https://h-shen.github.io/llms.txt) is the single advertised agent entry point. It contains the complete public profile, research interests, selected projects, source and paper links, and collaboration details in one response. Existing JSON, per-project Markdown, `/agents/` and `/llms-full.txt` URLs remain available for backward compatibility, but are no longer advertised as separate resources.

## Deployment

GitHub Pages settings: choose GitHub Actions as the source. Build with npm, upload dist, and deploy using the Pages workflow. See [Astro deployment docs](https://docs.astro.build/en/guides/deploy/github/).

No custom domain, server, database or remote MCP required.
