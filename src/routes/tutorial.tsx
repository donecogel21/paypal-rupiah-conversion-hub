import { createFileRoute } from '@tanstack/react-router';
import { ContentPage } from '@/components/content-page';
import { pageMetadata } from '@/lib/metadata';
import content from '@/data/source-content.json';
import { ServiceTutorials } from '@/components/service-tutorials';
export const Route = createFileRoute('/tutorial')({
  head: () => pageMetadata('Tutorial Top Up, Convert PayPal & Jasa Bayar', 'Panduan langkah demi langkah untuk top up saldo PayPal, convert ke Rupiah, dan jasa bayar belanja luar negeri.', '/tutorial'),
  component: Page,
});
function Page() {
  return <><ServiceTutorials /><ContentPage title="Panduan tambahan top up PayPal" description="Pelajari cara memeriksa email, mengirim bukti pembayaran, dan melacak saldo masuk." eyebrow="PANDUAN TAMBAHAN" items={content.tutorials} /></>;
}
