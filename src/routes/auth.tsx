import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Eye, EyeOff, LogIn, Mail, MailCheck, ShieldCheck, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { useAuth } from '@/components/auth-provider';
import { usePreferences } from '@/components/preferences';
import { checkHuman, makeChallenge, type Challenge } from '@/lib/human-check';

export const Route = createFileRoute('/auth')({
  head: () => ({
    meta: [
      { title: 'Masuk Admin — Done Cogel' },
      { name: 'description', content: 'Masuk ke akun Done Cogel untuk melihat riwayat dan status pesanan top up dan convert PayPal Anda.' },
      { property: 'og:title', content: 'Masuk Admin — Done Cogel' },
      { property: 'og:description', content: 'Masuk untuk melihat riwayat dan status pesanan top up saldo PayPal Anda.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'robots', content: 'noindex, follow' },
    ],
  }),
  component: AuthPage,
});

type Mode = 'masuk' | 'daftar' | 'lupa';

const SIGNUP_BENEFITS = ['Riwayat semua pesanan Anda', 'Status pesanan diperbarui otomatis', 'Pesan lebih cepat tanpa mengisi ulang data'];

// Plain-language reasons for the sign-up errors the account service reports.
function signupError(code: string | undefined) {
  if (code === 'user_already_exists' || code === 'email_exists') return 'Email ini sudah terdaftar. Silakan masuk atau gunakan Lupa kata sandi.';
  if (code === 'weak_password') return 'Kata sandi terlalu lemah atau pernah bocor di internet. Gunakan kata sandi lain minimal 8 karakter.';
  if (code === 'email_address_invalid' || code === 'validation_failed') return 'Alamat email tidak valid. Periksa kembali penulisannya.';
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit') return 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.';
  return 'Pendaftaran gagal. Periksa koneksi Anda lalu coba lagi.';
}

function AuthPage() {
  const { tr } = usePreferences();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('masuk');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [ticked, setTicked] = useState(false);
  const [answer, setAnswer] = useState('');
  const [trap, setTrap] = useState('');
  const startedAt = useRef(0);

  // The sum is made in the browser only, so the server-rendered page and the first render match.
  useEffect(() => {
    if (mode !== 'daftar') return;
    setChallenge(makeChallenge()); setTicked(false); setAnswer('');
    startedAt.current = Date.now();
  }, [mode]);

  // After signing in (form or Google), continue to the account page.
  useEffect(() => {
    if (user) void navigate({ to: '/akun', replace: true });
  }, [user, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try {
      if (mode === 'masuk') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) setError(tr('Email atau kata sandi salah, atau email belum dikonfirmasi.'));
      } else if (mode === 'daftar') {
        if (password !== confirm) { setError(tr('Kata sandi dan ulangi kata sandi tidak sama.')); return; }
        const human = checkHuman({ challenge, answer, ticked, trap, elapsedMs: Date.now() - startedAt.current });
        if (human === 'untick') { setError(tr('Centang "Saya bukan robot" terlebih dahulu.')); return; }
        if (human !== 'ok') {
          setChallenge(makeChallenge()); setAnswer('');
          setError(tr(human === 'wrong' ? 'Jawaban verifikasi salah. Coba soal yang baru.' : 'Verifikasi gagal. Tunggu sebentar lalu coba lagi.'));
          return;
        }
        const { data, error: err } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin, data: { full_name: name.trim(), whatsapp: whatsapp.trim() } },
        });
        if (err) { setError(tr(signupError(err.code))); setChallenge(makeChallenge()); setAnswer(''); }
        else if (!data.session) setSentTo(email);
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (err) setError(tr('Tautan tidak dapat dikirim. Coba lagi beberapa saat.'));
        else setNotice(tr('Jika email terdaftar, tautan untuk mengganti kata sandi sudah dikirim.'));
      }
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setError('');
    // Google goes through the Lovable sign-in broker; the direct route has no Google secret.
    const result = await lovable.auth.signInWithOAuth('google', { redirect_uri: `${window.location.origin}/auth` });
    if (result.error) setError(tr('Masuk dengan Google gagal. Coba lagi.'));
  };

  const title = mode === 'masuk' ? 'Masuk ke akun Anda' : mode === 'daftar' ? 'Buat akun baru' : 'Lupa kata sandi';

  if (sentTo) {
    return (
      <main className="site-width auth-shell">
        <div className="panel auth-card auth-done" role="status">
          <span className="bento-icon"><MailCheck size={22} /></span>
          <h1>{tr('Periksa email Anda')}</h1>
          <p className="muted">{tr('Kami mengirim tautan konfirmasi ke')} <strong>{sentTo}</strong>. {tr('Klik tautan itu untuk mengaktifkan akun, lalu masuk. Jika tidak terlihat, periksa folder spam.')}</p>
          <Button type="button" size="lg" onClick={() => { setSentTo(''); setMode('masuk'); setPassword(''); setConfirm(''); }}><LogIn />{tr('Ke halaman masuk')}</Button>
        </div>
      </main>
    );
  }

  return (
    <main className="site-width auth-shell">
      <div className="auth-split">
      <aside className="auth-aside">
        <div className="auth-aside-art" aria-hidden="true"><span>$</span><span>Rp</span><span>$</span></div>
        <span className="hero-badge"><ShieldCheck size={14} />{tr('AKUN DONE COGEL')}</span>
        <h2>{tr('Satu akun untuk semua pesanan PayPal Anda.')}</h2>
        <ul className="auth-benefits">
          {SIGNUP_BENEFITS.map((b) => <li key={b}><Check size={15} aria-hidden="true" />{tr(b)}</li>)}
        </ul>
        <p>{tr('Kami tidak pernah meminta kata sandi atau kode OTP PayPal Anda.')}</p>
      </aside>
      <div className="panel auth-card">
        <h1>{tr(title)}</h1>
        <p className="muted">{tr('Pantau semua pesanan top up dan convert PayPal Anda di satu tempat.')}</p>


        <form className="form-stack" onSubmit={submit}>
          {mode === 'daftar' && (
            <>
              <label className="field"><span>{tr('Nama lengkap')}</span>
                <input required minLength={2} maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label className="field"><span>{tr('Nomor WhatsApp')}</span>
                <input required inputMode="tel" pattern="\+?[0-9 \-]{8,20}" autoComplete="tel" placeholder="08xxxxxxxxxx" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} /></label>
            </>
          )}
          <label className="field"><span>Email</span>
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          {mode !== 'lupa' && (
            <div className="field">
              <label htmlFor="auth-password">{tr('Kata sandi')}</label>
              <div className="password-wrap">
                <input id="auth-password" type={showPassword ? 'text' : 'password'} required minLength={8} autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" aria-label={tr(showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi')} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              {mode === 'daftar' && <small className="field-hint">{tr('Minimal 8 karakter.')}</small>}
            </div>
          )}
          {mode === 'daftar' && (
            <>
              <label className="field"><span>{tr('Ulangi kata sandi')}</span>
                <input type={showPassword ? 'text' : 'password'} required minLength={8} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></label>
              <fieldset className="robot-check">
                <legend>{tr('Verifikasi keamanan')}</legend>
                <label className="robot-tick">
                  <input type="checkbox" checked={ticked} onChange={(e) => setTicked(e.target.checked)} />
                  <span>{tr('Saya bukan robot')}</span>
                </label>
                {ticked && challenge && (
                  <label className="field robot-sum"><span>{tr('Berapa hasil')} {challenge.a} + {challenge.b}?</span>
                    <input inputMode="numeric" autoComplete="off" maxLength={2} value={answer} onChange={(e) => setAnswer(e.target.value)} /></label>
                )}
                <div className="robot-trap" aria-hidden="true">
                  <label>Website<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
                </div>
              </fieldset>
            </>
          )}
          {error && <p className="form-error" role="alert">{error}</p>}
          {notice && <p className="form-notice" role="status">{notice}</p>}
          <Button type="submit" size="lg" disabled={busy}>
            {mode === 'masuk' ? <LogIn /> : mode === 'daftar' ? <UserPlus /> : <Mail />}
            {busy ? tr('Memproses…') : tr(mode === 'masuk' ? 'Masuk' : mode === 'daftar' ? 'Daftar' : 'Kirim tautan')}
          </Button>
        </form>

        {mode !== 'lupa' && (
          <>
            <div className="divider"><span>{tr('atau')}</span></div>
            <Button type="button" variant="outline" size="lg" onClick={google} className="w-full">{tr('Lanjutkan dengan Google')}</Button>
          </>
        )}

        <p className="auth-foot">
          {mode === 'lupa'
            ? <button type="button" className="text-link" onClick={() => { setMode('masuk'); setNotice(''); setError(''); }}>{tr('Kembali ke halaman masuk')}</button>
            : <button type="button" className="text-link" onClick={() => { setMode('lupa'); setNotice(''); setError(''); }}>{tr('Lupa kata sandi?')}</button>}
          <Link to="/lacak" className="text-link">{tr('Lacak pesanan tanpa akun')}</Link>
        </p>
      </div>
      </div>
    </main>
  );
}
