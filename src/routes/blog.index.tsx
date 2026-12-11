import { createFileRoute } from '@tanstack/react-router';
import { ArticleList } from '@/components/content-page';
import { pageMetadata } from '@/lib/metadata';
import { blogArticles } from '@/lib/articles';

const TITLE = 'Blog Top Up & Edukasi PayPal';
const DESCRIPTION = 'Artikel seputar top up saldo PayPal, rate, metode pembayaran, dan keamanan akun PayPal.';

export const Route = createFileRoute('/blog/')({
  head: () => pageMetadata(TITLE, DESCRIPTION, '/blog'),
  component: () => <ArticleList title={TITLE} description={DESCRIPTION} eyebrow="BLOG EDUKASI" articles={blogArticles} />,
});
