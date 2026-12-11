import { Check, X } from 'lucide-react';
import { ORDER_STEPS, completedSteps } from '@/lib/orders';
import { usePreferences } from '@/components/preferences';

const CONVERT_STEPS = [
  { title: 'Pesanan tercatat', text: 'ID transaksi dibuat dan pesanan masuk ke admin.' },
  { title: 'Menunggu saldo PayPal', text: 'Kirim saldo via Teman & Keluarga (Friends & Family) setelah rate dikonfirmasi admin.' },
  { title: 'Memvalidasi saldo masuk', text: 'Admin memeriksa saldo PayPal yang Anda kirim.' },
  { title: 'Convert selesai', text: 'Rupiah ditransfer ke rekening bank atau e-wallet tujuan Anda.' },
] as const;

export function StatusBadge({ status }: { status: string }) {
  const { tr } = usePreferences();
  const tone = status === 'Selesai' ? 'done' : status === 'Dibatalkan' ? 'cancelled' : status === 'Memvalidasi Pembayaran' ? 'checking' : 'waiting';
  return <span className={`status-badge status-${tone}`}>{tr(status)}</span>;
}

export function OrderProgress({ status, isConvert = false }: { status: string; isConvert?: boolean }) {
  const { tr } = usePreferences();
  if (status === 'Dibatalkan') {
    return <p className="form-error"><X size={16} /> {tr('Pesanan ini dibatalkan. Hubungi admin bila Anda sudah bertransaksi.')}</p>;
  }
  const done = completedSteps(status);
  const steps = isConvert ? CONVERT_STEPS : ORDER_STEPS;
  return (
    <ol className="progress-steps">
      {steps.map((step, i) => {
        const state = i < done ? 'done' : i === done ? 'current' : 'todo';
        return (
          <li key={step.title} className={`progress-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="progress-dot">{state === 'done' ? <Check size={14} /> : i + 1}</span>
            <div><strong>{tr(step.title)}</strong><p>{tr(step.text)}</p></div>
          </li>
        );
      })}
    </ol>
  );
}
