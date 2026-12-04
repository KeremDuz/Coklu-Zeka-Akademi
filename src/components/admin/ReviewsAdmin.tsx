import { useEffect, useState } from 'react';
import { Eye, EyeOff, RefreshCw, Star } from 'lucide-react';
import { GoogleG } from '../BrandIcons';
import { getSupabase } from '@/lib/supabase';
import { localHiddenReviews, mode, setReviewHidden } from '@/lib/store';
import { manualSummary, mergeReviews } from '@/lib/reviews';
import type { Review, ReviewsPayload } from '@/lib/types';
import { Empty, fmtDate, useToast } from './ui';

type Row = Review & { is_hidden: boolean };

export default function ReviewsAdmin() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [stats, setStats] = useState<Partial<ReviewsPayload>>({});
  const [syncing, setSyncing] = useState(false);
  const toast = useToast();

  async function load() {
    try {
      if (mode === 'supabase') {
        const sb = getSupabase()!;
        const [{ data, error }, { data: s }] = await Promise.all([
          sb.from('google_reviews').select('*').order('published_at', { ascending: false, nullsFirst: false }),
          sb.from('site_settings').select('value').eq('key', 'google_review_stats').maybeSingle(),
        ]);
        if (error) throw error;
        setRows((data ?? []) as Row[]);
        setStats((s?.value ?? {}) as Partial<ReviewsPayload>);
      } else {
        let payload: Partial<ReviewsPayload> = { ...manualSummary, reviews: [] };
        try {
          const res = await fetch('/api/reviews');
          if (res.ok) payload = (await res.json()) as ReviewsPayload;
        } catch {
          // API yoksa yalnızca elle aktarılan yorumlar listelenir
        }
        const hidden = new Set(localHiddenReviews());
        setRows(mergeReviews(payload.reviews ?? []).map((r) => ({ ...r, is_hidden: hidden.has(r.id) })));
        setStats({ ...payload, rating: payload.rating ?? manualSummary.rating, total: payload.total ?? manualSummary.total });
      }
    } catch (err) {
      setRows([]);
      toast('error', `Yorumlar alınamadı: ${(err as Error).message}`);
    }
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function sync() {
    const sb = getSupabase();
    if (!sb) return;
    setSyncing(true);
    try {
      const { data } = await sb.auth.getSession();
      const res = await fetch('/api/reviews/sync', {
        method: 'POST',
        headers: { authorization: `Bearer ${data.session?.access_token ?? ''}` },
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; count?: number; error?: string };
      if (!res.ok || !body.ok) throw new Error(body.error || `HTTP ${res.status}`);
      toast('ok', `Google'dan ${body.count ?? 0} yorum alındı.`);
      load();
    } catch (err) {
      toast('error', `Senkron başarısız: ${(err as Error).message}`);
    } finally {
      setSyncing(false);
    }
  }

  async function toggle(r: Row) {
    try {
      await setReviewHidden(r.id, !r.is_hidden);
      setRows((list) => list?.map((x) => (x.id === r.id ? { ...x, is_hidden: !x.is_hidden } : x)) ?? null);
      toast('ok', r.is_hidden ? 'Yorum sitede gösteriliyor.' : 'Yorum sitede gizlendi.');
    } catch (err) {
      toast('error', (err as Error).message);
    }
  }

  return (
    <section aria-labelledby="r-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="r-title" className="text-3xl font-extrabold">
            Google Yorumları
          </h2>
          <p className="max-w-2xl text-muted">
            Yorumlar Google'dan otomatik çekilir; buradan ekleme yapılmaz. Uygunsuz bir yorumu sitede gizleyebilirsiniz.
            {stats.updated_at && <> Son güncelleme: {fmtDate(stats.updated_at)}.</>}
          </p>
        </div>
        {mode === 'supabase' && (
          <button type="button" className="btn btn-primary" onClick={sync} disabled={syncing}>
            <RefreshCw className={`h-5 w-5 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
            {syncing ? 'Çekiliyor…' : "Google'dan şimdi çek"}
          </button>
        )}
      </div>

      {stats.rating ? (
        <p className="sticker mt-5 inline-flex items-center gap-3 !rounded-2xl px-4 py-2 font-bold">
          <GoogleG className="h-6 w-6" /> {stats.rating.toLocaleString('tr-TR')} / 5 · {stats.total} değerlendirme
        </p>
      ) : null}

      <div className="mt-6 grid gap-3">
        {rows === null && <p className="text-muted">Yükleniyor…</p>}
        {rows?.length === 0 && (
          <Empty
            icon={<GoogleG className="h-9 w-9" />}
            title="Henüz yorum çekilmedi"
            text="Google API anahtarı ve Place ID tanımlanınca yorumlar her saat otomatik çekilir. Kurulum adımları README dosyasında."
          />
        )}
        {rows?.map((r) => (
          <article key={r.id} className={`sticker flex flex-col gap-3 !rounded-2xl p-4 sm:flex-row sm:items-start ${r.is_hidden ? 'opacity-60' : ''}`}>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-lg font-bold">{r.author_name}</span>
                <span className="inline-flex items-center gap-0.5" aria-label={`${r.rating} yıldız`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < r.rating ? 'fill-sun' : 'fill-transparent opacity-30'}`} aria-hidden="true" />
                  ))}
                </span>
                <span className="text-sm text-muted">{r.relative_time ?? fmtDate(r.published_at)}</span>
                {r.is_hidden && <span className="rounded-full border-2 border-ink bg-ink/10 px-2 py-0.5 text-xs font-extrabold">Gizli</span>}
              </div>
              <p className="mt-1.5 text-[0.95rem]">{r.text || <em className="text-muted">Metinsiz puan</em>}</p>
            </div>
            <button type="button" className="btn btn-paper !min-h-10 shrink-0 !px-3 !text-sm" onClick={() => toggle(r)}>
              {r.is_hidden ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
              {r.is_hidden ? 'Göster' : 'Gizle'}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
