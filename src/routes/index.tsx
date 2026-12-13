import { usePreferences } from '@/components/preferences';
import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, ArrowUpRight, Search, Send, ShieldCheck, Zap } from 'lucide-react';
import { ArticleCard } from '@/components/content-page';
import { blogArticles } from '@/lib/articles';
import { SITE_URL } from '@/lib/metadata';
import { Button } from '@/components/ui/button';
import { BenefitsSection, TelegramSection } from '@/components/site';
import { Calculator } from '@/components/calculator';
import { TopupFlow } from '@/components/topup-flow';
import { TELEGRAM_URL, rupiah } from '@/lib/paypal';
import { useRates } from '@/lib/rates';
import { PayPalMotion, Ticker, useReveal } from '@/components/motion';
import { ServiceTutorials } from '@/components/service-tutorials';
import content from '@/data/source-content.json';

const HOME_TICKER = ['Rate Rp 18.500 / USD', 'Proses 5–15 menit', 'BCA', 'Mandiri', 'BNI', 'BRI', 'DANA', 'OVO', 'GoPay', 'ShopeePay', 'Pesanan bisa dilacak', 'Tanpa kata sandi PayPal'];

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Jasa Top Up Saldo PayPal, Convert & Jasa Bayar — DC CONVERT' },
      {
        name: 'description',
        content:
          'Jasa top up saldo PayPal rate Rp 18.500 per USD, jasa convert PayPal ke Rupiah, dan jasa bayar belanja luar negeri. Bayar lewat BCA, Mandiri, BRI, DANA, OVO, atau GoPay dalam 5–15 menit.',
      },
      {
        name: 'keywords',
        content:
          'jasa top up saldo paypal, top up paypal, isi saldo paypal, beli saldo paypal, jasa bayar, jasa bayar belanja, jasa convert paypal, convert paypal ke rupiah, top up paypal via dana, top up paypal via bca, dc convert',
      },
      { property: 'og:title', content: 'Jasa Top Up Saldo PayPal, Convert & Jasa Bayar — DC CONVERT' },
      {
        property: 'og:description',
        content:
          'Top up saldo PayPal rate Rp 18.500/USD, convert PayPal ke Rupiah, dan jasa bayar belanja website luar negeri lewat bank lokal & e-wallet.',
      },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: SITE_URL },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/` }],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'DC CONVERT',
          url: `${SITE_URL}/`,
          inLanguage: 'id',
        }),
      },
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
  component: Home,
});

const ABOUT_SERVICE = [
  { q: "Apa itu jasa PayPal ini?", a: "DC CONVERT adalah perantara untuk pengguna PayPal di Indonesia. Anda membayar atau menerima Rupiah lewat bank dan e-wallet lokal, sedangkan saldo PayPal dalam USD kami kirim atau kami terima sesuai pesanan Anda." },
  { q: "Untuk siapa layanan ini?", a: "Untuk Anda yang perlu saldo PayPal tetapi tidak punya kartu kredit, freelancer dan penjual yang dibayar klien luar negeri lewat PayPal, serta pembeli yang ingin berbelanja di website luar negeri." },
  { q: "Apa saja yang bisa dibantu?", a: "Top up mengisi saldo PayPal Anda. Convert mengubah saldo PayPal menjadi Rupiah di rekening atau e-wallet. Jasa Bayar Belanja berarti admin membayarkan belanja Anda di website luar negeri." },
  { q: "Bagaimana transaksinya berjalan?", a: "Anda menghitung total di kalkulator, membuat pesanan, lalu mengonfirmasi ke admin lewat WhatsApp. Setiap pesanan mendapat ID transaksi sehingga statusnya bisa dipantau di halaman Lacak Pesanan." },
  { q: "Apa yang tidak pernah kami minta?", a: "Kami tidak pernah meminta kata sandi, kode OTP, atau akses masuk ke akun PayPal Anda. Yang dibutuhkan hanya email PayPal tujuan dan data pembayaran Anda." },
  { q: "Apakah ini layanan resmi PayPal?", a: "Bukan. Ini layanan independen yang tidak terafiliasi, tidak disponsori, dan tidak didukung oleh PayPal. PayPal adalah merek dagang milik PayPal, Inc." },
];

function Home() {
  const { tr, language } = usePreferences();
  const [motionPaused, setMotionPaused] = useState(false);
  const rates = useRates();
  useReveal();

  const tickerItems = [
    `${tr('Rate')} ${rupiah(rates.topup_rate)} / USD`,
    ...HOME_TICKER.slice(1).map((t) => tr(t)),
  ];

  return (
    <>
      <section className={`hero tp-home-hero${motionPaused ? ' tp-motion-paused' : ''}`}>
        <div className="hero-motion" aria-hidden="true">
          <span className="hero-beam" />
          {['$', 'Rp', '$', 'Rp', '$', 'Rp', '$'].map((c, i) => <span key={i} className={`hero-coin hero-coin-${i}`}>{c}</span>)}
        </div>
        <div className="site-width hero-grid">
          <div className="hero-copy cv-rise">
            <PayPalMotion paused={motionPaused} onToggle={() => setMotionPaused((value) => !value)} english={language === 'en'} />
            <span className="hero-badge"><ShieldCheck size={14} />{tr("JASA TOP UP SALDO PAYPAL TERPERCAYA")}</span>
            <h1>{tr("Top up saldo PayPal.")} <em>{tr("Cepat. Mudah.")} {tr("Terpercaya.")}</em></h1>
            <p>
              {tr("Isi saldo PayPal Anda dengan rate")}{" "}
              {rupiah(rates.topup_rate)} {tr("per USD.")}{" "}
              {tr("Bayar pakai transfer bank atau e-wallet lokal, saldo dikirim langsung ke email PayPal Anda.")}
            </p>
            <dl className="hero-stats">
              <div><dt>{tr("Rate top up")}</dt><dd>{rupiah(rates.topup_rate)}<small>/ USD</small></dd></div>
              <div><dt>{tr("Proses")}</dt><dd>5–15<small>{tr("menit")}</small></dd></div>
              <div><dt>{tr("Metode bayar")}</dt><dd>8<small>{tr("bank & e-wallet")}</small></dd></div>
            </dl>
            <div className="hero-actions">
              <Button asChild size="lg" variant="outline">
                <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer"><Send />{tr("Lihat Testimoni")} <ArrowUpRight /></a>
              </Button>
              <Button asChild size="lg" variant="ghost"><Link to="/lacak"><Search />{tr("Lacak Pesanan")}</Link></Button>
            </div>
          </div>
          <div className="cv-rise cv-d1 tp-calc"><Calculator /></div>
        </div>
        <div className="site-width payment-strip">
          <span>{tr("Bayar top up lewat bank")} {tr("dan e-wallet favorit Anda")}</span>
          <ul className="payment-logos">
            {['BCA', 'Mandiri', 'BNI', 'BRI', 'DANA', 'OVO', 'GoPay', 'ShopeePay'].map((m) => <li key={m}>{m}</li>)}
          </ul>
        </div>
        <div className="site-width"><Ticker items={tickerItems} label={tr('Ringkasan layanan top up')} /></div>
      </section>

      <div className="reveal"><BenefitsSection /></div>

      <ServiceTutorials compact />

      <section className="section site-width" aria-labelledby="services-title">
        <div className="section-heading">
          <span className="eyebrow">{tr("LAYANAN KAMI")}</span>
          <h2 id="services-title">{tr("Tiga layanan untuk kebutuhan PayPal Anda.")}</h2>
        </div>
        <div className="service-duo reveal stagger">
          <a href="#kalkulator">
            <h3>{tr("Top Up Saldo PayPal")}</h3>
            <p>{tr("Saldo dikirim ke akun PayPal Anda dengan rate")} {rupiah(rates.topup_rate)} {tr("per USD.")}</p>
            <span>{tr("Top Up PayPal Sekarang")} <ArrowRight size={16} /></span>
          </a>
          <Link to="/convert">
            <h3>{tr("Convert PayPal ke Rupiah")}</h3>
            <p>{tr("Cairkan saldo PayPal Anda ke rekening bank lokal atau e-wallet Indonesia dalam 5–15 menit.")}</p>
            <span>{tr("Convert PayPal Sekarang")} <ArrowRight size={16} /></span>
          </Link>
          <Link to="/jasa-bayar">
            <h3>{tr("Jasa Bayar Belanja")}</h3>
            <p>{tr("Admin membayarkan belanja Anda di website luar negeri. Cukup kirim tautannya.")}</p>
            <span>{tr("Lihat Jasa Bayar")} <ArrowRight size={16} /></span>
          </Link>
        </div>
      </section>

      <section className="section site-width" aria-labelledby="about-service-title">
        <div className="section-heading">
          <span className="eyebrow">{tr("TENTANG LAYANAN")}</span>
          <h2 id="about-service-title">{tr("Penjelasan tentang jasa PayPal ini.")}</h2>
          <p>{tr("Hal yang perlu Anda ketahui sebelum memakai layanan kami.")}</p>
        </div>
        <div className="explain-grid reveal stagger">
          {ABOUT_SERVICE.map((item, i) => (
            <article key={item.q}>
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3>{tr(item.q)}</h3>
              <p>{tr(item.a)}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="reveal"><TopupFlow /></div>

      <div className="reveal"><TelegramSection /></div>

      <section className="section site-width">
        <div className="section-heading section-heading-row">
          <div>
            <span className="eyebrow">{tr("BLOG & PANDUAN")}</span>
            <h2>{tr("Pelajari sebelum top up.")}</h2>
          </div>
          <Button asChild variant="outline"><Link to="/blog">{tr("Semua artikel")} <ArrowRight /></Link></Button>
        </div>
        <div className="article-grid reveal stagger">
          {blogArticles.slice(0, 6).map((a) => <ArticleCard key={a.slug} article={a} />)}
        </div>
      </section>

      <section className="section site-width faq-preview">
        <div className="section-heading">
          <span className="eyebrow">{tr("PERTANYAAN UMUM")}</span>
          <h2>{tr("Masih ada yang ingin ditanyakan?")}</h2>
        </div>
        <div className="faq-list">
          {content.faqItems.slice(0, 4).map((f) => (
            <details key={f.q}>
              <summary>{tr(f.q)}</summary>
              <p>{tr(f.a)}</p>
            </details>
          ))}
        </div>
        <Button asChild variant="link"><Link to="/faq">{tr("Lihat semua FAQ")} <ArrowRight /></Link></Button>
      </section>

      <section className="site-width">
        <div className="cta-band reveal tp-pulse">
          <div>
            <Zap size={22} />
            <h2>{tr("Siap mengisi saldo PayPal Anda?")}</h2>
            <p>{tr("Hitung total, buat pesanan, dan pantau prosesnya sampai saldo masuk.")}</p>
          </div>
          <Button asChild size="lg"><a href="#kalkulator">{tr("Top Up PayPal Sekarang")} <ArrowRight /></a></Button>
        </div>
      </section>
    </>
  );
      }
