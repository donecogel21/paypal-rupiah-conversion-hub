import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, MessageCircle, RefreshCw, Search, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/components/site';
import { OrderProgress, StatusBadge } from '@/components/order-progress';
import { usePreferences } from '@/components/preferences';
import { pageMetadata } from '@/lib/metadata';
import { formatDate, isFinalStatus, lastOrder, trackOrderQuery } from '@/lib/orders';
import { CONVERT_SERVICE, rupiah, whatsappUrl } from '@/lib/paypal';

export const Route = createFileRoute('/lacak')({
  validateSearch: (s: Record<string, unknown>): { id?: string } => {
    const id = s['id'];
    return typeof id === 'string' && /^[A-Za-z0-9-]{4,20}$/.test(id) ? { id: id.toUpperCase() } : {};
  },
  head: () => pageMetadata('Lacak Pesanan PayPal (Live)', 'Cek status pesanan top up dan convert saldo PayPal Anda secara langsung dengan ID transaksi.', '/lacak'),
  component: LacakPage,
});

function LacakPage() {
  const { tr } = usePreferences();
  const { id } = Route.useSearch();
  const navigate = useNavigate({ from: '/lacak' });
  const [input, setInput] = useState(id ?? '');
  const [recent, setRecent] = useState('');

  useEffect(() => { setRecent(lastOrder()); }, []);
  useEffect(() => { setInput(id ?? ''); }, [id]);

  const order = useQuery({
    ...trackOrderQuery(id ?? ''),
    enabled: Boolean(id),
    refetchInterval: (q) => (q.state.data && !isFinalStatus(q.state.data.status) ? 10_000 : false),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = input.trim().toUpperCase();
    if (value) void navigate({ search: { id: value } });
  };

  const data = order.data;
  const isConvert = data?.service === CONVERT_SERVICE;

  return (
    <main className="site-width section track-page">
      <PageHeading eyebrow="STATUS PESANAN LANGSUNG" title="Lacak Pesanan Anda" description="Masukkan ID transaksi untuk memeriksa status validasi pembayaran dan proses pesanan PayPal Anda secara live." />

      <form className="track-form" onSubmit={submit}>
        <Search size={18} aria-hidden="true" />
        <input aria-label={tr('ID transaksi')} required value={input} onChange={(e) => setInput(e.target.value)} placeholder={tr('Contoh: TC-1A2B3C4D')} />
        <Button type="submit" size="lg">{tr('Lacak')}</Button>
      </form>
      {!id && recent && (
        <p className="track-recent">{tr('Pesanan terakhir di perangkat ini')}:{' '}
          <button type="button" className="text-link" onClick={() => void navigate({ search: { id: recent } })}>{recent}</button>
        </p>
      )}

      {id && order.isPending && <p className="muted track-state">{tr('Mencari pesanan…')}</p>}
      {id && order.isError && <p className="form-error track-state" role="alert">{tr('Status tidak dapat dimuat. Coba lagi beberapa saat.')}</p>}
      {id && order.isSuccess && !data && (
        <div className="panel track-empty">
          <SearchX size={30} />
          <h2>{tr('ID transaksi tidak ditemukan')}</h2>
          <p className="muted">{tr('Periksa kembali ID Anda, atau hubungi admin bila pesanan baru saja dibuat.')}</p>
        </div>
      )}

      {data && (
        <article className="panel track-result" aria-live="polite">
          <div className="order-row">
            <div>
              <span className="muted">{tr(data.service || 'Top Up Saldo PayPal')}</span>
              <h2 className="order-id">{data.id}</h2>
            </div>
            <StatusBadge status={data.status} />
          </div>
          <dl className="admin-facts">
            <div><dt>{tr('Nominal')}</dt><dd>${Number(data.amount_usd)} USD</dd></div>
            <div><dt>{tr(isConvert ? 'Anda menerima' : 'Total bayar')}</dt><dd>{Number(data.total_idr) > 0 ? rupiah(Number(data.total_idr)) : tr('Dikonfirmasi admin')}</dd></div>
            <div><dt>{tr(isConvert ? 'Cairkan ke' : 'Bayar melalui')}</dt><dd>{data.payment_method}</dd></div>
            <div><dt>{tr(isConvert ? 'Email PayPal pengirim' : 'Email PayPal tujuan')}</dt><dd>{data.paypal_email_masked}</dd></div>
            <div><dt>{tr('Dibuat')}</dt><dd>{formatDate(data.created_at)}</dd></div>
            <div><dt>{tr('Diperbarui')}</dt><dd>{formatDate(data.updated_at)}</dd></div>
          </dl>
          {data.admin_note && <p className="order-note">{tr('Catatan admin')}: {data.admin_note}</p>}
          <OrderProgress status={data.status} isConvert={isConvert} />
          <div className="track-actions">
            <Button asChild>
              <a href={whatsappUrl(`Halo Admin Done Cogel, saya ingin menanyakan status pesanan ID: ${data.id}`)} target="_blank" rel="noopener noreferrer">
                <MessageCircle />{tr('Hubungi admin via WhatsApp')}<ArrowRight />
              </a>
            </Button>
            <Button variant="outline" disabled={order.isFetching} onClick={() => void order.refetch()}><RefreshCw />{tr('Perbarui status')}</Button>
          </div>
          {!isFinalStatus(data.status) && (
            <p className="muted track-auto">
              <span className="live-dot" style={{ display: 'inline-block', marginRight: '8px' }} aria-hidden="true" />
              {tr('Live: halaman ini memeriksa status terbaru secara otomatis setiap 10 detik.')}
            </p>
          )}
        </article>
      )}
    </main>
  );
}
