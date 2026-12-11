export const SITE_URL = 'https://jasatoppay.com';

/** Head tags for a public page. Pass the page's own path so search engines index it under its own address. */
export function pageMetadata(title: string, description: string, path?: string) {
  const full = `${title} — Done Cogel`;
  return {
    meta: [
      { title: full },
      { name: 'description', content: description },
      { property: 'og:title', content: full },
      { property: 'og:description', content: description },
      { property: 'og:type', content: 'website' },
      ...(path ? [{ property: 'og:url', content: `${SITE_URL}${path}` }] : []),
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: path ? [{ rel: 'canonical', href: `${SITE_URL}${path}` }] : [],
  };
}
