import { createFileRoute, redirect } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { Check, MessageCircle, Plus, Save, Search, Star, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { StatusBadge } from '@/components/order-progress';
import { ORDER_STATUSES, formatDate, type OrderStatus } from '@/lib/orders';
import { CONVERT_SERVICE, CONVERT_THRESHOLD_USD, rupiah } from '@/lib/paypal';
import { useRates } from '@/lib/rates';

export const Route = createFileRoute('/_authenticated/admin')({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (data !== true) throw redirect({ to: '/akun' });
  },
  head: () => ({
    meta: [
      { title: 'Panel Admin — DC CONVERT' },
      { name: 'description', content: 'Kelola pesanan top up, convert, rate layanan, dan ulasan pelanggan.' },
      { property: 'og:title', content: 'Panel Admin — DC CONVERT' },
      { property: 'og:description', content: 'Kelola pesanan top up, convert, rate layanan, dan ulasan pelanggan.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: AdminPage,
});

type StatusFilter = OrderStatus | 'Semua';

function AdminPage() {
  const [tab, setTab] = useState<'pesanan' | 'rate' | 'ulasan'>('pesanan');
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel(`admin-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'transactions' }, () => void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] }))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'transactions' }, () => void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] }))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reviews' }, () => void queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] }))
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [queryClient]);

  return (
    <main className="site-width section admin-page">
      <div className="page-heading">
        <span className="eyebrow">PANEL ADMIN</span>
        <h1>Kelola pesanan, rate, dan ulasan</h1>
        <p>Pesanan baru muncul otomatis. Ubah status atau isi rate pesanan convert mulai $100 di sini.</p>
      </div>
      <div className="segmented" role="tablist" aria-label="Bagian panel admin">
        <button type="button" role="tab" aria-selected={tab === 'pesanan'} onClick={() => setTab('pesanan')}>Pesanan</button>
        <button type="button" role="tab" aria-selected={tab === 'rate'} onClick={() => setTab('rate')}>Pengaturan Rate</button>
        <button type="button" role="tab" aria-selected={tab === 'ulasan'} onClick={() => setTab('ulasan')}>Ulasan</button>
      </div>
      {tab === 'pesanan' ? <OrdersTab /> : tab === 'rate' ? <RatesTab /> : <ReviewsTab />}
    </main>
  );
}

function OrdersTab() {
  const queryClient = useQueryClient();
  const rates = useRates();
  const [filter, setFilter] = useState<StatusFilter>('Menunggu Pembayaran');
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState('');

  const orders = useQuery({
    queryKey: ['admin', 'orders', filter, applied],
    queryFn: async () => {
      let q = supabase.from('transactions').select('*').order('created_at', { ascending: false }).limit(100);
      if (applied) q = q.or(`id.ilike.%${applied}%,whatsapp.ilike.%${applied}%,paypal_email.ilike.%${applied}%`);
      else if (filter !== 'Semua') q = q.eq('status', filter);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });

  const update = useMutation({
    mutationFn: async (input: { id: string; status?: OrderStatus; admin_note?: string; rate_idr?: number; total_idr?: number }) => {
      const { id, ...changes } = input;
      const { error } = await supabase.from('transactions').update(changes).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] }),
  });

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    setApplied(search.trim().replace(/[%,()]/g, ''));
  };

  return (
    <section aria-label="Pesanan">
      <div className="admin-toolbar">
        <div className="chip-row">
          {(['Menunggu Pembayaran', 'Memvalidasi Pembayaran', 'Selesai', 'Dibatalkan', 'Semua'] as const).map((s) => (
            <button key={s} type="button" className="chip" aria-pressed={!applied && filter === s} onClick={() => { setFilter(s); setApplied(''); setSearch(''); }}>{s}</button>
          ))}
        </div>
        <form className="admin-search" onSubmit={submitSearch}>
          <input aria-label="Cari pesanan" placeholder="Cari ID, WhatsApp, atau email PayPal" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button type="submit" size="sm"><Search />Cari</Button>
        </form>
      </div>

      {orders.isPending && <p className="muted">Memuat pesanan…</p>}
      {orders.isError && <p className="form-error" role="alert">Pesanan tidak dapat dimuat.</p>}
      {update.isError && <p className="form-error" role="alert">Perubahan tidak tersimpan. Coba lagi.</p>}
      {orders.data?.length === 0 && <p className="muted">Tidak ada pesanan pada daftar ini.</p>}

      <ul className="admin-list">
        {orders.data?.map((o) => {
          const isConvert = o.service === CONVERT_SERVICE;
          const amountUsd = Number(o.amount_usd);
          const isLargeConvert = isConvert && amountUsd >= CONVERT_THRESHOLD_USD;
          const expectedRate = isConvert ? (isLargeConvert ? rates.convert_rate_large : rates.convert_rate_small) : rates.topup_rate;
          const rateMismatch = expectedRate !== null && o.rate_idr > 0 && o.rate_idr !== expectedRate;

          return (
            <li key={o.id} className="panel">
              <div className="order-row">
                <div>
                  <span className="article-topic">{o.service || 'Top Up Saldo PayPal'}</span>
                  <div><strong className="order-id">{o.id}</strong></div>
                </div>
                <StatusBadge status={o.status} />
              </div>
              <dl className="admin-facts">
                <div><dt>Pelanggan</dt><dd>{o.customer_name}</dd></div>
                <div><dt>WhatsApp</dt><dd>{o.whatsapp}</dd></div>
                <div><dt>{isConvert ? 'Email PayPal pengirim' : 'Email PayPal tujuan'}</dt><dd>{o.paypal_email}</dd></div>
                <div>
                  <dt>{isConvert ? 'Cairkan ke' : 'Bayar melalui'}</dt>
                  <dd>{o.payment_method}{isConvert && o.payout_account ? ` — ${o.payout_account}` : ''}</dd>
                </div>
                <div><dt>Nominal</dt><dd>${amountUsd} USD</dd></div>
                <div>
                  <dt>{isConvert ? 'Dicairkan' : 'Total bayar'}</dt>
                  <dd>{Number(o.total_idr) > 0 ? rupiah(Number(o.total_idr)) : <em className="rate-warning">Belum diisi admin</em>}</dd>
                </div>
                <div>
                  <dt>Rate</dt>
                  <dd>
                    {o.rate_idr > 0 ? rupiah(o.rate_idr) : <em className="rate-warning">Menunggu konfirmasi admin</em>}
                    {rateMismatch && <em className="rate-warning"> (bukan rate saat ini)</em>}
                  </dd>
                </div>
                <div><dt>Dibuat</dt><dd>{formatDate(o.created_at)}</dd></div>
              </dl>

              {isConvert && (
                <ConvertRateForm
                  id={o.id}
                  amountUsd={amountUsd}
                  currentRate={o.rate_idr}
                  disabled={update.isPending}
                  onSave={(rate_idr, total_idr) => update.mutate({ id: o.id, rate_idr, total_idr })}
                />
              )}

              <NoteForm id={o.id} note={o.admin_note} onSave={(admin_note) => update.mutate({ id: o.id, admin_note })} />
              <div className="admin-actions">
                {o.status === 'Menunggu Pembayaran' && (
                  <Button size="sm" disabled={update.isPending} onClick={() => update.mutate({ id: o.id, status: 'Memvalidasi Pembayaran' })}>
                    <Check />{isConvert ? 'Saldo PayPal diterima' : 'Pembayaran diterima'}
                  </Button>
                )}
                {o.status !== 'Selesai' && o.status !== 'Dibatalkan' && (
                  <Button size="sm" variant="outline" disabled={update.isPending} onClick={() => update.mutate({ id: o.id, status: 'Selesai' })}>
                    <Check />{isConvert ? 'Rupiah terkirim, selesai' : 'Saldo terkirim, selesai'}
                  </Button>
                )}
                {o.status !== 'Dibatalkan' && o.status !== 'Selesai' && (
                  <Button size="sm" variant="ghost" disabled={update.isPending} onClick={() => update.mutate({ id: o.id, status: 'Dibatalkan' })}>
                    <X />Batalkan
                  </Button>
                )}
                <label className="status-select">
                  <span>Status</span>
                  <select value={o.status} disabled={update.isPending} onChange={(e) => update.mutate({ id: o.id, status: e.target.value as OrderStatus })}>
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <Button asChild size="sm" variant="ghost">
                  <a
                    href={`https://wa.me/${o.whatsapp.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(`Halo ${o.customer_name}, ini admin DC CONVERT mengenai pesanan ${isConvert ? 'convert' : 'top up'} ${o.id}.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle />Chat pelanggan
                  </a>
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ConvertRateForm({
  id,
  amountUsd,
  currentRate,
  disabled,
  onSave,
}: {
  id: string;
  amountUsd: number;
  currentRate: number;
  disabled: boolean;
  onSave: (rateIdr: number, totalIdr: number) => void;
}) {
  const [rate, setRate] = useState(currentRate > 0 ? String(currentRate) : '');
  useEffect(() => setRate(currentRate > 0 ? String(currentRate) : ''), [currentRate]);

  const numericRate = Number(rate);
  const valid = Number.isFinite(numericRate) && numericRate > 0 && numericRate !== currentRate;

  return (
    <form
      className="note-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!Number.isFinite(numericRate) || numericRate <= 0) return;
        const roundedRate = Math.round(numericRate);
        onSave(roundedRate, Math.round(amountUsd * roundedRate));
      }}
    >
      <input
        type="number"
        min="1000"
        step="100"
        aria-label={`Rate convert untuk pesanan ${id}`}
        placeholder="Isi rate convert per USD (mis. 14500)"
        value={rate}
        onChange={(e) => setRate(e.target.value)}
      />
      <Button type="submit" size="sm" variant="outline" disabled={disabled || !valid}>
        <Save />Simpan rate ({Number.isFinite(numericRate) && numericRate > 0 ? rupiah(Math.round(amountUsd * numericRate)) : '—'})
      </Button>
    </form>
  );
}

function RatesTab() {
  const queryClient = useQueryClient();
  const rates = useRates();
  const [topup, setTopup] = useState(String(rates.topup_rate));
  const [convertSmall, setConvertSmall] = useState(String(rates.convert_rate_small));
  const [convertLarge, setConvertLarge] = useState(rates.convert_rate_large ? String(rates.convert_rate_large) : '');

  useEffect(() => {
    setTopup(String(rates.topup_rate));
    setConvertSmall(String(rates.convert_rate_small));
    setConvertLarge(rates.convert_rate_large ? String(rates.convert_rate_large) : '');
  }, [rates.topup_rate, rates.convert_rate_small, rates.convert_rate_large]);

  const save = useMutation({
    mutationFn: async () => {
      const topupRate = Math.round(Number(topup));
      const smallRate = Math.round(Number(convertSmall));
      const largeRate = convertLarge.trim() ? Math.round(Number(convertLarge)) : null;
      if (topupRate <= 0 || smallRate <= 0 || (largeRate !== null && largeRate <= 0)) {
        throw new Error('Rate tidak valid');
      }
      const { error } = await supabase
        .from('settings')
        .update({
          topup_rate: topupRate,
          convert_rate_small: smallRate,
          convert_rate_large: largeRate,
          updated_at: new Date().toISOString(),
        })
        .eq('id', true);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings', 'rates'] }),
  });

  return (
    <section aria-label="Pengaturan Rate">
      <form className="panel form-stack" onSubmit={(e) => { e.preventDefault(); save.mutate(); }}>
        <h2>Rate Layanan Aktif</h2>
        <p className="muted">Perubahan rate langsung berlaku pada kalkulator Top Up dan Convert di website.</p>
        <div className="form-row">
          <label className="field">
            <span>Rate Top Up (Rp / USD)</span>
            <input type="number" min="1000" step="100" required value={topup} onChange={(e) => setTopup(e.target.value)} />
          </label>
          <label className="field">
            <span>Rate Convert &lt; ${CONVERT_THRESHOLD_USD} (Rp / USD)</span>
            <input type="number" min="1000" step="100" required value={convertSmall} onChange={(e) => setConvertSmall(e.target.value)} />
          </label>
          <label className="field">
            <span>Rate Convert ≥ ${CONVERT_THRESHOLD_USD} (kosongkan = konfirmasi admin)</span>
            <input type="number" min="1000" step="100" placeholder="Dikonfirmasi admin" value={convertLarge} onChange={(e) => setConvertLarge(e.target.value)} />
          </label>
        </div>
        {save.isError && <p className="form-error" role="alert">Rate tidak tersimpan. Pastikan izin admin pada tabel settings sudah aktif di Lovable Cloud.</p>}
        {save.isSuccess && <p className="form-notice" role="status">Rate layanan berhasil diperbarui.</p>}
        <Button type="submit" disabled={save.isPending}><Save />Simpan pengaturan rate</Button>
      </form>
    </section>
  );
}

function NoteForm({ id, note, onSave }: { id: string; note: string; onSave: (note: string) => void }) {
  const [value, setValue] = useState(note);
  useEffect(() => setValue(note), [note]);
  return (
    <form className="note-form" onSubmit={(e) => { e.preventDefault(); onSave(value.trim()); }}>
      <input aria-label={`Catatan untuk pelanggan pesanan ${id}`} maxLength={300} placeholder="Catatan untuk pelanggan (terlihat di halaman lacak)" value={value} onChange={(e) => setValue(e.target.value)} />
      <Button type="submit" size="sm" variant="outline" disabled={value.trim() === note}>Simpan catatan</Button>
    </form>
  );
}

function ReviewsTab() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [method, setMethod] = useState('');
  const [comment, setComment] = useState('');

  const reviews = useQuery({
    queryKey: ['admin', 'reviews'],
    queryFn: async () => {
      const { data, error } = await supabase.from('reviews').select('*').order('created_at', { ascending: false }).limit(200);
      if (error) throw error;
      return data;
    },
  });

  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['admin', 'reviews'] }),
    queryClient.invalidateQueries({ queryKey: ['reviews'] }),
  ]);

  const setStatus = useMutation({
    mutationFn: async (input: { id: string; status: 'approved' | 'rejected' }) => {
      const { error } = await supabase.from('reviews').update({ status: input.status }).eq('id', input.id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('reviews').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });
  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('reviews').insert({ name: name.trim(), rating, payment_method: method.trim(), comment: comment.trim(), status: 'approved' });
      if (error) throw error;
    },
    onSuccess: async () => { setName(''); setComment(''); setMethod(''); await refresh(); },
  });

  const pending = reviews.data?.filter((r) => r.status === 'pending') ?? [];
  const others = reviews.data?.filter((r) => r.status !== 'pending') ?? [];

  return (
    <section aria-label="Ulasan" className="admin-reviews">
      <form className="panel form-stack" onSubmit={(e) => { e.preventDefault(); add.mutate(); }}>
        <h2>Tambah ulasan asli pelanggan</h2>
        <p className="muted">Masukkan ulasan yang benar-benar diberikan pelanggan, misalnya dari chat WhatsApp atau Telegram. Ulasan langsung tampil di website.</p>
        <div className="form-row">
          <label className="field"><span>Nama pelanggan</span><input required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field"><span>Bintang</span>
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} bintang</option>)}</select></label>
          <label className="field"><span>Bayar melalui (opsional)</span><input maxLength={40} placeholder="DANA, BCA, …" value={method} onChange={(e) => setMethod(e.target.value)} /></label>
        </div>
        <label className="field"><span>Isi ulasan</span><textarea required minLength={5} maxLength={600} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
        {add.isError && <p className="form-error" role="alert">Ulasan tidak tersimpan. Periksa isian lalu coba lagi.</p>}
        <Button type="submit" disabled={add.isPending}><Plus />Tambah ulasan</Button>
      </form>

      <h2>Menunggu persetujuan ({pending.length})</h2>
      {reviews.isPending && <p className="muted">Memuat ulasan…</p>}
      {reviews.isError && <p className="form-error" role="alert">Ulasan tidak dapat dimuat.</p>}
      {reviews.data && pending.length === 0 && <p className="muted">Tidak ada ulasan yang menunggu.</p>}
      <ul className="admin-list">
        {pending.map((r) => (
          <li key={r.id} className="panel">
            <ReviewBody name={r.name} rating={r.rating} method={r.payment_method} comment={r.comment} date={r.created_at} />
            <div className="admin-actions">
              <Button size="sm" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: r.id, status: 'approved' })}><Check />Setujui</Button>
              <Button size="sm" variant="outline" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: r.id, status: 'rejected' })}><X />Tolak</Button>
            </div>
          </li>
        ))}
      </ul>

      <h2>Ulasan lain ({others.length})</h2>
      <ul className="admin-list">
        {others.map((r) => (
          <li key={r.id} className="panel">
            <ReviewBody name={r.name} rating={r.rating} method={r.payment_method} comment={r.comment} date={r.created_at} />
            <div className="admin-actions">
              <span className={`status-badge ${r.status === 'approved' ? 'status-done' : 'status-cancelled'}`}>{r.status === 'approved' ? 'Tampil' : 'Ditolak'}</span>
              {r.status === 'rejected' && <Button size="sm" variant="outline" onClick={() => setStatus.mutate({ id: r.id, status: 'approved' })}><Check />Tampilkan</Button>}
              {r.status === 'approved' && <Button size="sm" variant="outline" onClick={() => setStatus.mutate({ id: r.id, status: 'rejected' })}><X />Sembunyikan</Button>}
              <Button size="sm" variant="ghost" disabled={remove.isPending} onClick={() => { if (window.confirm('Hapus ulasan ini?')) remove.mutate(r.id); }}><Trash2 />Hapus</Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReviewBody({ name, rating, method, comment, date }: { name: string; rating: number; method: string; comment: string; date: string }) {
  return (
    <div>
      <div className="stars" aria-label={`${rating} dari 5 bintang`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={14} className={n <= rating ? 'star-on' : 'star-off'} />)}</div>
      <strong>{name}</strong>{method && <span className="muted"> · {method}</span>} <span className="muted">· {formatDate(date)}</span>
      <p>{comment}</p>
    </div>
  );
}
