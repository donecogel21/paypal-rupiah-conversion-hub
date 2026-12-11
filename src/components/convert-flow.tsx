import { useEffect, useState } from 'react';
import { Check, MessageCircle, Pause, Play, Send, ShieldCheck, Users, Wallet } from 'lucide-react';
import { usePreferences } from '@/components/preferences';
import { rupiah } from '@/lib/paypal';
import { useRates } from '@/lib/rates';

const STEPS = [
  {
    t: 'Isi kalkulator & konfirmasi admin',
    d: 'Masukkan nominal USD dan rekening/e-wallet tujuan, lalu kirim pesanan ke WhatsApp untuk konfirmasi rate dan email PayPal admin.',
    icon: MessageCircle,
  },
  {
    t: 'Wajib pilih Teman & Keluarga (Friends & Family)',
    d: 'Saat kirim saldo di PayPal, wajib pilih "Untuk teman dan keluarga / Friends & Family" (bukan Barang & Jasa) agar tidak terkena hold 21 hari.',
    icon: Users,
  },
  {
    t: 'Kirim bukti & admin memvalidasi',
    d: 'Kirim tangkapan layar bukti kirim PayPal ke WhatsApp admin. Admin mengecek saldo yang sudah masuk.',
    icon: ShieldCheck,
  },
  {
    t: 'Rupiah cair ke bank atau e-wallet',
    d: 'Setelah tervalidasi, Rupiah ditransfer ke BCA, Mandiri, BNI, BRI, DANA, OVO, GoPay, atau ShopeePay dalam 5–15 menit.',
    icon: Wallet,
  },
] as const;

const EXAMPLE_USD = 50;

export function ConvertFlow() {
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

  const choose = (i: number) => {
    setStep(i);
    setPlaying(false);
  };

  // Map 4 interactive steps onto the 3-node animated stage.
  const visualStage = step <= 1 ? 0 : step === 2 ? 1 : 2;
  const exampleIdr = EXAMPLE_USD * rates.convert_rate_small;

  return (
    <section className="section site-width" aria-labelledby="convert-flow-title">
      <div className="section-heading section-heading-row">
        <div>
          <span className="eyebrow">{tr('CARA CONVERT PAYPAL')}</span>
          <h2 id="convert-flow-title">{tr('Wajib kirim lewat Teman & Keluarga.')}</h2>
          <p>{tr('Ikuti 4 langkah ini supaya saldo langsung diterima tanpa tertahan 21 hari.')}</p>
        </div>
        <button type="button" className="flow-toggle" onClick={() => setPlaying((p) => !p)}>
          {playing ? <Pause size={15} /> : <Play size={15} />}
          {tr(playing ? 'Jeda animasi' : 'Putar animasi')}
        </button>
      </div>

      <div className="flow-grid">
        <div className={`flow-stage flow-at-${visualStage}${playing ? ' flow-playing' : ''}`} aria-hidden="true">
          <div className="flow-node flow-node-pay">
            <span className="flow-node-label">{tr('Anda kirim PayPal')}</span>
            <strong>-${EXAMPLE_USD}.00</strong>
            <span className="flow-chips">
              <i><Send size={10} /> {tr('Teman & Keluarga')}</i>
            </span>
          </div>
          <div className="flow-track"><span /><span /><span /></div>
          <div className="flow-node flow-node-check">
            <span className="flow-ring"><Check size={26} /></span>
            <span className="flow-node-label">{tr('Admin memvalidasi')}</span>
          </div>
          <div className="flow-track"><span /><span /><span /></div>
          <div className="flow-node flow-node-paypal">
            <span className="flow-node-label">{tr('Rupiah masuk')}</span>
            <strong>+{rupiah(exampleIdr)}</strong>
            <span className="flow-chips"><i>BCA</i><i>DANA</i><i>GoPay</i></span>
            <span className="flow-bar"><b /></span>
          </div>
        </div>

        <ol className="flow-steps">
          {STEPS.map((s, i) => (
            <li key={s.t}>
              <button
                type="button"
                className="flow-step"
                aria-current={step === i ? 'step' : undefined}
                onClick={() => choose(i)}
              >
                <span className="step-number">{i + 1}</span>
                <span>
                  <strong>{tr(s.t)}</strong>
                  <span>{tr(s.d)}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
