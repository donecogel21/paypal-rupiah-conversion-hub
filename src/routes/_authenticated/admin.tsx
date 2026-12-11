import { createFileRoute, redirect } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { Check, MessageCircle, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { StatusBadge } from '@/components/order-progress';
import { ORDER_STATUSES, formatDate, type OrderStatus } from '@/lib/orders';
import { rupiah, TOPUP_RATE } from '@/lib/paypal';

export const Route = createFileRoute('/_authenticated/admin')({
  // Page access only; the database itself refuses every admin action from a non-admin account.
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (data !== true) throw redirect({ to: '/akun' });
  },
  head: () => ({
    meta: [
      { title: 'Panel Admin — Done Cogel' },
      { name: 'description', content: 'Kelola pesanan top up dan ulasan pelanggan.' },
      { property: 'og:title', content: 'Panel Admin — Done Cogel' },
      { property: 'og:description', content: 'Kelola pesanan top up dan ulasan pelanggan.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: AdminPage,
});

type StatusFilter = OrderStatus | 'Semua';

function AdminPage() {
  const [tab, setTab] = useState<'pesanan' | 'ulasan'>('pesanan');
  const queryClient = useQueryClient();

  // New orders and reviews reach the panel as they happen.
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
        <h1>Kelola pesanan dan ulasan</h1>
        <p>Pesanan baru muncul otomatis. Ubah status setelah pembayaran Anda periksa.</p>
      </div>
      <div className="segmented" role="tablist" aria-label="Bagian panel admin">
        <button type="button" role="tab" aria-selected={tab === 'pesanan'} onClick={() => setTab('pesanan')}>Pesanan</button>
        <button type="button" role="tab" aria-selected={tab === 'ulasan'} onClick={() => setTab('ulasan')}>Ulasan</button>
      </div>
      {tab === 'pesanan' ? <OrdersTab /> : <ReviewsTab />}
    </main>
  );
}

function OrdersTab() {
  const queryClient = useQueryClient();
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
    mutationFn: async (input: { id: string; status?: OrderStatus; admin_note?: string }) => {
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
        {orders.data?.map((o) => (
          <li key={o.id} className="panel">
            <div className="order-row">
              <strong className="order-id">{o.id}</strong>
              <StatusBadge status={o.status} />
            </div>
            <dl className="admin-facts">
              <div><dt>Pelanggan</dt><dd>{o.customer_name}</dd></div>
              <div><dt>WhatsApp</dt><dd>{o.whatsapp}</dd></div>
              <div><dt>Email PayPal</dt><dd>{o.paypal_email}</dd></div>
              <div><dt>Bayar melalui</dt><dd>{o.payment_method}</dd></div>
              <div><dt>Nominal</dt><dd>${Number(o.amount_usd)} USD</dd></div>
              <div><dt>Total</dt><dd>{rupiah(Number(o.total_idr))}</dd></div>
              <div><dt>Rate</dt><dd>{rupiah(o.rate_idr)}{o.rate_idr !== TOPUP_RATE && <em className="rate-warning"> (bukan rate saat ini)</em>}</dd></div>
              <div><dt>Dibuat</dt><dd>{formatDate(o.created_at)}</dd></div>
            </dl>
            <NoteForm id={o.id} note={o.admin_note} onSave={(admin_note) => update.mutate({ id: o.id, admin_note })} />
            <div className="admin-actions">
              {o.status === 'Menunggu Pembayaran' && <Button size="sm" disabled={update.isPending} onClick={() => update.mutate({ id: o.id, status: 'Memvalidasi Pembayaran' })}><Check />Pembayaran diterima</Button>}
              {o.status !== 'Selesai' && o.status !== 'Dibatalkan' && <Button size="sm" variant="outline" disabled={update.isPending} onClick={() => update.mutate({ id: o.id, status: 'Selesai' })}><Check />Saldo terkirim, selesai</Button>}
              {o.status !== 'Dibatalkan' && o.status !== 'Selesai' && <Button size="sm" variant="ghost" disabled={update.isPending} onClick={() => update.mutate({ id: o.id, status: 'Dibatalkan' })}><X />Batalkan</Button>}
              <label className="status-select">
                <span>Status</span>
                <select value={o.status} disabled={update.isPending} onChange={(e) => update.mutate({ id: o.id, status: e.target.value as OrderStatus })}>
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <Button asChild size="sm" variant="ghost">
                <a href={`https://wa.me/${o.whatsapp.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(`Halo ${o.customer_name}, ini admin Done Cogel mengenai pesanan top up ${o.id}.`)}`} target="_blank" rel="noopener noreferrer"><MessageCircle />Chat pelanggan</a>
              </Button>
            </div>
          </li>
        ))}
      </ul>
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
