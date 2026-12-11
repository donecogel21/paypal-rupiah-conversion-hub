import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type PublicReview = { id: string; name: string; rating: number; payment_method: string; comment: string; created_at: string };

export const approvedReviewsQuery = queryOptions({
  queryKey: ['reviews', 'approved'],
  queryFn: async (): Promise<PublicReview[]> => {
    const { data, error } = await supabase
      .from('reviews')
      .select('id, name, rating, payment_method, comment, created_at')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .limit(60);
    if (error) throw error;
    return data;
  },
  staleTime: 60_000,
});

export const reviewStatsQuery = queryOptions({
  queryKey: ['reviews', 'stats'],
  queryFn: async () => {
    const { data, error } = await supabase.rpc('review_stats');
    if (error) throw error;
    const row = data[0];
    return { total: Number(row?.total ?? 0), average: Number(row?.average ?? 0) };
  },
  staleTime: 60_000,
});

export function timeAgo(iso: string) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return 'Baru saja';
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
