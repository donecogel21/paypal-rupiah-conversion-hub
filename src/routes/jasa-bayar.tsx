import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { ArrowRight, BookOpen, Gamepad2, GraduationCap, MessageCircle, Receipt, Repeat, ShoppingBag, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/components/site';
import { FloatingCoins, Ticker, useReveal } from '@/components/motion';

const JB_TICKER = ['eBay', 'Amazon', 'Etsy', 'Netflix', 'Spotify', 'Canva', 'Zoom', 'Steam', 'Udemy', 'Coursera', 'Hosting & domain', 'Invoice freelance'];
import { usePreferences } from '@/components/preferences';
import { pageMetadata } from '@/lib/metadata';
import { whatsappUrl } from '@/lib/paypal';

const TITLE = 'Jasa Bayar Belanja Website Luar Negeri';
const DESCRIPTION = 'Jasa checkout dan pembayaran belanja di website luar negeri: marketplace, langganan aplikasi, kursus, game, dan invoice. Kirim tautan, admin yang membayarkan.';

export const Route = createFileRoute('/jasa-bayar')({
  head: () => pageMetadata(TITLE, DESCRIPTION, '/jasa-bayar'),
  component: PayForMePage,
});

const ITEMS = [
  { t: 'Marketplace luar negeri', d: 'Checkout barang di eBay, Amazon, Etsy, dan toko online internasional lain.', icon: Store },
  { t: 'Langganan aplikasi', d: 'Pembayaran langganan seperti Zoom, Canva, Netflix, Spotify, atau hosting.', icon: Repeat },
  { t: 'Invoice freelance', d: 'Pembayaran tagihan invoice dari platform kerja atau vendor luar negeri.', icon: Receipt },
  { t: 'Kursus online', d: 'Pembayaran kelas di Udemy, Coursera, Skillshare, dan platform belajar lain.', icon: GraduationCap },
  { t: 'Game dan top up game', d: 'Pembelian game, saldo Steam, atau item dalam game.', icon: Gamepad2 },
  { t: 'Produk digital', d: 'Pembelian lisensi software, template, e-book, dan aset digital.', icon: BookOpen },
];

const STEPS = [
  { t: 'Kirim tautan dan nominal', d: 'Isi formulir dengan tautan halaman pembayaran dan total dalam mata uang toko.' },
  { t: 'Admin mengonfirmasi biaya', d: 'Admin memeriksa pesanan lalu memberi tahu total dalam Rupiah lewat WhatsApp.' },
  { t: 'Bayar, lalu admin checkout', d: 'Setelah pembayaran Anda diterima, admin membayarkan pesanan dan mengirim buktinya.' },
];

function PayForMePage() {
  const { tr } = usePreferences();
  const [url, setUrl] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  useReveal();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const message = `Halo Admin Done Cogel, saya ingin memakai Jasa Bayar Belanja.\nTautan: ${url}\nTotal di toko: ${amount}\nCatatan: ${note || '-'}\nMohon info total pembayaran dalam Rupiah.`;
    window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
  };

  return (
    <main className="site-width section cv-page">
      <FloatingCoins />
      <div className="cv-rise"><PageHeading eyebrow="JASA BAYAR BELANJA" title={TITLE} description="Tidak punya kartu atau saldo untuk checkout di website luar negeri? Kirim tautannya, admin yang membayarkan." /></div>

      <Ticker items={JB_TICKER.map((t) => tr(t))} label={tr('Contoh yang bisa dibayarkan')} />

      <div className="account-grid cv-rise cv-d1">
        <div>
          <div className="article-grid">
            {ITEMS.map((item, i) => (
              <article key={item.t} className="article-card cv-point jb-card" style={{ ['--i' as string]: i }}>
                <item.icon size={24} className="text-primary cv-icon" />
                <h3>{tr(item.t)}</h3>
                <p>{tr(item.d)}</p>
              </article>
            ))}
          </div>
          <h2 className="sub-heading">{tr('Cara kerjanya')}</h2>
          <ol className="steps-grid reveal stagger">
            {STEPS.map((s, i) => (
              <li key={s.t}>
                <span className="step-number">{i + 1}</span>
                <h3>{tr(s.t)}</h3>
                <p>{tr(s.d)}</p>
              </li>
            ))}
          </ol>
          <p className="subtle-note pay-note">{tr('Biaya jasa dikonfirmasi admin sebelum Anda membayar. Kami tidak memerlukan kata sandi akun toko maupun akun PayPal Anda. Pembelian mengikuti ketentuan toko yang bersangkutan dan hukum yang berlaku.')}</p>
        </div>

        <form className="panel form-stack tp-calc" onSubmit={submit} aria-labelledby="pay-form-title">
          <h2 id="pay-form-title"><ShoppingBag size={20} /> {tr('Minta dibayarkan')}</h2>
          <label className="field"><span>{tr('Tautan halaman atau produk')}</span>
            <input type="url" required maxLength={500} placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} /></label>
          <label className="field"><span>{tr('Total di toko (dengan mata uang)')}</span>
            <input required maxLength={40} placeholder="USD 24.99" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
          <label className="field"><span>{tr('Catatan (opsional)')}</span>
            <textarea rows={3} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          <Button type="submit" size="lg"><MessageCircle />{tr('Kirim ke admin via WhatsApp')}<ArrowRight /></Button>
          <p className="muted modal-hint">{tr('Butuh saldo di akun PayPal Anda sendiri?')} <Link to="/" hash="kalkulator" className="text-link">{tr('Top Up PayPal')}</Link></p>
        </form>
      </div>
    </main>
  );
}
