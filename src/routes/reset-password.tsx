import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth-provider';
import { usePreferences } from '@/components/preferences';

export const Route = createFileRoute('/reset-password')({
  head: () => ({
    meta: [
      { title: 'Ganti Kata Sandi — Done Cogel' },
      { name: 'description', content: 'Buat kata sandi baru untuk akun Done Cogel Anda.' },
      { property: 'og:title', content: 'Ganti Kata Sandi — Done Cogel' },
      { property: 'og:description', content: 'Buat kata sandi baru untuk akun Done Cogel Anda.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  const { tr } = usePreferences();
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (window.location.hash.includes('type=recovery')) setRecovery(true);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) setError(tr('Kata sandi tidak dapat diganti. Minta tautan baru lalu coba lagi.'));
    else void navigate({ to: '/akun', replace: true });
  };

  const canReset = ready && user && recovery;

  return (
    <main className="site-width auth-shell">
      <div className="panel auth-card">
        <span className="eyebrow">{tr('AKUN DONE COGEL')}</span>
        <h1>{tr('Buat kata sandi baru')}</h1>
        {canReset ? (
          <form className="form-stack" onSubmit={submit}>
            <label className="field"><span>{tr('Kata sandi baru')}</span>
              <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <Button type="submit" size="lg" disabled={busy}><KeyRound />{busy ? tr('Memproses…') : tr('Simpan kata sandi')}</Button>
          </form>
        ) : (
          <>
            <p className="muted">{tr('Buka halaman ini dari tautan di email Anda. Jika tautan sudah kedaluwarsa, minta tautan baru.')}</p>
            <Link to="/auth" className="text-link">{tr('Kembali ke halaman masuk')}</Link>
          </>
        )}
      </div>
    </main>
  );
}
