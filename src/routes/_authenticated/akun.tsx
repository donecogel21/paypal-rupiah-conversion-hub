import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { LogOut, Save, ShieldCheck, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth-provider';
import { usePreferences } from '@/components/preferences';
import { StatusBadge } from '@/components/order-progress';
import { formatDate, myOrdersQuery, myProfileQuery } from '@/lib/orders';
import { CONVERT_SERVICE, rupiah } from '@/lib/paypal';

export const Route = createFileRoute('/_authenticated/akun')({
  head: () => ({
    meta: [
      { title: 'Akun Saya — DC CONVERT' },
      { name: 'description', content: 'Riwayat pesanan top up saldo PayPal dan data akun Anda.' },
      { property: 'og:title', content: 'Akun Saya — DC CONVERT' },
      { property: 'og:description', content: 'Riwayat pesanan top up saldo PayPal dan data akun Anda.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { tr } = usePreferences();
  const { userId, email } = Route.useRouteContext();
  const { isAdmin, signOut } = useAuth();
  const queryClient = useQueryClient();
  const orders = useQuery(myOrdersQuery(userId));
  const profile = useQuery(myProfileQuery(userId));
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  useEffect(() => {
    if (profile.data) { setName(profile.data.full_name); setWhatsapp(profile.data.whatsapp); }
  }, [profile.data]);

  // Status changes made by the admin appear here without a reload.
  useEffect(() => {
    const channel = supabase
      .channel(`my-orders-${userId}-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'transactions', filter: `user_id=eq.${userId}` }, () => {
        void queryClient.invalidateQueries({ queryKey: ['my-orders', userId] });
      })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [queryClient, userId]);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('profiles').upsert({ id: userId, full_name: name.trim(), whatsapp: whatsapp.trim() });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-profile', userId] }),
  });

  const submit = (e: FormEvent) => { e.preventDefault(); save.mutate(); };

  return (
    <main className="site-width section account-page">
      <div className="page-heading">
        <span className="eyebrow">{tr('AKUN SAYA')}</span>
        <h1>{tr('Halo')}{name ? `, ${name}` : ''}</h1>
        <p>{email}</p>
      </div>

      <div className="account-grid">
        <section className="panel" aria-labelledby="orders-title">
          <div className="panel-head">
            <h2 id="orders-title">{tr('Riwayat pesanan')}</h2>
            <Button asChild size="sm"><Link to="/" hash="kalkulator"><Wallet />{tr('Top up baru')}</Link></Button>
          </div>
          {orders.isPending && <p className="muted">{tr('Memuat pesanan…')}</p>}
          {orders.isError && <p className="form-error" role="alert">{tr('Pesanan tidak dapat dimuat. Muat ulang halaman.')}</p>}
          {orders.data?.length === 0 && <p className="muted">{tr('Belum ada pesanan. Pesanan yang dibuat saat Anda masuk akan muncul di sini.')}</p>}
          <ul className="order-list">
            {orders.data?.map((o) => {
              const isConvert = o.service === CONVERT_SERVICE;
              return (
                <li key={o.id}>
                  <div className="order-row">
                    <div>
                      <span className="article-topic">{tr(o.service || 'Top Up Saldo PayPal')}</span>
                      <div><Link to="/lacak" search={{ id: o.id }} className="order-id">{o.id}</Link></div>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>
                  <div className="order-meta">
                    <span>
                      ${Number(o.amount_usd)} USD ·{' '}
                      {Number(o.total_idr) > 0 ? rupiah(Number(o.total_idr)) : tr('Dikonfirmasi admin')}
                    </span>
                    <span>
                      {isConvert
                        ? `${o.paypal_email} → ${o.payment_method}${o.payout_account ? ` ${o.payout_account}` : ''}`
                        : `${o.payment_method} → ${o.paypal_email}`}
                    </span>
                    <span>{formatDate(o.created_at)}</span>
                  </div>
                  {o.admin_note && <p className="order-note">{tr('Catatan admin')}: {o.admin_note}</p>}
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="panel" aria-labelledby="profile-title">
          <h2 id="profile-title">{tr('Data akun')}</h2>
          <form className="form-stack" onSubmit={submit}>
            <label className="field"><span>{tr('Nama lengkap')}</span>
              <input required minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label className="field"><span>{tr('Nomor WhatsApp')}</span>
              <input required inputMode="tel" pattern="\+?[0-9 \-]{8,20}" maxLength={30} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} /></label>
            {save.isError && <p className="form-error" role="alert">{tr('Data tidak tersimpan. Coba lagi.')}</p>}
            {save.isSuccess && <p className="form-notice" role="status">{tr('Data akun tersimpan.')}</p>}
            <Button type="submit" disabled={save.isPending}><Save />{tr('Simpan')}</Button>
          </form>
          <div className="account-actions">
            {isAdmin && <Button asChild variant="outline"><Link to="/admin"><ShieldCheck />{tr('Panel admin')}</Link></Button>}
            <Button variant="ghost" onClick={() => void signOut()}><LogOut />{tr('Keluar')}</Button>
          </div>
        </aside>
      </div>
    </main>
  );
          }
