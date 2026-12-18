import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Every rule in the design brief is enforced here, so a bad entry fails the
 * build with a readable message and the previous version of the site stays live.
 */

const source = z.object({
  label: z.string().min(1, 'Each source needs a label, e.g. "AP News".'),
  url: z.url('Each source needs a full link starting with https://'),
});

/** The CMS stores a reference as a file path; keep only the slug. */
const slugRef = z
  .string()
  .transform((v) => v.split('/').pop()!.replace(/\.(md|ya?ml)$/, ''));

/**
 * Event times are New York wall-clock times, written without an offset
 * (2026-10-29T19:30). They are kept as text and interpreted in src/lib/dates.ts.
 */
const wallTime = z
  .union([z.string(), z.date()])
  .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 16) : v.trim().replace(' ', 'T').slice(0, 16)))
  .refine((v) => /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(v), 'Use a date and time like 2026-10-29T19:30');

export const BRIEF_CATEGORIES = ['US', 'World', 'Massachusetts', 'Milton', 'Economy', 'Science & Tech'] as const;
export const POST_TYPES = ['explainer', 'recap', 'interview', 'announcement'] as const;
export const EVENT_SERIES = ['straus-dessert', 'tables', 'discussion', 'debate', 'other'] as const;
export const BOARD_ROLES = ['Co-Head', 'Board Member', 'Faculty Adviser'] as const;

const brief = defineCollection({
  loader: glob({ base: './src/content/brief', pattern: '*.md' }),
  schema: ({ image }) =>
    z.object({
      date: z.coerce.date(),
      items: z
        .array(
          z.object({
            headline: z.string().min(1).max(90, 'Headlines are 90 characters at most.'),
            summary: z.string().min(1).max(400, 'Summaries are 400 characters at most (1 to 3 sentences).'),
            category: z.enum(BRIEF_CATEGORIES).optional(),
            sources: z.array(source).min(1, 'Every brief item needs at least one source link.'),
          }),
        )
        .min(3, 'A brief needs at least 3 items.')
        .max(8, 'A brief has at most 8 items.'),
      meme: z
        .object({
          image: image(),
          alt: z.string().min(1, 'The meme needs alt text describing the image.'),
          credit: z.string().optional(),
        })
        .optional(),
      draft: z.boolean().default(false),
    }),
});

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '*.md' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1).max(90, 'Titles are 90 characters at most.'),
        date: z.coerce.date(),
        type: z.enum(POST_TYPES),
        summary: z.string().min(1).max(200, 'Summaries are 200 characters at most.'),
        authors: z.array(z.string().min(1)).min(1, 'A post needs at least one author.'),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        /** Who took the cover photo. Shown under it. */
        coverCredit: z.string().optional(),
        event: slugRef.optional(),
        sources: z.array(source).optional(),
        draft: z.boolean().default(false),
      })
      .refine((p) => !p.cover || !!p.coverAlt, { path: ['coverAlt'], message: 'Add alt text (coverAlt) describing the cover image.' })
      .refine((p) => p.type !== 'recap' || !!p.event, { path: ['event'], message: 'A recap must select the event it recaps.' })
      .refine((p) => p.type !== 'explainer' || (p.sources?.length ?? 0) > 0, { path: ['sources'], message: 'An explainer needs at least one source link.' }),
});

const events = defineCollection({
  loader: glob({ base: './src/content/events', pattern: '*.md' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        series: z.enum(EVENT_SERIES),
        start: wallTime,
        end: wallTime.optional(),
        timeNote: z.string().optional(),
        location: z.string().min(1, 'An event needs a location.'),
        speakers: z
          .array(z.object({ name: z.string().min(1), role: z.string().min(1), bio: z.string().optional(), link: z.url().optional() }))
          .optional(),
        partners: z.array(z.string()).optional(),
        poster: image().optional(),
        posterAlt: z.string().optional(),
        summary: z.string().min(1).max(200, 'Summaries are 200 characters at most.'),
        draft: z.boolean().default(false),
      })
      .refine((e) => !e.poster || !!e.posterAlt, { path: ['posterAlt'], message: 'Add alt text (posterAlt) describing the poster.' }),
});

const board = defineCollection({
  loader: glob({ base: './src/content/board', pattern: '*.{yaml,yml}' }),
  schema: ({ image }) =>
    z
      .object({
        name: z.string().min(1),
        role: z.enum(BOARD_ROLES),
        classYear: z.number().int().optional(),
        focus: z.string().max(80, 'The focus line is 80 characters at most.').optional(),
        /** Shown on the About page. Only for people who are happy to be contacted there. */
        email: z.email('Use a full email address.').optional(),
        photo: image().optional(),
        photoAlt: z.string().optional(),
        order: z.number(),
        active: z.boolean().default(true),
        draft: z.boolean().default(false),
      })
      .refine((b) => !b.photo || !!b.photoAlt, { path: ['photoAlt'], message: 'Add alt text (photoAlt) describing the photo.' }),
});

/**
 * The news quiz. One file per quiz. "answer" counts from 1: answer 2 means the second option.
 */
const quizzes = defineCollection({
  loader: glob({ base: './src/content/quizzes', pattern: '*.{yaml,yml}' }),
  schema: z.object({
    title: z.string().min(1),
    date: z.coerce.date(),
    intro: z.string().max(240, 'The intro is 240 characters at most.').optional(),
    /** Where the answers come from: a link readers can follow after the quiz. */
    readMore: z.object({ label: z.string().min(1), url: z.string().min(1) }).optional(),
    questions: z
      .array(
        z
          .object({
            question: z.string().min(1),
            options: z.array(z.string().min(1)).min(2, 'A question needs at least two options.').max(4, 'A question has four options at most.'),
            answer: z.number().int().min(1, 'The answer counts from 1: 1 is the first option.'),
            explanation: z.string().min(1, 'Say why the answer is right, in a sentence or two.'),
          })
          .refine((q) => q.answer <= q.options.length, { path: ['answer'], message: 'The answer number is larger than the number of options.' }),
      )
      .min(3, 'A quiz needs at least 3 questions.')
      .max(12, 'A quiz has 12 questions at most.'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { brief, posts, events, board, quizzes };
