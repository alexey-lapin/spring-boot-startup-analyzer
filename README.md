<p align="center">
    <a href="https://alexey-lapin.github.io/spring-boot-startup-analyzer/">
        <img src="public/logo.svg" width="200" alt="Spring Boot Startup Analyzer Logo">
    </a>
</p>
<h3 align="center">spring-boot-startup-analyzer</h3>

<p align="center">
    <a href="https://github.com/alexey-lapin/spring-boot-startup-analyzer/releases"><img src="https://img.shields.io/github/v/release/alexey-lapin/spring-boot-startup-analyzer?style=flat-square" alt="Release"></a>
    <a href="https://github.com/alexey-lapin/spring-boot-startup-analyzer/blob/master/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="License"></a>
    <a href="https://github.com/alexey-lapin/spring-boot-startup-analyzer/actions"><img src="https://img.shields.io/github/actions/workflow/status/alexey-lapin/spring-boot-startup-analyzer/main.yml?style=flat-square" alt="Build Status"></a>
</p>

Analyze Spring Boot Actuator `/actuator/startup` payloads directly in your browser. All data stays in your browser—no server uploads—while still offering rich visualizations and actionable insights.

➡️ **Try it now:** https://alexey-lapin.github.io/spring-boot-startup-analyzer/

## Features

- **Summary view** with total duration, hotspot phases, bean bottlenecks, and key insights at a glance.
- **Tree and table visualizations** for drilling into nested startup phases or scanning steps quickly.
- **Flexible data loading:** paste JSON, upload files, call a live actuator endpoint, or load the bundled sample.
- **Light and dark themes** with a modern, responsive interface.
- **Offline parsing** in the browser—no backend component or data collection.

## Quick Start

1. Open the [web app](https://alexey-lapin.github.io/spring-boot-startup-analyzer/).
2. Choose how to provide startup data:
    - **Endpoint:** fetch data directly from `/actuator/startup` (configure CORS if calling a remote server).
    - **File:** upload a saved JSON response.
    - **Paste:** paste JSON directly into the text editor.
    - **Sample:** click _Load Sample_ to explore instantly.
3. Switch between the Summary, Tree, and Table views to explore the trace.

> ℹ️ Need CORS for remote URLs? See the Usage tab inside the app for Spring configuration snippets.

## Local Development

```bash
npm ci
npm run dev           # dev server
npm run lint          # ESLint (lint:fix to fix)
npm run format:check  # Prettier (format to fix)
npm run test:unit     # Vitest
npm run build         # type-check + production build
npx playwright install chromium && npm run test:e2e  # browser tests
```

Prerequisites: Node 22.22.2+, 24.15.0+ or 26+, and npm.

## Docker Image

Images are published to GitHub Container Registry (GHCR):

```bash
docker run -d --name sbsa -p 8080:80 ghcr.io/alexey-lapin/spring-boot-startup-analyzer:latest
```

To run behind a reverse proxy with a custom base path (the proxy must strip the prefix before forwarding):

```bash
docker run -d --name sbsa -p 8080:80 \
  -e UI_PUBLIC_PATH=/spring-boot-startup-analyzer \
  ghcr.io/alexey-lapin/spring-boot-startup-analyzer:latest
```

The image serves `/` and `/usage/` (also `/usage`) as prerendered pages. Any other path returns
404; earlier images answered every path with the app.

To keep a public self-hosted copy out of search results, have the reverse proxy add
`X-Robots-Tag: noindex`. Use access control for internal deployments.

## For Maintainers

**Two builds**, both prerendered with vite-ssg: `/` and `/usage/` are complete HTML documents
that the app then hydrates. `node scripts/check-build.mjs docker|pages` verifies each output.
- `npm run build` (`dist/`) is what the Docker image serves. The image builds it with a placeholder
  base path that the entrypoint replaces with `UI_PUBLIC_PATH` at startup. It has no public-site
  metadata.
- `npm run build:pages` (`dist-pages/`, mode `pages`, `.env.pages`) is the GitHub Pages site. It
  adds what only the public site needs: canonical URLs, social card (`seo/og-image.png`, source
  `seo/og-image.html`), structured data, `sitemap.xml` and `llms.txt`.

**Deployment & Release:**
- Every push and pull request runs lint, format check, type-check, build, unit and browser tests.
- Tagged commits (`v*.*.*`) then deploy to GitHub Pages.
- Multi-arch Docker images are published to `ghcr.io/alexey-lapin/spring-boot-startup-analyzer`.
- Releases are created automatically with generated notes.
