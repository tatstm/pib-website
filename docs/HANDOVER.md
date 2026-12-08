# Handover

Everything next year's board needs to keep the site running. Update this file whenever an account, owner or renewal date changes.

## Accounts

| What | Where | Owner | Notes |
| --- | --- | --- | --- |
| Code and content | GitHub repo `tatstm/pib-website` | TODO: move to a shared PIB GitHub organisation | Co-heads and the faculty adviser hold admin. |
| Hosting (demo) | GitHub Pages, from this repo | Same as the repo | Free. Deploys on every push to `main` and every morning. |
| Hosting (final) | TODO: same host as prismyouthjournal.com, or Cloudflare Pages | TODO | See "Going live" below. |
| Domain | TODO | TODO | Renewal date: TODO |
| CMS | https://app.pagescms.org | No separate account: editors sign in with GitHub | Access follows repo access. |
| Google Form | TODO link | TODO: shared PIB Google account | Links live in Site settings. |
| Instagram | https://www.instagram.com/miltonacadpublicissuesboard/ | TODO | |
| Contact email | TODO | TODO | |

## Each September

1. Add new editors' GitHub accounts to the repo (Settings, Collaborators) with **Write** access. Remove leavers.
2. Give the new co-heads **Admin**. The faculty adviser keeps admin.
3. Update the Board section in the CMS. Switch leavers off instead of deleting them.
4. Check the domain renewal date above.
5. Update this file.

## Going live (from demo to the real site)

1. Get adviser sign-off on a public site, the use of Milton's name, student names and photos, and the meme slot.
2. Move the repo to the shared PIB GitHub organisation (Settings, Transfer ownership).
3. In the repo's Settings, Secrets and variables, Actions, Variables: delete `PIB_SHOW_DRAFTS` or set it to `false`. Samples disappear and search engines may index the site.
4. Fill in every `TODO` in Site settings.
5. Custom domain on GitHub Pages: Settings, Pages, Custom domain. The site then builds for the domain root automatically. For another host, set the build command to `npm run build`, the output folder to `dist`, the `SITE_URL` variable to the domain, and call that host's deploy hook from the daily workflow.
6. Delete the `[SAMPLE]` entries once real content exists.

## Safety net

- `main` is protected only by the build. There is no review step, so posting stays quick.
- A bad entry fails the build and the last good version stays live.
- Every change is a commit, so anything can be undone from the repo's history.

## Open items

- [ ] Choose and buy the domain.
- [ ] Create the Google Form (first question branches to event feedback, speaker suggestion or topic suggestion) and add both links.
- [ ] Add the contact email.
- [ ] Set up the shared PIB GitHub and hosting accounts and list the CMS editors.
- [ ] Adviser sign-off (see "Going live").
- [ ] Collect board names, roles and class years, with consent.
- [ ] Add photos from Instagram under Site settings > Photos (see EDITING.md), with consent.
- [ ] Confirm the Straus Dessert location, the About copy and the neutrality statement.
- [ ] Edit the midterms explainer for neutrality and sourcing before it is published.

## Quiz percentages (optional)

After a reader answers a quiz question, the site can show what share of answers so far were right. This needs a small counting service, because the site itself is static. The code is in `workers/quiz-stats/` and runs on Cloudflare's free plan. It stores one row of counts per question and nothing about who answered.

One-time setup, from `workers/quiz-stats/`:

1. `npx wrangler login`
2. `npx wrangler d1 create pib-quiz-stats`, then paste the printed `database_id` into `wrangler.jsonc`.
3. `npx wrangler d1 execute pib-quiz-stats --remote --file schema.sql`
4. `npx wrangler deploy`. It prints the service address (ending in `workers.dev`).
5. Put that address in **Site settings > Quiz stats service address** (`quizStatsUrl` in `src/data/site.yaml`).

When the site moves to its own domain, add the new address to `ALLOWED_ORIGINS` in `wrangler.jsonc` and deploy again. While `quizStatsUrl` is `TODO` the quiz works as before, with no percentages and no script on the page.
