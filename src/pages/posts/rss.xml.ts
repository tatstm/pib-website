import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../../lib/content';
import { href } from '../../lib/site';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: 'PIB Posts',
    description: 'Explainers, Straus Dessert recaps, interviews and announcements from the Public Issues Board.',
    site: new URL(href('/'), context.site),
    items: posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.date,
      description: p.data.summary,
      link: href(`/posts/${p.id}/`),
    })),
  });
}
