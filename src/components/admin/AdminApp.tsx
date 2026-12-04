import type React from 'react';
import { useEffect, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Download, ExternalLink, Inbox, LoaderCircle, Lock, LogOut, Megaphone, RotateCcw, TriangleAlert, Users } from 'lucide-react';
import { GoogleG } from '../BrandIcons';
import { getSupabase } from '@/lib/supabase';
import { exportDemoData, mode, resetDemoData } from '@/lib/store';
import AnnouncementsAdmin from './AnnouncementsAdmin';
import TeachersAdmin from './TeachersAdmin';
import ReviewsAdmin from './ReviewsAdmin';
import MessagesAdmin from './MessagesAdmin';
import { Field, ToastProvider, useToast } from './ui';

type Tab = 'duyurular' | 'kadro' | 'yorumlar' | 'mesajlar';
const tabs: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'duyurular', label: 'Duyurular', icon: Megaphone },
  { id: 'kadro', label: 'Eğitim Kadrosu', icon: Users },
  { id: 'yorumlar', label: 'Google Yorumları', icon: GoogleTabIcon },
  { id: 'mesajlar', label: 'Mesajlar', icon: Inbox },
];
function GoogleTabIcon(props: { className?: string }) {
  return <GoogleG className={props.className} />;
}

function Mark() {
  return (
    <svg viewBox="0 0 70 64" className="h-9 w-10" aria-hidden="true">
      <g stroke="#FFF8EC" strokeWidth="2.2" strokeLinejoin="round">
        <rect x="4" y="12" width="25" height="25" rx="6" fill="#14213D" />
        <rect x="29" y="12" width="25" height="25" rx="6" fill="#1F4FD1" />
        <rect x="4" y="37" width="25" height="25" rx="6" fill="#E8483A" />
        <rect x="29" y="37" width="25" height="25" rx="6" fill="#FFC83D" />
        <circle cx="29" cy="24.5" r="5.5" fill="#14213D" />
        <circle cx="41.5" cy="37" r="5.5" fill="#1F4FD1" />
        <circle cx="16.5" cy="37" r="5.5" fill="#E8483A" />
        <circle cx="29" cy="49.5" r="5.5" fill="#FFC83D" />
      </g>
    </svg>
  );
}

/* ───────── Giriş ───────── */

function Login({ recovery }: { recovery: boolean }) {
  const sb = getSupabase()!;
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (recovery) {
        const { error } = await sb.auth.updateUser({ password });
        if (error) throw error;
        toast('ok', 'Yeni şifreniz kaydedildi.');
        window.location.hash = '';
        window.location.reload();
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw new Error(error.message === 'Invalid login credentials' ? 'E-posta ya da şifre hatalı.' : error.message);
      }
    } catch (err) {
      toast('error', (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function forgot() {
    if (!email) return toast('error', 'Önce e-posta adresinizi yazın.');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/yonetim` });
    if (error) toast('error', error.message);
    else toast('ok', 'Şifre sıfırlama bağlantısı e-postanıza gönderildi.');
  }

  return (
    <main className="grid-paper grid min-h-dvh place-items-center px-4 py-10">
      <form onSubmit={onSubmit} className="sticker grid w-full max-w-md gap-5 p-8">
        <div className="flex items-center gap-3">
          <Mark />
          <div>
            <p className="font-display text-xl leading-none font-extrabold">ÇOKLU ZEKA</p>
            <p className="text-sm font-bold text-muted">Yönetim Paneli</p>
          </div>
        </div>
        <h1 className="text-3xl font-extrabold">{recovery ? 'Yeni şifre belirleyin' : 'Giriş yapın'}</h1>
        {!recovery && (
          <Field label="E-posta" htmlFor="l-email">
            <input id="l-email" type="email" autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
        )}
        <Field label={recovery ? 'Yeni şifre' : 'Şifre'} htmlFor="l-pass">
          <input
            id="l-pass"
            type="password"
            autoComplete={recovery ? 'new-password' : 'current-password'}
            minLength={recovery ? 8 : undefined}
            className="field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>
        <button type="submit" className="btn btn-primary w-full" disabled={busy}>
          {busy ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Lock className="h-5 w-5" aria-hidden="true" />}
          {recovery ? 'Şifreyi kaydet' : 'Giriş yap'}
        </button>
        {!recovery && (
          <button type="button" onClick={forgot} className="cursor-pointer justify-self-center text-sm font-bold text-brand underline underline-offset-2">
            Şifremi unuttum
          </button>
        )}
      </form>
    </main>
  );
}

/* ───────── Panel ───────── */

function Panel({ session, onSignOut }: { session: Session | null; onSignOut?: () => void }) {
  const [tab, setTab] = useState<Tab>('duyurular');
  const [unread, setUnread] = useState(0);
  const toast = useToast();

  useEffect(() => {
    const h = window.location.hash.slice(1) as Tab;
    if (tabs.some((t) => t.id === h)) setTab(h);
  }, []);
  const go = (t: Tab) => {
    setTab(t);
    history.replaceState(null, '', `#${t}`);
  };

  function download() {
    const blob = new Blob([JSON.stringify(exportDemoData(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'coklu-zeka-veriler.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="min-h-dvh bg-cream">
      <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="/yonetim" className="flex items-center gap-2.5">
            <Mark />
            <span className="leading-none">
              <span className="block font-display text-lg font-extrabold">ÇOKLU ZEKA</span>
              <span className="text-xs font-bold text-muted">Yönetim Paneli</span>
            </span>
          </a>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" className="btn btn-paper !min-h-10 !px-3 !text-sm">
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> <span className="max-sm:hidden">Siteyi gör</span>
            </a>
            {onSignOut && (
              <button type="button" className="btn btn-paper !min-h-10 !px-3 !text-sm" onClick={onSignOut} aria-label="Çıkış yap">
                <LogOut className="h-4 w-4" aria-hidden="true" /> <span className="max-sm:hidden">Çıkış</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {mode === 'demo' && (
        <div className="border-b-2 border-ink bg-sun-soft">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <p className="flex items-start gap-2 text-sm font-semibold">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Demo modu: Supabase henüz bağlı değil. Değişiklikler yalnızca bu tarayıcıda saklanır ve sitede yalnızca bu tarayıcıda görünür.
            </p>
            <div className="flex gap-2">
              <button type="button" className="btn btn-paper !min-h-9 !px-3 !text-sm" onClick={download}>
                <Download className="h-4 w-4" aria-hidden="true" /> Verileri indir
              </button>
              <button
                type="button"
                className="btn btn-paper !min-h-9 !px-3 !text-sm"
                onClick={() => {
                  if (window.confirm('Demo verileri başlangıç haline dönsün mü?')) {
                    resetDemoData();
                    toast('ok', 'Demo verileri sıfırlandı.');
                    setTimeout(() => window.location.reload(), 400);
                  }
                }}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Sıfırla
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[14rem_1fr] lg:py-10">
        <nav aria-label="Yönetim bölümleri" className="no-scrollbar -mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
          <ul className="flex gap-2 lg:sticky lg:top-24 lg:flex-col">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => go(t.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-2xl border-2 px-4 font-display text-[1.02rem] font-bold whitespace-nowrap transition-colors ${
                      active ? 'border-ink bg-brand text-white shadow-[3px_3px_0_0_#14213D]' : 'border-transparent hover:bg-paper'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {t.label}
                    {t.id === 'mesajlar' && unread > 0 && (
                      <span className="ml-auto rounded-full border-2 border-ink bg-sun px-2 text-xs text-ink">{unread}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {session?.user.email && <p className="mt-6 hidden truncate px-2 text-xs text-muted lg:block">{session.user.email}</p>}
        </nav>

        <div className="min-w-0">
          {tab === 'duyurular' && <AnnouncementsAdmin />}
          {tab === 'kadro' && <TeachersAdmin />}
          {tab === 'yorumlar' && <ReviewsAdmin />}
          {tab === 'mesajlar' && <MessagesAdmin onUnread={setUnread} />}
        </div>
      </div>
    </div>
  );
}

function Gate() {
  const sb = getSupabase();
  const [session, setSession] = useState<Session | null>(null);
  const [state, setState] = useState<'loading' | 'out' | 'in' | 'denied' | 'recovery'>(sb ? 'loading' : 'in');

  useEffect(() => {
    if (!sb) return;
    const check = async (s: Session | null) => {
      setSession(s);
      if (!s) return setState('out');
      const { data, error } = await sb.rpc('is_admin');
      setState(!error && data === true ? 'in' : 'denied');
    };
    sb.auth.getSession().then(({ data }) => check(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') return setState('recovery');
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') check(s);
    });
    return () => sub.subscription.unsubscribe();
  }, [sb]);

  const signOut = sb ? () => sb.auth.signOut() : undefined;

  if (state === 'loading')
    return (
      <div className="grid min-h-dvh place-items-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-brand" aria-label="Yükleniyor" />
      </div>
    );
  if (state === 'out' || state === 'recovery') return <Login recovery={state === 'recovery'} />;
  if (state === 'denied')
    return (
      <main className="grid min-h-dvh place-items-center px-4">
        <div className="sticker grid max-w-md gap-4 p-8 text-center">
          <h1 className="text-3xl font-extrabold">Yetkiniz yok</h1>
          <p className="text-muted">
            {session?.user.email} hesabı yönetici listesinde değil. Supabase'deki <code>admins</code> tablosuna eklenmesi gerekiyor.
          </p>
          <button type="button" className="btn btn-paper justify-self-center" onClick={signOut}>
            Çıkış yap
          </button>
        </div>
      </main>
    );
  return <Panel session={session} onSignOut={signOut} />;
}

export default function AdminApp() {
  return (
    <ToastProvider>
      <Gate />
    </ToastProvider>
  );
}
