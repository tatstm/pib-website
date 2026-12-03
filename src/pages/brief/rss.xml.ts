import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getBriefs } from '../../lib/content';
import { longDate } from '../../lib/dates';
import { href } from '../../lib/site';

export async function GET(context: APIContext) {
  const briefs = await getBriefs();
  return rss({
    title: 'PIB Weekly Brief',
    description: "A short, sourced summary of the week's news from Milton's Public Issues Board.",
    site: new URL(href('/'), context.site),
    items: briefs.map((b) => ({
      title: `Weekly Brief: ${longDate(b.data.date)}`,
      pubDate: b.data.date,
      description: b.data.items.map((i) => i.headline).join(' · '),
      link: href(`/brief/${b.id}/`),
    })),
  });
}
