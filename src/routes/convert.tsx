import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, Globe2, Info, Landmark, ShieldCheck, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ConvertCalculator } from '@/components/convert-calculator';
import { ConvertFlow } from '@/components/convert-flow';
import { ArticleCard } from '@/components/content-page';
import { PageHeading } from '@/components/site';
import { FloatingCoins, Ticker } from '@/components/motion';
import { usePreferences } from '@/components/preferences';
import { articles } from '@/lib/articles';
import { pageMetadata, SITE_URL } from '@/lib/metadata';
import { CONVERT_THRESHOLD_USD, rupiah } from '@/lib/paypal';
import { useRates } from '@/lib/rates';

const TITLE = 'Jasa Convert PayPal ke Rupiah';
const DESCRIPTION = 'Jasa convert saldo PayPal receh maupun besar ke Rupiah via Teman & Keluarga (Friends & Family) dan cairkan ke BCA, Mandiri, BNI, BRI, DANA, OVO, GoPay, atau ShopeePay dalam 5–15 menit. Layanan independen, tidak terafiliasi dengan PayPal.';

export const Route = createFileRoute('/convert')({
  head: () => {
    const base = pageMetadata(TITLE, DESCRIPTION, '/convert');
    return {
      ...base,
      scripts: [{
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: TITLE,
          description: DESCRIPTION,
          url: `${SITE_URL}/convert`,
          areaServed: 'ID',
          provider: { '@type': 'Organization', name: 'DC CONVERT', url: `${SITE_URL}/` },
        }),
      }],
    };
  },
  component: ConvertPage,
});

const POINTS = [
  { t: 'Terima pembayaran dari luar negeri', d: 'Klien membayar ke PayPal Anda, lalu saldo itu Anda convert menjadi Rupiah.', icon: Globe2 },
  { t: 'Cair ke bank atau e-wallet', d: 'BCA, Mandiri, BNI, BRI, DANA, OVO, GoPay, dan ShopeePay.', icon: Landmark },
  { t: 'Proses 5–15 menit', d: 'Rupiah ditransfer setelah saldo PayPal Anda diterima dan divalidasi admin.', icon: Timer },
  { t: 'Wajib kirim via Teman & Keluarga', d: 'Pengiriman wajib memilih Friends & Family agar saldo tidak ditahan 21 hari oleh PayPal.', icon: ShieldCheck },
];

const TICKER = ['PayPal → Rupiah', 'Cair 5–15 menit', 'BCA', 'Mandiri', 'BNI', 'BRI', 'DANA', 'OVO', 'GoPay', 'ShopeePay', 'Wajib Teman & Keluarga', 'Layanan independen'];

function ConvertPage() {
  const { tr } = usePreferences();
  const rates = useRates();
  const related = articles.filter((a) => a.topic === 'Convert PayPal');

  return (
    <main className="site-width section cv-page">
      <FloatingCoins />
      <div className="convert-hero">
        <div className="cv-rise">
          <PageHeading eyebrow="CONVERT PAYPAL" title={TITLE} description="Ubah saldo PayPal receh maupun besar menjadi Rupiah di rekening atau e-wallet Anda." />
          <dl className="hero-stats">
            <div><dt>{tr('Di bawah')} ${CONVERT_THRESHOLD_USD}</dt><dd>{rupiah(rates.convert_rate_small)}<small>/ USD</small></dd></div>
            <div><dt>{tr('Mulai')} ${CONVERT_THRESHOLD_USD}</dt><dd className={rates.convert_rate_large === null ? 'stat-text' : undefined}>{rates.convert_rate_large === null ? tr('Dikonfirmasi admin') : rupiah(rates.convert_rate_large)}</dd></div>
            <div><dt>{tr('Proses')}</dt><dd>5–15<small>{tr('menit')}</small></dd></div>
          </dl>
          <ul className="point-list">
            {POINTS.map((p, i) => (
              <li key={p.t} className="cv-point" style={{ ['--i' as string]: i }}>
                <span className="bento-icon cv-icon"><p.icon size={20} /></span>
                <div><h3>{tr(p.t)}</h3><p>{tr(p.d)}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="cv-rise cv-d1 calc-stage"><ConvertCalculator /></div>
      </div>

      <Ticker items={TICKER.map((t) => tr(t))} label={tr('Ringkasan layanan convert')} />

      <p className="disclaimer-note" role="note"><Info size={18} aria-hidden="true" /><span>{tr('Jasa convert ini adalah layanan independen. Kami tidak terafiliasi, tidak disponsori, dan tidak didukung oleh PayPal. PayPal adalah merek dagang milik PayPal, Inc.')}</span></p>

      <section aria-labelledby="send-guide">
        <h2 className="sub-heading" id="send-guide">{tr('Panduan Kirim di PayPal (Wajib Teman & Keluarga)')}</h2>
        <ol className="guide-steps cv-steps">
          <li>{tr('Buat pesanan di kalkulator lalu konfirmasi rate dan email PayPal tujuan ke admin via WhatsApp.')}</li>
          <li>{tr('Buka situs paypal.com atau aplikasi PayPal, lalu masuk ke menu Kirim & Minta (Send & Request).')}</li>
          <li>{tr('Masukkan email PayPal tujuan dari admin dan ketik nominal USD sesuai pesanan.')}</li>
          <li>{tr('Pada pilihan jenis pembayaran, wajib pilih "Untuk teman dan keluarga" (Sending to a friend / Friends & Family) — jangan pilih Barang & Jasa.')}</li>
          <li>{tr('Periksa ringkasan lalu kirim saldo, kemudian kirim screenshot bukti transfer ke WhatsApp admin.')}</li>
          <li>{tr('Admin memvalidasi saldo masuk dan mentransfer Rupiah ke rekening atau e-wallet Anda.')}</li>
        </ol>
        <p className="subtle-note pay-note">
          {tr('Penting: jika dikirim sebagai Barang & Jasa (Goods & Services), dana bisa tertahan hingga 21 hari oleh sistem PayPal sehingga pencairan ikut tertunda. Kami tidak pernah meminta kata sandi atau kode OTP PayPal Anda.')}
        </p>
        <Button asChild variant="outline"><Link to="/lacak">{tr('Lacak Pesanan')} <ArrowRight /></Link></Button>
      </section>

      <ConvertFlow />

      {related.length > 0 && (
        <section className="related" aria-labelledby="convert-articles">
          <h2 id="convert-articles">{tr('Artikel tentang convert PayPal')}</h2>
          <div className="article-grid">{related.map((a) => <ArticleCard key={a.slug} article={a} />)}</div>
        </section>
      )}
    </main>
  );
}
