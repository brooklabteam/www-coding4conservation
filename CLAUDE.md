# CLAUDE.md — Coding4Conservation Website

## Overview

This is the [Coding4Conservation](https://coding4conservation.org) website: an [Astro](https://astro.build) static site deployed as a Cloudflare Worker (static assets). It shares its base structure with the [Brook Lab website](https://brooklab.org) ([brooklabteam/www](https://github.com/brooklabteam/www)).

**Not Jekyll any more (since 2026-12-12).** It was ported to Astro after [brooklabteam/www-ekipafanihy](https://github.com/brooklabteam/www-ekipafanihy), the pilot; see `brooklabteam/www-infra` `topics/ssg-migration.md`. All four Brook Lab sites are on Astro now; the [brooklabteam/www CLAUDE.md](https://github.com/brooklabteam/www/blob/main/CLAUDE.md) is the fullest guide to the shared conventions (news posts are www-only).

## Local Development

```bash
npm install        # first time or after package.json changes
npm run dev        # Astro dev server at http://localhost:4321
npm run build      # build to _site (what Cloudflare deploys)
node scripts/check-links.mjs   # internal link check on _site (CI runs it)
```

Node is pinned in `.node-version`.

## Structure

- `src/pages/*.md`: the pages. The file name is the URL (`mentors.md` is `/mentors`). Front matter: `layout: ../layouts/Page.astro` (or `Home.astro`) and `title`. The site is plain Markdown with inline HTML, as before.
- `src/layouts/` (`Base`, `Home`, `Page`) and `src/components/` (`Head`, `Header`, `Footer`): the page chrome. The navigation links are hardcoded in `Header.astro`; the active link is chosen from the page title.
- `src/pages/404.astro`, `sitemap.xml.ts`, `robots.txt.ts`: the 404 page and the generated files, at the same URLs as before. The sitemap lists the pages plus every `.html` and `.pdf` under `public/`.
- `src/site.mjs`: site title, description and URL.
- `src/integrations/outbound-ref.mjs`: adds `?ref=coding4conservation.org` to links to other sites in built pages (not to files in `public/`).
- `public/`: copied as is. `public/assets/` is the images, lectures, tutorials and `style.css`; `public/_redirects` is the redirect list; `public/.assetsignore` keeps R workspace files (`.RData`, `.Rhistory`) out of the deploy.
- `originals/`: the unmodified mentor and student photos. These are **not** published (they used to live in `_originals` folders, which Jekyll skipped).
- `astro.config.mjs`: `outDir: "_site"` and `build.format: "file"`, so `mentors.html` is served at `/mentors`, with no trailing slash, and `wrangler.jsonc` stays the same.

**Markdown note:** a blank line ends an HTML block in Astro's Markdown parser (kramdown, which Jekyll used, kept the block open until the matching closing tag). Don't indent HTML after a blank line, or it renders as a code block.

## Site-Specific Notes

- **Site URL:** `https://coding4conservation.org`. Update `astro.config.mjs` and `src/site.mjs` together if it changes (and `ANALYTICS_HOSTS` in `src/worker.js`).
- **Top-level pages:** `index.md`, `mentors.md`, `preparation.md`, `students.md`, `syllabus.md`.
- **Rendered tutorials:** `public/assets/tutorials/` holds R Markdown output and downloads. The link check skips everything under `assets/`.

### Cloudflare Worker

The site runs as the Cloudflare Worker `www-coding4conservation` (moved from Cloudflare Pages in December 2026). Workers Builds builds `main` with `npm run build` (set in the dashboard) and runs `npx wrangler deploy`. Preview builds for other branches and PRs have their own build command in the same Builds settings, so set `npm run build` there too. Hosting and DNS details live in `brooklabteam/www-infra`.

- `wrangler.jsonc`: serves `_site`, runs `src/worker.js` first only for `/pio/*`, and enables `workers.dev` preview URLs. The production domain is a Custom Domain set in the dashboard, not here.
- `src/worker.js`: the Plausible proxy. `ANALYTICS_HOSTS` is the one per-site line; canonical copy is `www-infra/shared/src/worker.js`. Only `coding4conservation.org` forwards to Plausible; previews and `workers.dev` get an inert response.
- `package.json` has Astro and `wrangler`; `.node-version` pins Node. CI runs `npm run build`, the link check, `npm audit --audit-level=high` and `wrangler deploy --dry-run`.
- `_redirects` rules need an explicit status code (e.g. `301`): Cloudflare defaults to 302 when none is written. CI enforces this.
- `scripts/access_guard.py` and `.github/workflows/guard.yml`: a daily guard that checks, with no credentials, that `coding4conservation.org` answers 200 on `/` and 404 on unknown paths, and that the Worker's `www-coding4conservation.carabrook.workers.dev` URL sends you to the Cloudflare Access login, refuses you, or doesn't exist. Every `workers.dev` address is meant to be behind Access (`www-infra` `decisions.md`, 2026-12-13); Preview URLs aren't checked. A red run means the site may be offline or the side door open: check Access in the Cloudflare dashboard first. It only alerts; it changes nothing. Canonical copy is in `www-infra/shared/`; only the two `SITE_` lines in the script differ per site.
