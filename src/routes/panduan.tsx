import { createFileRoute } from '@tanstack/react-router';
import { ArticleList } from '@/components/content-page';
import { pageMetadata } from '@/lib/metadata';
import { guideArticles } from '@/lib/articles';

const TITLE = 'Panduan Top Up Saldo PayPal';
const DESCRIPTION = 'Panduan lengkap top up saldo PayPal di Indonesia: cara kerja, rate, metode pembayaran, dan keamanan transaksi.';

export const Route = createFileRoute('/panduan')({
  head: () => pageMetadata(TITLE, DESCRIPTION, '/panduan'),
  component: () => <ArticleList title={TITLE} description={DESCRIPTION} eyebrow="PUSAT BANTUAN" articles={guideArticles} />,
});
