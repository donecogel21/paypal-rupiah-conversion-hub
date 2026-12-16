import { createFileRoute } from '@tanstack/react-router';
import { INDEXED_PAGES, SITE_URL } from '@/lib/metadata';
import { articles } from '@/lib/articles';

// Lists the main pages and every article; all other pages stay out of search results.
export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const paths = [...INDEXED_PAGES, ...articles.map((a) => `/blog/${a.slug}`)];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}
</urlset>`;
        return new Response(xml, { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } });
      },
    },
  },
});
