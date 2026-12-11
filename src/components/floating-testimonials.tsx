import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation } from '@tanstack/react-router';
import { Pause, Play, Star, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { approvedReviewsQuery, timeAgo } from '@/lib/reviews';
import { usePreferences } from '@/components/preferences';

const HIDDEN_PATHS = ['/admin', '/auth', '/akun', '/reset-password'];

// A small card in the corner that cycles through approved customer reviews and shows
// a newly approved one as soon as the admin publishes it.
export function FloatingTestimonials() {
  const { tr } = usePreferences();
  const queryClient = useQueryClient();
  const { pathname } = useLocation();
  const [mounted, setMounted] = useState(false);
  const [closed, setClosed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useState(0);
  const reviews = useQuery({ ...approvedReviewsQuery, enabled: mounted });
  const list = reviews.data ?? [];

  useEffect(() => {
    setMounted(true);
    try { setClosed(sessionStorage.getItem('tc-testimonials-closed') === '1'); } catch { /* storage unavailable */ }
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    const refresh = () => {
      setIndex(0);
      void queryClient.invalidateQueries({ queryKey: ['reviews'] });
    };
    const channel = supabase
      .channel(`reviews-live-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reviews' }, refresh)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'reviews' }, refresh)
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [queryClient]);

  useEffect(() => {
    if (!playing || list.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % list.length), 7000);
    return () => clearInterval(timer);
  }, [playing, list.length]);

  const review = list[index % Math.max(list.length, 1)];
  if (!mounted || closed || !review || HIDDEN_PATHS.some((p) => pathname.startsWith(p))) return null;

  const close = () => {
    setClosed(true);
    try { sessionStorage.setItem('tc-testimonials-closed', '1'); } catch { /* storage unavailable */ }
  };

  return (
    <aside className="floating-review" aria-label={tr('Ulasan pelanggan terbaru')}>
      <div className="floating-review-body" key={review.id}>
        <div className="floating-review-top">
          <span className="live-dot" aria-hidden="true" />
          <span className="stars" role="img" aria-label={`${review.rating} dari 5 bintang`}>
            {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={12} className={n <= review.rating ? 'star-on' : 'star-off'} />)}
          </span>
          <span className="muted">{timeAgo(review.created_at)}</span>
        </div>
        <p>“{review.comment.length > 110 ? `${review.comment.slice(0, 110)}…` : review.comment}”</p>
        <strong>{review.name}</strong>{review.payment_method && <span className="muted"> · {review.payment_method}</span>}
      </div>
      <div className="floating-review-controls">
        {list.length > 1 && (
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={tr(playing ? 'Jeda ulasan' : 'Putar ulasan')}>
            {playing ? <Pause size={14} /> : <Play size={14} />}
          </button>
        )}
        <button type="button" onClick={close} aria-label={tr('Tutup ulasan')}><X size={14} /></button>
      </div>
    </aside>
  );
}
