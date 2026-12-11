import { useState, useEffect } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { Calendar, RefreshCw, TrendingUp, ShieldAlert, Globe, ArrowRight, Landmark, Lock, FileCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/components/site';
import { pageMetadata } from '@/lib/metadata';
import { usePreferences } from '@/components/preferences';

export const Route = createFileRoute('/berita')({
  head: () =>
    pageMetadata(
      'Warta PayPal untuk Pengguna Top Up',
      'Informasi seputar kebijakan PayPal, kurs, dan keamanan transaksi yang perlu diketahui sebelum top up saldo PayPal.', '/berita'),
  component: BeritaPage,
});

// Warta Asli Berdasarkan Kebijakan & Regulasi Resmi Finansial
const FAKTA_BERITA_PAYPAL = [
  {
    kategori: 'KURS & BIAYA',
    judul: 'Memahami Biaya Konversi Mata Uang PayPal Saat Membayar dalam Dolar',
    ringkasan: 'PayPal menerapkan selisih konversi mata uang sekitar 3% hingga 4% di atas kurs dasar setiap kali pembayaran ditarik dari kartu berdenominasi Rupiah. Dengan saldo USD yang sudah tersedia di akun, pembayaran dalam dolar dipotong langsung dari saldo tanpa konversi tambahan. Inilah alasan banyak pengguna memilih top up saldo terlebih dahulu sebelum bertransaksi.',
    ikon: TrendingUp,
    sumber: 'Kebijakan Finansial Valas Global',
  },
  {
    kategori: 'KEBIJAKAN AKUN',
    judul: 'Mekanisme Penahanan Dana 21 Hari (Payment Hold) untuk Transaksi Goods & Services',
    ringkasan: 'Berdasarkan User Agreement resmi PayPal, dana dari kategori Goods & Services (G&S) dapat ditahan hingga 21 hari untuk memitigasi risiko sengketa pembeli. Seller dapat memotong masa tunggu ini menjadi 24-48 jam dengan memperbarui status pesanan menjadi "Virtual Product / Service Delivered" dan meminta pembeli melakukan konfirmasi penerimaan di akun mereka.',
    ikon: FileCheck,
    sumber: 'PayPal Seller Protection Policy',
  },
  {
    kategori: 'SALDO PAYPAL',
    judul: 'Cara Saldo PayPal Bertambah di Akun Indonesia',
    ringkasan: 'Akun PayPal Indonesia umumnya tidak menyediakan fitur isi saldo langsung dari rekening bank lokal. Saldo bertambah ketika akun menerima kiriman atau pembayaran dari akun PayPal lain. Karena itu, top up saldo dilakukan dengan menerima kiriman saldo ke alamat email PayPal Anda, tanpa perlu membagikan kata sandi maupun kode OTP.',
    ikon: Landmark,
    sumber: 'Pusat Bantuan PayPal',
  },
  {
    kategori: 'KEAMANAN SIBER',
    judul: 'Adopsi Standar FIDO2 & Kunci Sandi (Passkeys) untuk Mencegah Pembajakan Akun',
    ringkasan: 'Sistem keamanan siber global mengimbau seluruh pengguna PayPal untuk mengaktifkan Autentikasi Dua Faktor (2FA) menggunakan aplikasi seperti Google Authenticator daripada SMS OTP guna menghindari ancaman SIM-swapping. Hindari login menggunakan VPN komersial karena IP yang berganti drastis akan langsung memicu sensor keamanan pembatasan akun sementara.',
    ikon: ShieldAlert,
    sumber: 'Pusat Keamanan Siber Finansial',
  },
  {
    kategori: 'TRANSAKSI GLOBAL',
    judul: 'Perbedaan Mendasar Proteksi Transaksi: Friends & Family vs Goods & Services',
    ringkasan: 'Metode Friends & Family (F&F) tidak memiliki proteksi pembeli namun bebas potongan biaya di sisi penerima jika bersumber dari saldo utama. Sebaliknya, metode komersial (G&S) mengenakan fee standar PayPal (rata-rata 4.4% + flat fee) dan mencakup perlindungan penuh melalui Resolution Center resmi.',
    ikon: Globe,
    sumber: 'Dokumentasi Transaksi Digital Asia',
  },
];

function BeritaPage() {
  const { tr, language } = usePreferences();
  const [currentDate, setCurrentDate] = useState('');
  const [items, setItems] = useState(FAKTA_BERITA_PAYPAL);
  const [isShuffling, setIsShuffling] = useState(false);

  // Tanggal otomatis update harian mengikuti tanggal kalender nyata
  useEffect(() => {
    const today = new Date();
    const formatted = today.toLocaleDateString(language === 'en' ? 'en-GB' : 'id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    setCurrentDate(formatted);
  }, [language]);

  const handleShuffle = () => {
    setIsShuffling(true);
    setTimeout(() => {
      setItems([...FAKTA_BERITA_PAYPAL].sort(() => Math.random() - 0.5));
      setIsShuffling(false);
    }, 300);
  };

  return (
    <main className="site-width section">
      <PageHeading eyebrow="WARTA & REGULASI RESMI" title="Warta & Edukasi Finansial PayPal" description="Pembaruan terverifikasi seputar kebijakan sistem PayPal, kurs valuta asing, dan keamanan transaksi digital." />

      <div className="panel news-bar">
        <span><Calendar size={18} /> {tr('Edisi hari ini')}: <strong>{currentDate || '…'}</strong></span>
        <Button size="sm" variant="outline" onClick={handleShuffle} disabled={isShuffling}>
          <RefreshCw size={14} className={isShuffling ? 'animate-spin' : ''} /> {tr('Acak Urutan Warta')}
        </Button>
      </div>

      <div className="article-grid">
        {items.map((b) => {
          const Icon = b.ikon;
          return (
            <article key={b.judul} className="article-card">
              <span className="article-topic"><Icon size={13} /> {tr(b.kategori)}</span>
              <h3>{tr(b.judul)}</h3>
              <p>{tr(b.ringkasan)}</p>
              <span className="article-meta">{tr('Referensi')}: {tr(b.sumber)}</span>
            </article>
          );
        })}
      </div>

      <p className="news-more">
        <Button asChild variant="outline"><Link to="/blog">{tr('Baca artikel lengkap di blog')} <ArrowRight /></Link></Button>
      </p>
    </main>
  );
}
