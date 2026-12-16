import content from '@/data/source-content.json';
import extra from '@/data/topup-articles.json';
import titles from '@/data/article-titles.json';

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

// Public titles live in article-titles.json, keyed by the stable slug, so renaming an article never changes its address.
const TITLES: Record<string, string> = titles;

const sourceArticles: Article[] = [
  ...extra.map((a) => ({ ...a, section: 'blog' as const })),
  ...content.blogsData.map((a, i) => ({
    slug: slugify(a.t), title: a.t, description: a.d, topic: BLOG_TOPICS[i] ?? 'PayPal', body: a.full, section: 'blog' as const,
  })),
  ...content.education.map((a) => ({
    slug: slugify(a.t), title: a.t, description: firstSentence(a.full), topic: 'Panduan Lengkap', body: a.full, section: 'panduan' as const,
  })),
];

export const articles: Article[] = sourceArticles.map((a) => ({ ...a, title: TITLES[a.slug] ?? a.title }));

export const blogArticles = articles.filter((a) => a.section === 'blog');
export const guideArticles = articles.filter((a) => a.section === 'panduan');
export const findArticle = (slug: string) => articles.find((a) => a.slug === slug);

export function relatedArticles(article: Article, count = 3) {
  const sameTopic = articles.filter((a) => a.slug !== article.slug && a.topic === article.topic);
  const others = articles.filter((a) => a.slug !== article.slug && a.topic !== article.topic);
  return [...sameTopic, ...others].slice(0, count);
}

export const readingMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 200));
