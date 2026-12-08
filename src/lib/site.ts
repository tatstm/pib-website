import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'astro/zod';

const schema = z.object({
  name: z.string(),
  school: z.string(),
  mission: z.string(),
  description: z.string(),
  email: z.string(),
  instagramUrl: z.string(),
  formUrl: z.string(),
  formEmbedUrl: z.string(),
  // Address of the quiz stats service (workers/quiz-stats). TODO or missing: the quiz shows no percentages.
  quizStatsUrl: z.string().default('TODO'),
  footerLine: z.string(),
  // Optional photos (home hero and About). Empty by default: nothing renders until one is added.
  photos: z
    .array(
      z.object({
        image: z.string().min(1, 'Each photo needs an image file from src/assets/photos.'),
        alt: z.string().min(1, 'Each photo needs alt text describing it.'),
        caption: z.string().optional(),
      }),
    )
    .nullish(),
});

const raw = schema.parse(parse(readFileSync('src/data/site.yaml', 'utf8')));

const isTodo = (v: string) => !v.trim() || v.trim().toUpperCase().startsWith('TODO');
const todo = Object.entries(raw).filter(([, v]) => typeof v === 'string' && isTodo(v)).map(([k]) => k);
if (todo.length) {
  // Warn, never fail: the site hides whatever is not filled in yet.
  console.warn(`\n[pib] src/data/site.yaml still has TODO values: ${todo.join(', ')}. Those links are hidden until they are filled in.\n`);
}

const opt = (v: string) => (isTodo(v) ? undefined : v.trim());

export const site = {
  name: raw.name,
  school: raw.school,
  mission: raw.mission,
  description: raw.description,
  footerLine: raw.footerLine,
  email: opt(raw.email),
  instagramUrl: opt(raw.instagramUrl),
  formUrl: opt(raw.formUrl),
  formEmbedUrl: opt(raw.formEmbedUrl),
  quizStatsUrl: opt(raw.quizStatsUrl)?.replace(/\/$/, ''),
  /** Raw photo entries; src/lib/photos.ts turns them into optimised images. */
  photos: raw.photos ?? [],
};

/** Drafts show in dev, and in preview builds that set PIB_SHOW_DRAFTS=true. Never on the real site. */
export const showDrafts = import.meta.env.DEV || process.env.PIB_SHOW_DRAFTS === 'true';
export const isPreviewBuild = !import.meta.env.DEV && process.env.PIB_SHOW_DRAFTS === 'true';

/** Internal link that respects the base path (needed while the demo lives under /pib-website/). */
export function href(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}
