import { useEffect, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowDownUp, ArrowRight, Check, LockKeyhole, MessageCircle, Search, ShieldCheck, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth-provider';
import { usePreferences } from '@/components/preferences';
import { myProfileQuery, rememberOrder } from '@/lib/orders';
import { CONVERT_SERVICE, CONVERT_THRESHOLD_USD, rupiah, whatsappUrl } from '@/lib/paypal';
import { useRates } from '@/lib/rates';
import { useCountUp } from '@/components/motion';

const METHODS = ['DANA', 'OVO', 'GoPay', 'ShopeePay', 'BCA', 'Mandiri', 'BNI', 'BRI', 'Bank lainnya'];
const QUICK_AMOUNTS = [25, 50, 100, 250, 500];

type Placed = { id: string; usd: number; rate: number | null; total: number | null; method: string; account: string; email: string };

export function ConvertCalculator() {
  const { tr } = usePreferences();
  const { user } = useAuth();
  const rates = useRates();
  const profile = useQuery({ ...myProfileQuery(user?.id ?? ''), enabled: Boolean(user) });
  const [amount, setAmount] = useState('100');
  const [method, setMethod] = useState('DANA');
  const [account, setAccount] = useState('');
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
  const rate = usd >= CONVERT_THRESHOLD_USD ? rates.convert_rate_large : rates.convert_rate_small;
  const total = rate === null ? null : Math.max(0, usd) * rate;
  const shownTotal = useCountUp(total ?? 0);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    const { data, error: err } = await supabase.rpc('create_convert_order', {
      p_name: name, p_whatsapp: whatsapp, p_paypal_email: email, p_payout_method: method, p_payout_account: account, p_amount_usd: usd, p_rate_idr: rate ?? 0,
    });
    setBusy(false);
    if (err || !data) { setError(tr('Pesanan tidak tersimpan. Periksa isian Anda lalu coba lagi.')); return; }
    rememberOrder(data);
    setPlaced({ id: data, usd, rate, total, method, account, email });
  };

  const message = placed
    ? `Halo Admin DC CONVERT, saya ingin konfirmasi pesanan.\nID Transaksi: ${placed.id}\nLayanan: ${CONVERT_SERVICE}\nNominal: $${placed.usd} USD\nMetode kirim PayPal: Teman & Keluarga (Friends & Family)\nRate: ${placed.rate === null ? 'mohon dikonfirmasi' : `${rupiah(placed.rate)} per USD`}\nSaya menerima: ${placed.total === null ? 'mohon dikonfirmasi' : rupiah(placed.total)}\nCairkan ke: ${placed.method} ${placed.account}\nEmail PayPal pengirim: ${placed.email}\nMohon info alamat PayPal tujuan, terima kasih.`
    : '';

  return (
    <>
      <form className="calculator calculator-flat" id="kalkulator-convert" onSubmit={submit}>
        <div className="calc-title">
          <div className="calc-heading">
            <span className="calc-emblem"><ArrowDownUp size={22} /></span>
            <div><span className="calc-kicker">CONVERT PAYPAL</span><h2>{tr('Kalkulator Convert')}</h2></div>
          </div>
          <span className="rate-pill"><span className="live-dot" aria-hidden="true" />{rate === null ? tr('Dikonfirmasi admin') : `1 USD = ${rupiah(rate)}`}</span>
        </div>
        <div className="calc-assurances" aria-label={tr('Ringkasan layanan convert')}>
          <span><Zap size={14} />5–15 {tr('menit')}</span>
          <span><LockKeyhole size={14} />{tr('Wajib Teman & Keluarga (F&F)')}</span>
        </div>
        <dl className="rate-tiers">
          <div data-active={usd < CONVERT_THRESHOLD_USD}><dt>{tr('Di bawah')} ${CONVERT_THRESHOLD_USD}</dt><dd>{rupiah(rates.convert_rate_small)}</dd></div>
          <div data-active={usd >= CONVERT_THRESHOLD_USD}><dt>{tr('Mulai')} ${CONVERT_THRESHOLD_USD}</dt><dd>{rates.convert_rate_large === null ? tr('Dikonfirmasi admin') : rupiah(rates.convert_rate_large)}</dd></div>
        </dl>

        <label className="field" htmlFor="convert-usd"><span>{tr('Saldo PayPal yang di-convert')}</span></label>
        <div className="amount-input">
          <span>$</span>
          <input id="convert-usd" type="number" min="1" max="100000" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} aria-label={tr('Nominal convert USD')} />
          <span>USD</span>
        </div>
        <input className="amount-slider" type="range" min="1" max="1000" step="1" value={Math.min(1000, Math.max(1, Math.round(usd)))} onChange={(e) => setAmount(e.target.value)} aria-label={tr('Geser nominal USD')} />
        <div className="chip-row" role="group" aria-label={tr('Pilih nominal cepat')}>
          {QUICK_AMOUNTS.map((n) => (
            <button key={n} type="button" className="chip" aria-pressed={usd === n} onClick={() => setAmount(String(n))}>${n}</button>
          ))}
        </div>

        <div className="form-row">
          <label className="field"><span>{tr('Cairkan ke')}</span>
            <select value={method} onChange={(e) => setMethod(e.target.value)}>{METHODS.map((m) => <option key={m} value={m}>{tr(m)}</option>)}</select></label>
          <label className="field"><span>{tr('Nomor rekening / e-wallet')}</span>
            <input required inputMode="numeric" pattern="[0-9 \-]{5,30}" maxLength={30} value={account} onChange={(e) => setAccount(e.target.value)} /></label>
        </div>
        <label className="field"><span>{tr('Email PayPal pengirim')}</span>
          <input type="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" /></label>
        <div className="form-row">
          <label className="field"><span>{tr('Nama Anda')}</span>
            <input required minLength={2} maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field"><span>{tr('Nomor WhatsApp')}</span>
            <input required inputMode="tel" pattern="\+?[0-9 \-]{8,20}" autoComplete="tel" placeholder="08xxxxxxxxxx" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} /></label>
        </div>

        <div className="calc-result">
          <div><span>{tr('Rupiah yang Anda terima')}</span><small>{rate === null ? 'USD → IDR' : `$${usd} × ${rupiah(rate)}`}</small></div>
          <output aria-live="polite">{total === null ? tr('Dikonfirmasi admin') : <><span className="sr-only">{rupiah(total)}</span><span aria-hidden="true">{rupiah(Math.round(shownTotal))}</span></>}</output>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        <Button className="order-button" type="submit" size="lg" disabled={busy}>
          {busy ? tr('Menyimpan pesanan…') : tr('Buat pesanan convert')} <ArrowRight />
        </Button>
        <p className="calc-footnote">
          <ShieldCheck size={13} />
          {tr('Wajib kirim saldo lewat Teman & Keluarga (Friends & Family) setelah admin mengonfirmasi rate dan alamat PayPal tujuan.')}
        </p>
      </form>

      {placed && (
        <div className="modal-backdrop" onClick={() => setPlaced(null)}>
          <div className="order-modal" role="dialog" aria-modal="true" aria-labelledby="convert-order-title" onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="modal-close" aria-label={tr('Tutup ringkasan')} onClick={() => setPlaced(null)}><X /></Button>
            <span className="summary-icon"><Check /></span>
            <span className="eyebrow">{tr('PESANAN TERSIMPAN')}</span>
            <h2 id="convert-order-title">{tr('Simpan ID transaksi Anda.')}</h2>
            <p className="order-code">{placed.id}</p>
            <dl>
              <div><dt>{tr('Layanan')}</dt><dd>{tr(CONVERT_SERVICE)}</dd></div>
              <div><dt>{tr('Nominal')}</dt><dd>${placed.usd} USD</dd></div>
              <div><dt>{tr('Metode kirim PayPal')}</dt><dd>{tr('Wajib Teman & Keluarga (F&F)')}</dd></div>
              <div><dt>{tr('Cairkan ke')}</dt><dd>{placed.method} {placed.account}</dd></div>
              <div><dt>{tr('Anda menerima')}</dt><dd>{placed.total === null ? tr('Dikonfirmasi admin') : rupiah(placed.total)}</dd></div>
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
