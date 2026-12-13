export const SITE_URL = 'https://paypal-rupiah-conversion-hub.lovable.app';

/** The only pages search engines may index (owner wants 10). Every other page gets noindex. */
export const INDEXED_PAGES = ['/', '/convert', '/jasa-bayar', '/lacak', '/ulasan', '/blog', '/panduan', '/faq', '/tentang', '/lokasi'] as const;
const INDEX = { name: 'robots', content: 'index, follow, max-image-preview:large' };
const NOINDEX = { name: 'robots', content: 'noindex, follow' };

/** Head tags for a public page. Pass the page's own path so search engines index it under its own address. */
export function pageMetadata(title: string, description: string, path?: string) {
  const full = `${title} — DC CONVERT`;
  return {
    meta: [
      { title: full },
      { name: 'description', content: description },
      { property: 'og:title', content: full },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      ...(path ? [{ property: 'og:url', content: `${SITE_URL}${path}` }] : []),
      { name: 'twitter:card', content: 'summary_large_image' },
      ...(path ? [(INDEXED_PAGES as readonly string[]).includes(path) ? INDEX : NOINDEX] : []),
    ],
    links: path ? [{ rel: 'canonical', href: `${SITE_URL}${path}` }] : [],
  };
}
