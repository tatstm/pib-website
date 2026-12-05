import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';

// SITE_URL and BASE_PATH are set by the deploy workflow. On a custom domain,
// set SITE_URL to it and leave BASE_PATH unset.
const site = process.env.SITE_URL ?? 'https://example.org';
const base = process.env.BASE_PATH ?? '/';

// Article tables restack on phones (display: block/grid in global.css), and Safari drops table
// semantics when display changes. Explicit roles keep rows and column headers for screen readers.
const TABLE_ROLES = { table: 'table', thead: 'rowgroup', tbody: 'rowgroup', tr: 'row', th: 'columnheader', td: 'cell' };
const tableRoles = {
  name: 'pib-table-roles',
  element: {
    filter: Object.keys(TABLE_ROLES),
    visit(node, ctx) {
      ctx.setProperty(node, 'role', TABLE_ROLES[node.tagName]);
      if (node.tagName === 'th') ctx.setProperty(node, 'scope', 'col');
    },
  },
};

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  markdown: { processor: satteri({ hastPlugins: [tableRoles] }) },
  integrations: [sitemap()],
});
