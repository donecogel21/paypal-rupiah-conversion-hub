import { createFileRoute } from '@tanstack/react-router';
import { articles } from '@/lib/articles';
import { SITE_URL } from '@/lib/metadata';

const PAGES = ['/', '/convert', '/jasa-bayar', '/blog', '/panduan', '/tutorial', '/faq', '/berita', '/ulasan', '/lacak', '/tentang', '/lokasi', '/lapor'];

// Lists every public page and article so search engines can find them all.
export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const paths = [...PAGES, ...articles.map((a) => `/blog/${a.slug}`)];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}
</urlset>`;
        return new Response(xml, { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=3600' } });
      },
    },
  },
});
