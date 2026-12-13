import { useEffect, useState } from 'react';
import { Check, Pause, Play, ShieldCheck, Smartphone, Wallet } from 'lucide-react';
import { usePreferences } from '@/components/preferences';
import { rupiah } from '@/lib/paypal';
import { useRates } from '@/lib/rates';

const STEPS = [
  { t: 'Masukkan nominal top up', d: 'Hitung total pembayaran di kalkulator dengan rate Rp 18.500 per USD.', icon: Smartphone },
  { t: 'Konfirmasi dengan admin', d: 'Kirim detail pesanan via WhatsApp. Admin mengonfirmasi pesanan dan tujuan pembayaran.', icon: ShieldCheck },
  { t: 'Saldo PayPal masuk', d: 'Setelah pembayaran tervalidasi, saldo dikirim ke email PayPal Anda.', icon: Wallet },
] as const;

const EXAMPLE_USD = 10;

// An animated walk-through of a top up: Rupiah goes in, the admin checks it, PayPal balance comes out.
// It starts by itself unless the visitor prefers reduced motion, and the button stops it.
export function TopupFlow() {
  const { tr } = usePreferences();
  const rates = useRates();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 3800);
    return () => clearInterval(timer);
  }, [playing]);

  const choose = (i: number) => { setStep(i); setPlaying(false); };

  return (
    <section className="section site-width" aria-labelledby="flow-title">
      <div className="section-heading section-heading-row">
        <div>
          <span className="eyebrow">{tr('CARA TOP UP')}</span>
          <h2 id="flow-title">{tr('Tiga langkah, beres.')}</h2>
        </div>
        <button type="button" className="flow-toggle" onClick={() => setPlaying((p) => !p)}>
          {playing ? <Pause size={15} /> : <Play size={15} />}{tr(playing ? 'Jeda animasi' : 'Putar animasi')}
        </button>
      </div>

      <div className="flow-grid">
        <div className={`flow-stage flow-at-${step}${playing ? ' flow-playing' : ''}`} aria-hidden="true">
          <div className="flow-node flow-node-pay">
            <span className="flow-node-label">{tr('Anda bayar')}</span>
            <strong>{rupiah(EXAMPLE_USD * rates.topup_rate)}</strong>
            <span className="flow-chips"><i>DANA</i><i>BCA</i><i>GoPay</i></span>
          </div>
          <div className="flow-track"><span /><span /><span /></div>
          <div className="flow-node flow-node-check">
            <span className="flow-ring"><Check size={26} /></span>
            <span className="flow-node-label">{tr('Admin memvalidasi')}</span>
          </div>
          <div className="flow-track"><span /><span /><span /></div>
          <div className="flow-node flow-node-paypal">
            <span className="flow-node-label">{tr('Saldo PayPal Anda')}</span>
            <strong>+${EXAMPLE_USD}.00</strong>
            <span className="flow-bar"><b /></span>
          </div>
        </div>

        <ol className="flow-steps">
          {STEPS.map((s, i) => (
            <li key={s.t}>
              <button type="button" className="flow-step" aria-current={step === i ? 'step' : undefined} onClick={() => choose(i)}>
                <span className="step-number">{i + 1}</span>
                <span><strong>{tr(s.t)}</strong><span>{tr(s.d)}</span></span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
