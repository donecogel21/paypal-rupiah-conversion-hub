import content from '@/data/source-content.json';
import extra from '@/data/topup-articles.json';

export type Article = { slug: string; title: string; description: string; topic: string; body: string; section: 'blog' | 'panduan' };

// Topic labels for the imported blog articles, matched to them by position.
const BLOG_TOPICS = [
  'Keamanan Akun', 'Cara Top Up', 'Jenis Pembayaran', 'Sengketa', 'Verifikasi', 'Dana Tertahan', 'Rate Top Up',
  'Keamanan Akun', 'Panduan Dasar', 'Jenis Akun', 'Keamanan Akun', 'Cara Top Up', 'Profil Akun', 'Penjual Digital',
  'Pengembalian Dana', 'Tips', 'Keamanan Akun', 'Reputasi Akun', 'Jenis Akun', 'Penggunaan Saldo',
];

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const firstSentence = (text: string) => {
  const plain = text.replace(/\*+/g, '').replace(/\s+/g, ' ').trim();
  return plain.length > 155 ? `${plain.slice(0, 152).trimEnd()}…` : plain;
};

export const articles: Article[] = [
  ...extra.map((a) => ({ ...a, section: 'blog' as const })),
  ...content.blogsData.map((a, i) => ({
    slug: slugify(a.t), title: a.t, description: a.d, topic: BLOG_TOPICS[i] ?? 'PayPal', body: a.full, section: 'blog' as const,
  })),
  ...content.education.map((a) => ({
    slug: slugify(a.t), title: a.t, description: firstSentence(a.full), topic: 'Panduan Lengkap', body: a.full, section: 'panduan' as const,
  })),
];

export const blogArticles = articles.filter((a) => a.section === 'blog');
export const guideArticles = articles.filter((a) => a.section === 'panduan');
export const findArticle = (slug: string) => articles.find((a) => a.slug === slug);

export function relatedArticles(article: Article, count = 3) {
  const sameTopic = articles.filter((a) => a.slug !== article.slug && a.topic === article.topic);
  const others = articles.filter((a) => a.slug !== article.slug && a.topic !== article.topic);
  return [...sameTopic, ...others].slice(0, count);
}

export const readingMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 200));

export type ArticleSection = { id: string; title: string; heading: boolean; paragraphs: string[] };

/** Splits an article body into sections for the table of contents. "## " lines start a section;
 *  bodies without them get one section per paragraph, titled by its opening words. */
export function articleSections(body: string): ArticleSection[] {
  const blocks = body.split(/\n\n+/).map((b) => b.trim()).filter(Boolean);
  const sections: ArticleSection[] = [];
  if (blocks.some((b) => b.startsWith('## '))) {
    for (const b of blocks) {
      const last = sections[sections.length - 1];
      if (b.startsWith('## ')) { const title = b.slice(3).trim(); sections.push({ id: `bagian-${sections.length + 1}`, title, heading: true, paragraphs: [] }); }
      else if (last) last.paragraphs.push(b);
      else sections.push({ id: 'pengantar', title: 'Pengantar', heading: false, paragraphs: [b] });
    }
    return sections;
  }
  return blocks.map((b, i) => {
    const sentence = b.split(/(?<=[.!?])\s/)[0] ?? b;
    const title = sentence.length > 70 ? `${sentence.slice(0, 67).trimEnd()}…` : sentence;
    return { id: `bagian-${i + 1}`, title, heading: false, paragraphs: [b] };
  });
}
