import { PreferenceControls, usePreferences } from '@/components/preferences';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { ArrowRight, ArrowUpRight, BadgeDollarSign, Clock, Mail, Menu, MessageCircle, Search, Send, ShieldCheck, Wallet, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TELEGRAM_URL, whatsappUrl } from '@/lib/paypal';

export const benefits = [
  { title: 'Rate Rp 18.500 per USD', text: 'Satu rate untuk semua nominal top up. Total pembayaran terlihat sebelum Anda memesan.', icon: BadgeDollarSign },
  { title: 'Proses 5–15 menit', text: 'Saldo dikirim ke email PayPal Anda setelah pembayaran tervalidasi oleh admin.', icon: Zap },
  { title: 'Bayar pakai bank & e-wallet', text: 'BCA, Mandiri, BNI, BRI, DANA, OVO, GoPay, dan ShopeePay.', icon: Wallet },
  { title: 'Pesanan bisa dilacak', text: 'Setiap top up mendapat ID transaksi untuk memantau status pesanan.', icon: Search },
];

const NAV = [
  { to: '/convert', label: 'Convert' },
  { to: '/jasa-bayar', label: 'Jasa Bayar' },
  { to: '/lacak', label: 'Lacak Pesanan' },
  { to: '/ulasan', label: 'Ulasan' },
  { to: '/blog', label: 'Blog' },
  { to: '/panduan', label: 'Panduan' },
  { to: '/faq', label: 'FAQ' },
] as const;

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" className="brand" {...(onClick ? { onClick } : {})}>
      <span className="brand-mark" aria-hidden="true">DC</span>
      <span className="brand-copy">dc<span className="brand-accent">convert</span><small>PAYPAL EXCHANGE STUDIO</small></span>
    </Link>
  );
}

export function SiteHeader() {
  const { tr } = usePreferences();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="site-width nav-inner">
        <Brand onClick={close} />
        <nav className="desktop-nav" aria-label={tr('Navigasi utama')}>
          <Link to="/" hash="kalkulator">{tr('Top Up PayPal')}</Link>
          {NAV.map((n) => <Link key={n.to} to={n.to} activeProps={{ className: 'nav-active' }}>{tr(n.label)}</Link>)}
        </nav>
        <div className="nav-tools">
          <PreferenceControls />
          <Button variant="ghost" size="icon" className="mobile-menu-toggle" aria-expanded={open} aria-label={open ? tr('Tutup menu') : tr('Buka menu')} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label={tr('Navigasi seluler')}>
          <Link to="/" hash="kalkulator" onClick={close}>{tr('Top Up PayPal')}</Link>
          {NAV.map((n) => <Link key={n.to} to={n.to} onClick={close}>{tr(n.label)}</Link>)}
          <Link to="/berita" onClick={close}>{tr('Warta PayPal')}</Link>
          <Link to="/tentang" onClick={close}>{tr('Tentang Kami')}</Link>
          <a href={whatsappUrl('Halo Admin DC CONVERT, saya ingin top up saldo PayPal.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> {tr('Hubungi Admin')}</a>
        </nav>
      )}
    </header>
  );
}

export function BenefitsSection() {
  const { tr } = usePreferences();
  return (
    <section className="section site-width" id="keunggulan">
      <div className="section-heading">
        <span className="eyebrow">{tr('KENAPA TOP UP DI SINI')}</span>
        <h2>{tr('Top up saldo PayPal,')} <em>{tr('tanpa ribet.')}</em></h2>
        <p>{tr('Satu layanan, satu rate, satu alur yang jelas.')} {tr('Anda bayar Rupiah, saldo masuk ke PayPal Anda.')}</p>
      </div>
      <div className="bento">
        {benefits.map((s, i) => (
          <div key={s.title} className={`bento-item bento-${i}`}>
            <span className="bento-icon"><s.icon size={22} /></span>
            <h3>{tr(s.title)}</h3>
            <p>{tr(s.text)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function TelegramSection() {
  const { tr } = usePreferences();
  return (
    <section className="site-width">
      <div className="telegram-band">
        <div>
          <span className="eyebrow">{tr('BUKTI TRANSAKSI, BUKAN SEKADAR JANJI')}</span>
          <h2>{tr('Kenali kami dari')} {tr('cerita pelanggan.')}</h2>
          <p>{tr('Lihat testimoni dan dokumentasi transaksi DC CONVERT')} {tr('langsung di Telegram kami.')}</p>
        </div>
        <div className="telegram-actions">
          <Button asChild variant="telegram" size="lg">
            <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer"><Send />{tr('Lihat Testimoni Telegram')} <ArrowUpRight /></a>
          </Button>
          <Button asChild variant="outline" size="lg"><Link to="/ulasan">{tr('Baca ulasan pelanggan')} <ArrowRight /></Link></Button>
          <span className="telegram-handle"><ShieldCheck size={15} /> @paypaldonecogel</span>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  const { tr } = usePreferences();
  return (
    <footer className="site-footer">
      <div className="site-width footer-grid">
        <div>
          <Brand />
          <p>{tr('Jasa top up saldo PayPal')} {tr('cepat, mudah, dan terpercaya.')}</p>
          <div className="footer-social">
            <a aria-label="Telegram DC CONVERT" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer"><Send size={18} /></a>
            <a aria-label="WhatsApp DC CONVERT" href={whatsappUrl('Halo Admin DC CONVERT')} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /></a>
          </div>
        </div>
        <div>
          <h4>{tr('Layanan')}</h4>
          <Link to="/" hash="kalkulator">{tr('Top Up Saldo PayPal')}</Link>
          <Link to="/convert">{tr('Convert PayPal ke Rupiah')}</Link>
          <Link to="/jasa-bayar">{tr('Jasa Bayar Belanja')}</Link>
          <Link to="/lacak">{tr('Lacak Pesanan')}</Link>
          <Link to="/ulasan">{tr('Ulasan Pelanggan')}</Link>
        </div>
        <div>
          <h4>{tr('Informasi')}</h4>
          <Link to="/blog">{tr('Blog Edukasi')}</Link>
          <Link to="/panduan">{tr('Panduan')}</Link>
          <Link to="/tutorial">{tr('Tutorial')}</Link>
          <Link to="/berita">{tr('Warta PayPal')}</Link>
          <Link to="/faq">{tr('FAQ & Ketentuan')}</Link>
        </div>
        <div>
          <h4>{tr('Kontak')}</h4>
          <Link to="/tentang">{tr('Tentang Kami')}</Link>
          <Link to="/lokasi">{tr('Lokasi & Kontak')}</Link>
          <Link to="/lapor">{tr('Keluhan Pelanggan')}</Link>
          <a href="mailto:support@donecogel.com"><Mail size={14} /> support@donecogel.com</a>
          <p><Clock size={14} /> {tr('Senin – Sabtu')} 08.00 – 22.00 WIB<br />{tr('Minggu / Hari Libur')} 10.00 – 20.00 WIB</p>
        </div>
      </div>
      <div className="site-width footer-bottom">
        <span>© {new Date().getFullYear()} {tr('DC CONVERT. Hak cipta dilindungi.')}</span>
        <span>{tr('Layanan independen. Tidak berafiliasi dengan PayPal.')}</span>
      </div>
    </footer>
  );
}

export function ContactLink({ service, label = 'Konsultasi via WhatsApp' }: { service: string; label?: string }) {
  const { tr } = usePreferences();
  return (
    <Button asChild size="lg">
      <a href={whatsappUrl(tr('Halo Admin DC CONVERT, saya ingin konsultasi tentang') + ` ${tr(service)}.`)} target="_blank" rel="noopener noreferrer">
        <MessageCircle />{tr(label)}<ArrowRight />
      </a>
    </Button>
  );
}

export function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  const { tr } = usePreferences();
  return (
    <div className="page-heading">
      <span className="eyebrow">{tr(eyebrow)}</span>
      <h1>{tr(title)}</h1>
      <p>{tr(description)}</p>
    </div>
  );
      }
