# CLAUDE.md — Coding4Conservation Website

This site shares the same base Jekyll structure as the [Brook Lab website](https://github.com/brooklabteam/www). Refer to that repository's [CLAUDE.md](https://github.com/brooklabteam/www/blob/main/CLAUDE.md) for guidance on local development, repository structure, adding content, and deployment — everything there applies here as well.

## Site-Specific Notes

- **Site URL:** `https://coding4conservation.org`
- **Top-level pages:** `index.md`, `mentors.md`, `preparation.md`, `students.md`, `syllabus.md`
- Nav links are hardcoded in `_includes/header.html`.

### Cloudflare Worker (migration in progress)

The site is moving from Cloudflare Pages to a Cloudflare Worker with static assets (see `brooklabteam/www-infra` `TODO.md`, "Next big project"; ekipafanihy is already done). Until cutover, **Pages still serves production** and `functions/pio/[[path]].js` stays.

- `wrangler.jsonc`: Worker `www-coding4conservation`, serves `_site`, runs `src/worker.js` first only for `/pio/*`, and enables `workers.dev` preview URLs. The production domain is deliberately not declared yet.
- `src/worker.js`: the Plausible proxy (same behavior as the Pages Function); `ANALYTICS_HOSTS` is the one per-site line. Canonical copy: `www-infra/shared/src/worker.js`.
- `package.json` exists only for `wrangler`; `.node-version` pins Node for the Workers build. Jekyll still builds the site (`bundle exec jekyll build`).

