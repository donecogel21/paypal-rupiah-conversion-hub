import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const ORDER_STATUSES = ['Menunggu Pembayaran', 'Memvalidasi Pembayaran', 'Selesai', 'Dibatalkan'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STEPS = [
  { title: 'Pesanan tercatat', text: 'ID transaksi dibuat dan pesanan masuk ke admin.' },
  { title: 'Menunggu pembayaran', text: 'Bayar sesuai total yang dikonfirmasi admin, lalu kirim bukti bayar.' },
  { title: 'Memvalidasi pembayaran', text: 'Admin mencocokkan pembayaran dengan pesanan Anda.' },
  { title: 'Top up selesai', text: 'Saldo dikirim ke email PayPal tujuan.' },
] as const;

/** How many of the four steps are done for a status; a cancelled order has none. */
export function completedSteps(status: string): number {
  if (status === 'Selesai') return 4;
  if (status === 'Memvalidasi Pembayaran') return 2;
  if (status === 'Menunggu Pembayaran') return 1;
  return 0;
}

export const isFinalStatus = (status: string) => status === 'Selesai' || status === 'Dibatalkan';

const LAST_ORDER_KEY = 'tc-last-order';
export function rememberOrder(id: string) {
  try { localStorage.setItem(LAST_ORDER_KEY, id); } catch { /* storage unavailable */ }
}
export function lastOrder(): string {
  try { return localStorage.getItem(LAST_ORDER_KEY) ?? ''; } catch { return ''; }
}

export const trackOrderQuery = (id: string) =>
  queryOptions({
    queryKey: ['track-order', id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('track_order', { p_id: id });
      if (error) throw error;
      return data[0] ?? null;
    },
    staleTime: 10_000,
  });

export const myOrdersQuery = (userId: string) =>
  queryOptions({
    queryKey: ['my-orders', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('transactions')
        .select('id, service, status, amount_usd, rate_idr, total_idr, payment_method, payout_account, paypal_email, admin_note, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
    staleTime: 30_000,
  });

export const myProfileQuery = (userId: string) =>
  queryOptions({
    queryKey: ['my-profile', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('full_name, whatsapp').eq('id', userId).maybeSingle();
      if (error) throw error;
      return data ?? { full_name: '', whatsapp: '' };
    },
    staleTime: 60_000,
  });

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
