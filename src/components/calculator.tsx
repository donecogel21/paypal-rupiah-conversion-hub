import { useEffect, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Check, LockKeyhole, MessageCircle, Search, ShieldCheck, WalletCards, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth-provider';
import { usePreferences } from '@/components/preferences';
import { myProfileQuery, rememberOrder } from '@/lib/orders';
import { TOPUP_SERVICE, rupiah, whatsappUrl } from '@/lib/paypal';
import { useRates } from '@/lib/rates';
import { useCountUp } from '@/components/motion';

const METHODS = ['DANA', 'OVO', 'GoPay', 'ShopeePay', 'BCA', 'Mandiri', 'BNI', 'BRI', 'Bank lainnya'];
const QUICK_AMOUNTS = [5, 10, 25, 50, 100];

type Placed = { id: string; usd: number; rate: number; total: number; method: string; email: string };

export function Calculator() {
  const { tr } = usePreferences();
  const { user } = useAuth();
  const rates = useRates();
  const profile = useQuery({ ...myProfileQuery(user?.id ?? ''), enabled: Boolean(user) });
  const [amount, setAmount] = useState('10');
  const [method, setMethod] = useState('DANA');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState<Placed | null>(null);

  useEffect(() => {
    if (!profile.data) return;
    setName((v) => v || profile.data.full_name);
    setWhatsapp((v) => v || profile.data.whatsapp);
  }, [profile.data]);

  const usd = Number(amount) || 0;
  const activeRate = rates.topup_rate;
  const total = Math.max(0, usd) * activeRate;
  const shownTotal = useCountUp(total);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    const { data, error: err } = await supabase.rpc('create_order', {
      p_name: name, p_whatsapp: whatsapp, p_paypal_email: email, p_payment_method: method, p_amount_usd: usd, p_rate_idr: activeRate,
    });
    setBusy(false);
    if (err || !data) { setError(tr('Pesanan tidak tersimpan. Periksa isian Anda lalu coba lagi.')); return; }
    rememberOrder(data);
    setPlaced({ id: data, usd, rate: activeRate, total, method, email });
  };

  const message = placed
    ? `Halo Admin DC CONVERT, saya ingin konfirmasi pesanan.\nID Transaksi: ${placed.id}\nLayanan: ${TOPUP_SERVICE}\nNominal top up: $${placed.usd} USD\nRate: ${rupiah(placed.rate)} per USD\nTotal bayar: ${rupiah(placed.total)}\nBayar melalui: ${placed.method}\nEmail PayPal tujuan: ${placed.email}\nMohon diproses, terima kasih.`
    : '';

  return (
    <>
      <form className="calculator" id="kalkulator" onSubmit={submit}>
        <div className="calc-title">
          <div className="calc-heading">
            <span className="calc-emblem"><WalletCards size={22} /></span>
            <div><span className="calc-kicker">TOP UP PAYPAL</span><h2>{tr('Kalkulator Top Up')}</h2></div>
          </div>
          <span className="rate-pill"><span className="live-dot" aria-hidden="true" />1 USD = {rupiah(activeRate)}</span>
        </div>
        <div className="calc-assurances" aria-label={tr('Ringkasan layanan top up')}>
          <span><Zap size={14} />5–15 {tr('menit')}</span>
          <span><LockKeyhole size={14} />{tr('Tanpa kata sandi PayPal')}</span>
        </div>

        <label className="field" htmlFor="usd"><span>{tr('Nominal top up')}</span></label>
        <div className="amount-input">
          <span>$</span>
          <input id="usd" type="number" min="1" max="100000" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} aria-label={tr('Nominal top up USD')} />
          <span>USD</span>
        </div>
        <input className="amount-slider" type="range" min="1" max="500" step="1" value={Math.min(500, Math.max(1, Math.round(usd)))} onChange={(e) => setAmount(e.target.value)} aria-label={tr('Geser nominal USD')} />
        <div className="chip-row" role="group" aria-label={tr('Pilih nominal cepat')}>
          {QUICK_AMOUNTS.map((n) => (
            <button key={n} type="button" className="chip" aria-pressed={usd === n} onClick={() => setAmount(String(n))}>${n}</button>
          ))}
        </div>

        <div className="form-row">
          <label className="field"><span>{tr('Bayar melalui')}</span>
            <select value={method} onChange={(e) => setMethod(e.target.value)}>{METHODS.map((m) => <option key={m} value={m}>{tr(m)}</option>)}</select></label>
          <label className="field"><span>{tr('Email PayPal tujuan')}</span>
            <input type="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" /></label>
        </div>
        <div className="form-row">
          <label className="field"><span>{tr('Nama Anda')}</span>
            <input required minLength={2} maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field"><span>{tr('Nomor WhatsApp')}</span>
            <input required inputMode="tel" pattern="\+?[0-9 \-]{8,20}" autoComplete="tel" placeholder="08xxxxxxxxxx" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} /></label>
        </div>

        <div className="calc-result">
          <div><span>{tr('Total yang Anda bayar')}</span><small>{`$${usd} × ${rupiah(activeRate)}`}</small></div>
          <output aria-live="polite"><span className="sr-only">{rupiah(total)}</span><span aria-hidden="true">{rupiah(Math.round(shownTotal))}</span></output>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        <Button className="order-button" type="submit" size="lg" disabled={busy}>
          {busy ? tr('Menyimpan pesanan…') : tr('Buat pesanan top up')} <ArrowRight />
        </Button>
        <p className="calc-footnote"><ShieldCheck size={13} />{tr('Rate dapat berubah. Admin mengonfirmasi total sebelum Anda membayar.')}</p>
      </form>

      {placed && (
        <div className="modal-backdrop" onClick={() => setPlaced(null)}>
          <div className="order-modal" role="dialog" aria-modal="true" aria-labelledby="order-title" onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="modal-close" aria-label={tr('Tutup ringkasan')} onClick={() => setPlaced(null)}><X /></Button>
            <span className="summary-icon"><Check /></span>
            <span className="eyebrow">{tr('PESANAN TERSIMPAN')}</span>
            <h2 id="order-title">{tr('Simpan ID transaksi Anda.')}</h2>
            <p className="order-code">{placed.id}</p>
            <dl>
              <div><dt>{tr('Layanan')}</dt><dd>{tr(TOPUP_SERVICE)}</dd></div>
              <div><dt>{tr('Nominal top up')}</dt><dd>${placed.usd} USD</dd></div>
              <div><dt>{tr('Bayar melalui')}</dt><dd>{placed.method}</dd></div>
              <div><dt>{tr('Email PayPal tujuan')}</dt><dd>{placed.email}</dd></div>
              <div><dt>{tr('Total bayar')}</dt><dd>{rupiah(placed.total)}</dd></div>
            </dl>
            <Button asChild className="order-button" size="lg">
              <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer"><MessageCircle />{tr('Kirim pesanan ke WhatsApp')} <ArrowRight /></a>
            </Button>
            <Button asChild variant="outline" className="order-button">
              <Link to="/lacak" search={{ id: placed.id }}><Search />{tr('Lacak pesanan ini')}</Link>
            </Button>
          </div>
        </div>
      )}
    </>
  );
          }
