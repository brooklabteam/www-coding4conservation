# CLAUDE.md — Coding4Conservation Website

This site shares the same base Jekyll structure as the [Brook Lab website](https://github.com/brooklabteam/www). Refer to that repository's [CLAUDE.md](https://github.com/brooklabteam/www/blob/main/CLAUDE.md) for guidance on local development, repository structure, adding content, and deployment — everything there applies here as well.

## Site-Specific Notes

- **Site URL:** `https://coding4conservation.org`
- **Top-level pages:** `index.md`, `mentors.md`, `preparation.md`, `students.md`, `syllabus.md`
- Nav links are hardcoded in `_includes/header.html`.

### Cloudflare Worker

The site runs as the Cloudflare Worker `www-coding4conservation` (moved from Cloudflare Pages in December 2026). Workers Builds builds `main` with `bundle install && bundle exec jekyll build` and runs `npx wrangler deploy`. Hosting and DNS details live in `brooklabteam/www-infra`.

- `wrangler.jsonc`: serves `_site`, runs `src/worker.js` first only for `/pio/*`, and enables `workers.dev` preview URLs. The production domain is a Custom Domain set in the dashboard, not here.
- `src/worker.js`: the Plausible proxy. `ANALYTICS_HOSTS` is the one per-site line; canonical copy is `www-infra/shared/src/worker.js`. Only `coding4conservation.org` forwards to Plausible; previews and `workers.dev` get an inert response.
- `package.json` exists only for `wrangler`; `.node-version` pins Node. CI runs `wrangler deploy --dry-run` to validate the config.
- `_redirects` rules need an explicit status code (e.g. `301`): Cloudflare defaults to 302 when none is written. CI enforces this.
