import { getCollection, type CollectionEntry } from 'astro:content';
import { showDrafts } from './site';
import { eventDay, todayNY } from './dates';

const visible = (e: { data: { draft: boolean } }) => showDrafts || !e.data.draft;

export type Brief = CollectionEntry<'brief'>;
export type Post = CollectionEntry<'posts'>;
export type Event = CollectionEntry<'events'>;
export type Member = CollectionEntry<'board'>;
export type Quiz = CollectionEntry<'quizzes'>;

export async function getBriefs(): Promise<Brief[]> {
  return (await getCollection('brief', visible)).sort((a, b) => +b.data.date - +a.data.date);
}

export async function getEvents(): Promise<{ all: Event[]; upcoming: Event[]; past: Event[] }> {
  const all = await getCollection('events', visible);
  const today = todayNY();
  // An event stays "upcoming" through its own day and moves to "past" the day after (daily rebuild).
  const lastDay = (e: Event) => eventDay(e.data.end ?? e.data.start);
  const upcoming = all.filter((e) => lastDay(e) >= today).sort((a, b) => a.data.start.localeCompare(b.data.start));
  const past = all.filter((e) => lastDay(e) < today).sort((a, b) => b.data.start.localeCompare(a.data.start));
  return { all, upcoming, past };
}

export async function getPosts(): Promise<Post[]> {
  const posts = (await getCollection('posts', visible)).sort((a, b) => +b.data.date - +a.data.date);
  const eventIds = new Set((await getCollection('events')).map((e) => e.id));
  for (const p of posts) {
    if (p.data.event && !eventIds.has(p.data.event)) {
      throw new Error(`Post "${p.id}" points to an event that does not exist: "${p.data.event}". Pick an event from src/content/events/.`);
    }
  }
  return posts;
}

export async function getQuizzes(): Promise<Quiz[]> {
  return (await getCollection('quizzes', visible)).sort((a, b) => +b.data.date - +a.data.date);
}

export async function getBoard(): Promise<Member[]> {
  return (await getCollection('board', (m) => visible(m) && m.data.active)).sort((a, b) => a.data.order - b.data.order);
}

export const POST_TYPE_LABEL = { explainer: 'Explainer', recap: 'Straus Recap', interview: 'Interview', announcement: 'Announcement' } as const;
export const POST_TYPE_PLURAL = { explainer: 'Explainers', recap: 'Straus Recaps', interview: 'Interviews', announcement: 'Announcements' } as const;
export const SERIES_LABEL = { 'straus-dessert': 'Straus Dessert', tables: 'Tables in the Stu', discussion: 'Discussion', debate: 'Debate', other: 'Event' } as const;

/** "Straus Dessert: A conversation…" under a Straus Dessert tag reads "A conversation…": the tag already names the series. */
export function eventShortTitle(e: { title: string; series: keyof typeof SERIES_LABEL }): string {
  const prefix = `${SERIES_LABEL[e.series]}:`;
  if (!e.title.toLowerCase().startsWith(prefix.toLowerCase())) return e.title;
  const rest = e.title.slice(prefix.length).trim();
  return rest ? rest[0].toUpperCase() + rest.slice(1) : e.title;
}

/** A place that was never confirmed is only worth showing while the event is still ahead. */
export function eventPlace(location: string, upcoming: boolean): string | undefined {
  return !upcoming && /to be (confirmed|announced|decided)|\bTB[CAD]\b/i.test(location) ? undefined : location;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
