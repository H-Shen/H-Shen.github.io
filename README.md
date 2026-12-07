# H-Shen.github.io

Personal engineering and research website. Astro static build, custom WebGL 2 dot-matrix hero with a traveling wave of dot sizes and brightness (no continuous wave strokes) with reduced-motion and non-WebGL fallback, and no runtime services.

## Development

Use Node.js 24 or newer compatible with Astro. Run `npm install`, `npm run dev`, then `npm run build && npm test`.

Edit `src/data/site.json` to update public project and profile content. HTML, JSON, Markdown and llms.txt are generated from that data. Only publicly verifiable repositories are listed. Do not publish private repository contents, personal contact details or unsupported benchmark claims.

## Deployment

GitHub Pages settings: choose GitHub Actions as the source. Build with npm, upload dist, and deploy using the Pages workflow. See [Astro deployment docs](https://docs.astro.build/en/guides/deploy/github/).

No custom domain, server, database or remote MCP required.
