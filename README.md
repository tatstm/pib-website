# Public Issues Board website

The website for Milton Academy's Public Issues Board (PIB): the Weekly Brief, events, posts, About and Get Involved.

**Demo:** https://tatstm.github.io/pib-website/ (preview build: shows `[SAMPLE]` drafts and is hidden from search engines)

It is a static [Astro](https://astro.build) site. Content is Markdown and YAML in this repo, edited through [Pages CMS](https://pagescms.org). There is no backend, no database and no client JavaScript.

## For board members

You do not need to touch code. Read [docs/EDITING.md](docs/EDITING.md).
Handing the site to next year's board? Read [docs/HANDOVER.md](docs/HANDOVER.md).

## For developers

```sh
npm install
npm run dev      # http://localhost:4321, drafts visible
npm run build    # production build in dist/, drafts excluded
npm run check    # type check
```

| Where | What |
| --- | --- |
| `src/content/brief/YYYY-MM-DD.md` | One Weekly Brief per week |
| `src/content/events/`, `posts/`, `board/` | Events, posts, board members |
| `src/data/site.yaml` | Site settings (email, Instagram, form links) |
| `src/content.config.ts` | The rules every entry must pass (Zod schemas) |
| `src/styles/tokens.css` | Colours, type scale, spacing |
| `src/components/`, `src/pages/` | The 13 components and the pages built from them |
| `.pages.yml` | CMS forms |
| `.github/workflows/deploy.yml` | Build on push, plus a daily rebuild at 05:00 ET |

**How it stays correct on its own**

- A missing source link, missing alt text or over-long headline fails the build with a readable message, and the previous version stays live.
- Entries with `draft: true` show in `npm run dev` and never in production.
- Events move from "Upcoming" to "Past" the day after they happen, because the site rebuilds every morning.
- Blocks with nothing to show (no upcoming events, no posts) hide themselves.
- Settings left as `TODO` in `site.yaml` hide their links and print a build warning.

**Environment variables** (set by the deploy workflow)

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | The site's origin, e.g. `https://pib.example.org` |
| `BASE_PATH` | Sub-path when not served from the domain root (the GitHub Pages demo uses `/pib-website`) |
| `PIB_SHOW_DRAFTS` | `true` shows drafts in a production build and adds `noindex`. Demo only. |

Event times are written as Milton wall-clock time with no offset (`2026-10-29T19:30`) and are always shown as written.
