import { getCollection, type CollectionEntry } from 'astro:content';
import { showDrafts } from './site';
import { eventDay, todayNY } from './dates';

const visible = (e: { data: { draft: boolean } }) => showDrafts || !e.data.draft;

export type Brief = CollectionEntry<'brief'>;
export type Post = CollectionEntry<'posts'>;
export type Event = CollectionEntry<'events'>;
export type Member = CollectionEntry<'board'>;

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

export async function getBoard(): Promise<Member[]> {
  return (await getCollection('board', (m) => visible(m) && m.data.active)).sort((a, b) => a.data.order - b.data.order);
}

export const POST_TYPE_LABEL = { explainer: 'Explainer', recap: 'Straus Recap', interview: 'Interview', announcement: 'Announcement' } as const;
export const POST_TYPE_PLURAL = { explainer: 'Explainers', recap: 'Straus Recaps', interview: 'Interviews', announcement: 'Announcements' } as const;
export const SERIES_LABEL = { 'straus-dessert': 'Straus Dessert', tables: 'Tables in the Stu', discussion: 'Discussion', debate: 'Debate', other: 'Event' } as const;
