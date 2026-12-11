import { createFileRoute } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { MessageSquarePlus, Send, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/components/site';
import { useAuth } from '@/components/auth-provider';
import { usePreferences } from '@/components/preferences';
import { supabase } from '@/integrations/supabase/client';
import { pageMetadata } from '@/lib/metadata';
import { approvedReviewsQuery, reviewStatsQuery, timeAgo } from '@/lib/reviews';
import { TELEGRAM_URL } from '@/lib/paypal';

export const Route = createFileRoute('/ulasan')({
  head: () => pageMetadata('Ulasan Jasa Top Up Saldo PayPal', 'Ulasan pelanggan jasa top up saldo PayPal Done Cogel, ditampilkan setelah diperiksa admin.', '/ulasan'),
  component: UlasanPage,
});

export function Stars({ rating, size = 15 }: { rating: number; size?: number }) {
  return (
    <span className="stars" role="img" aria-label={`${rating} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={size} className={n <= Math.round(rating) ? 'star-on' : 'star-off'} />)}
    </span>
  );
}

function UlasanPage() {
  const { tr } = usePreferences();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const reviews = useQuery(approvedReviewsQuery);
  const stats = useQuery(reviewStatsQuery);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [method, setMethod] = useState('DANA');
  const [comment, setComment] = useState('');

  const send = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('not signed in');
      const { error } = await supabase.from('reviews').insert({ user_id: user.id, name: name.trim(), rating, payment_method: method, comment: comment.trim() });
      if (error) throw error;
    },
    onSuccess: () => { setComment(''); setOpen(false); void queryClient.invalidateQueries({ queryKey: ['reviews'] }); },
  });

  const submit = (e: FormEvent) => { e.preventDefault(); send.mutate(); };
  const total = stats.data?.total ?? 0;

  return (
    <main className="site-width section reviews-page">
      <PageHeading eyebrow="KEPUASAN PELANGGAN" title="Ulasan & Testimoni" description="Pengalaman pelanggan dalam menggunakan jasa top up saldo PayPal kami." />

      <div className="panel review-summary">
        <div>
          {total > 0 ? (
            <>
              <strong className="review-score">{stats.data?.average.toFixed(1)}</strong>
              <Stars rating={stats.data?.average ?? 0} size={18} />
              <p className="muted">{total} {tr('ulasan pelanggan')}</p>
            </>
          ) : (
            <p className="muted">{tr('Belum ada ulasan yang ditampilkan. Jadilah yang pertama setelah top up Anda selesai.')}</p>
          )}
        </div>
        <div className="review-summary-actions">
          {user ? (
            <Button onClick={() => setOpen((v) => !v)}><MessageSquarePlus />{tr(open ? 'Tutup formulir' : 'Tulis ulasan')}</Button>
          ) : null}
          <Button asChild variant="outline"><a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer"><Send />{tr('Bukti transaksi di Telegram')}</a></Button>
        </div>
      </div>

      {send.isSuccess && <p className="form-notice" role="status">{tr('Terima kasih. Ulasan Anda tampil setelah diperiksa admin.')}</p>}

      {open && user && (
        <form className="panel form-stack" onSubmit={submit}>
          <h2>{tr('Tulis ulasan Anda')}</h2>
          <div className="form-row">
            <label className="field"><span>{tr('Nama yang ditampilkan')}</span>
              <input required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label className="field"><span>{tr('Bintang')}</span>
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} {tr('bintang')}</option>)}</select></label>
            <label className="field"><span>{tr('Bayar melalui')}</span>
              <select value={method} onChange={(e) => setMethod(e.target.value)}>{['DANA', 'OVO', 'GoPay', 'ShopeePay', 'BCA', 'Mandiri', 'BNI', 'BRI', 'Bank lainnya'].map((m) => <option key={m}>{m}</option>)}</select></label>
          </div>
          <label className="field"><span>{tr('Isi ulasan')}</span>
            <textarea required minLength={5} maxLength={600} rows={4} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
          {send.isError && <p className="form-error" role="alert">{tr('Ulasan tidak terkirim. Coba lagi.')}</p>}
          <Button type="submit" disabled={send.isPending}>{tr('Kirim ulasan')}</Button>
        </form>
      )}

      {reviews.isPending && <p className="muted">{tr('Memuat ulasan…')}</p>}
      {reviews.isError && <p className="form-error" role="alert">{tr('Ulasan tidak dapat dimuat.')}</p>}
      <ul className="review-grid">
        {reviews.data?.map((r) => (
          <li key={r.id} className="panel review-card">
            <Stars rating={r.rating} />
            <p>“{r.comment}”</p>
            <footer><strong>{r.name}</strong><span className="muted">{r.payment_method ? `${r.payment_method} · ` : ''}{timeAgo(r.created_at)}</span></footer>
          </li>
        ))}
      </ul>
    </main>
  );
}
