import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, ArrowDownUp, Check, Landmark, Pause, Play, ShoppingBag, Wallet } from 'lucide-react';
import { usePreferences } from '@/components/preferences';

const GUIDES = [
  {
    id: 'topup', title: ['Top Up PayPal', 'PayPal Top Up'], icon: Wallet,
    from: ['Rupiah', 'Rupiah'], to: ['Saldo PayPal', 'PayPal balance'],
    summary: ['Dari bank atau e-wallet ke saldo PayPal Anda.', 'From your bank or e-wallet to your PayPal balance.'],
    steps: [
      ['Masukkan nominal USD di kalkulator, lalu cek total Rupiah.', 'Enter the USD amount in the calculator and check the Rupiah total.'],
      ['Pastikan email PayPal tujuan benar. Buat pesanan dan konfirmasi ke admin lewat WhatsApp.', 'Check your PayPal email. Create an order and confirm it with the admin on WhatsApp.'],
      ['Bayar ke tujuan yang dikonfirmasi admin, lalu kirim bukti pembayaran.', 'Pay to the destination confirmed by the admin, then send proof of payment.'],
      ['Cek saldo PayPal dan pantau pesanan menggunakan ID transaksi.', 'Check your PayPal balance and track your order using its transaction ID.'],
    ],
  },
  {
    id: 'convert', title: ['Convert PayPal', 'PayPal Conversion'], icon: ArrowDownUp,
    from: ['Saldo PayPal', 'PayPal balance'], to: ['Rupiah', 'Rupiah'],
    summary: ['Cairkan saldo ke rekening atau e-wallet Anda.', 'Withdraw your balance to your bank or e-wallet.'],
    steps: [
      ['Isi nominal USD serta rekening atau e-wallet tujuan di halaman Convert.', 'Enter the USD amount and your destination bank or e-wallet on the Convert page.'],
      ['Konfirmasi rate, email PayPal penerima, dan metode kirim dengan admin terlebih dahulu.', 'Confirm the rate, recipient PayPal email and transfer method with the admin first.'],
      ['Kirim saldo sesuai instruksi yang telah disepakati, lalu kirim bukti ke admin.', 'Send the balance following the agreed instructions, then send proof to the admin.'],
      ['Setelah admin memvalidasi saldo masuk, cek Rupiah di rekening atau e-wallet tujuan.', 'After the admin validates the received balance, check your destination bank or e-wallet.'],
    ],
  },
  {
    id: 'bayar', title: ['Jasa Bayar', 'Pay For Me'], icon: ShoppingBag,
    from: ['Rupiah', 'Rupiah'], to: ['Belanja dibayar', 'Purchase paid'],
    summary: ['Kirim tautan belanja, admin bantu membayarkan.', 'Send your shopping link and the admin helps you pay.'],
    steps: [
      ['Siapkan tautan produk atau halaman pembayaran serta total dalam mata uang toko.', 'Prepare the product or checkout link and the total in the store’s currency.'],
      ['Isi formulir Jasa Bayar, lalu kirim permintaan ke WhatsApp admin.', 'Fill in the Pay For Me form and send your request to the admin on WhatsApp.'],
      ['Tunggu konfirmasi total Rupiah dan biaya jasa sebelum membayar.', 'Wait for confirmation of the Rupiah total and service fee before paying.'],
      ['Setelah pembayaran diterima, admin checkout dan mengirim bukti pembayaran toko.', 'After receiving your payment, the admin checks out and sends the store’s payment receipt.'],
    ],
  },
] as const;

/** Static readable instructions; only the decorative artwork moves. */
export function ServiceTutorials({ compact = false }: { compact?: boolean }) {
  const { language } = usePreferences();
  const [paused, setPaused] = useState(false);
  const en = language === 'en';
  const text = (value: readonly [string, string]) => value[en ? 1 : 0];
  return (
    <section className={`section site-width tp-guides${paused ? ' tp-motion-paused' : ''}`} aria-label={en ? 'Service tutorials' : 'Tutorial layanan'}>
      <div className="section-heading section-heading-row">
        <div>
          <span className="eyebrow">{en ? 'VISUAL GUIDES' : 'TUTORIAL LAYANAN'}</span>
          <h2>{en ? 'Choose your service. Follow the steps.' : 'Pilih layanan. Ikuti langkahnya.'}</h2>
          <p>{en ? 'Three easy-to-follow guides, from your first request to completion.' : 'Tiga panduan praktis, dari menyiapkan pesanan sampai transaksi selesai.'}</p>
        </div>
        <button type="button" className="flow-toggle tp-guide-toggle" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
          {paused ? <Play size={15} /> : <Pause size={15} />}
          {en ? (paused ? 'Resume illustrations' : 'Pause illustrations') : (paused ? 'Lanjutkan ilustrasi' : 'Jeda ilustrasi')}
        </button>
      </div>
      <div className="tp-guide-grid">
        {GUIDES.map((guide) => (
          <article key={guide.id} className={`tp-guide-card tp-guide-${guide.id}`}>
            <div className="tp-guide-art" aria-hidden="true" data-testid={`tutorial-art-${guide.id}`}>
              <span className="tp-guide-halo" />
              <span className="tp-guide-side tp-guide-side-left"><Landmark size={25} /></span>
              <div className="tp-guide-phone">
                <span className="tp-guide-speaker" />
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width={48} height={48} fill="none" aria-hidden="true">
                  <rect x="7" y="7" width="50" height="50" rx="15" fill="#0A4DA2" stroke="#38BDF8" strokeWidth="2" />
                  <path d="M19 16 H45 M40.5 12.5 L45 16 L40.5 19.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="32" cy="32" r="9.5" fill="#1668C4" stroke="#FFFFFF" strokeWidth="2" />
                  <text x="32" y="36.3" textAnchor="middle" fill="#FFFFFF" fontFamily="system-ui, -apple-system, sans-serif" fontSize="12.5" fontWeight="800">$</text>
                  <path d="M45 48 H19 M23.5 44.5 L19 48 L23.5 51.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="tp-guide-phone-line" /><span className="tp-guide-phone-line tp-guide-phone-line-short" />
                <span className="tp-guide-check"><Check size={15} /></span>
              </div>
              <span className="tp-guide-side tp-guide-side-right"><guide.icon size={25} /></span>
              <span className="tp-guide-dot tp-guide-dot-one" /><span className="tp-guide-dot tp-guide-dot-two" />
            </div>
            <div className="tp-guide-direction"><span>{text(guide.from)}</span><ArrowRight size={16} aria-hidden="true" /><span>{text(guide.to)}</span></div>
            <div className="tp-guide-body">
              <h3>{text(guide.title)}</h3>
              <p>{text(guide.summary)}</p>
              <details open={compact ? undefined : true}>
                <summary>{en ? 'View the 4 steps' : 'Lihat 4 langkah'}<ArrowRight size={16} aria-hidden="true" /></summary>
                <ol>{guide.steps.map((step, index) => <li key={step[0]}><span className="tp-guide-number" aria-hidden="true">{index + 1}</span><p>{text(step)}</p></li>)}</ol>
              </details>
              {guide.id === 'topup' ? <Link to="/" hash="kalkulator" className="text-link">{en ? 'Start top up' : 'Mulai top up'}<ArrowRight size={16} /></Link>
                : guide.id === 'convert' ? <Link to="/convert" className="text-link">{en ? 'Open Convert' : 'Buka Convert'}<ArrowRight size={16} /></Link>
                  : <Link to="/jasa-bayar" className="text-link">{en ? 'Open Pay For Me' : 'Buka Jasa Bayar'}<ArrowRight size={16} /></Link>}
            </div>
          </article>
        ))}
      </div>
      <p className="subtle-note">{en ? 'Never share your password or OTP. Always confirm payment details with the admin before sending funds.' : 'Jangan bagikan kata sandi atau OTP. Selalu konfirmasikan tujuan dan detail pembayaran kepada admin sebelum mengirim dana.'}</p>
    </section>
  );
}
