import { usePreferences } from '@/components/preferences';
import { createFileRoute } from '@tanstack/react-router';
import { PageHeading, ContactLink } from '@/components/site';
import { pageMetadata } from '@/lib/metadata';
import content from '@/data/source-content.json';

export const Route = createFileRoute('/faq')({
  head: () => ({
    ...pageMetadata(
      'FAQ Top Up, Convert & Jasa Bayar PayPal',
      'Jawaban pertanyaan seputar jasa top up saldo PayPal, convert PayPal ke Rupiah, jasa bayar belanja, rate, lama proses, dan ketentuan layanan JasaTopPay (Done Cogel).',
      '/faq',
    ),
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: content.faqItems.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }),
      },
    ],
  }),
  component: Page,
});

function Page() {
  const { tr } = usePreferences();
  return (
    <main className="site-width reading">
      <PageHeading
        eyebrow="PUSAT BANTUAN"
        title={tr('FAQ & Ketentuan Layanan')}
        description="Informasi yang perlu Anda ketahui sebelum menggunakan layanan top up, convert, dan jasa bayar PayPal."
      />
      {content.faqItems.map((f) => (
        <details key={tr(f.q)}>
          <summary>{tr(f.q)}</summary>
          <p>{tr(f.a)}</p>
        </details>
      ))}
      <h2>{tr('Sebelum bertransaksi')}</h2>
      <p>
        {tr(
          'Konfirmasikan rate, total pembayaran, tujuan pembayaran, dan email PayPal tujuan dengan admin sebelum membayar. Hasil kalkulator bukan konfirmasi pembayaran. Jangan mengirim kata sandi atau kode OTP kepada pihak lain.',
        )}
      </p>
      <p>
        {tr(
          'Penggunaan PayPal harus mengikuti ketentuan PayPal dan menggunakan identitas serta sumber dana yang sah. Done Cogel merupakan layanan independen, bukan bagian dari PayPal.',
        )}
      </p>
      <ContactLink service="top up saldo PayPal" />
    </main>
  );
}
