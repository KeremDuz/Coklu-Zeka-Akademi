import { useCallback, useEffect, useMemo, useState } from 'react';
import { ExternalLink, Pause, Play, Star } from 'lucide-react';
import { GoogleG } from '../BrandIcons';
import { getSupabase } from '@/lib/supabase';
import { localHiddenReviews, mode } from '@/lib/store';
import { manualReviews, manualSummary, mergeReviews } from '@/lib/reviews';
import type { Review, ReviewsPayload } from '@/lib/types';
import { site } from '@/config/site';

const PLACE_ID = import.meta.env.PUBLIC_GOOGLE_PLACE_ID as string | undefined;

// İlk çizimde (ve API'ye ulaşılamazsa) elle aktarılan Google yorumları gösterilir
const INITIAL: ReviewsPayload = {
  rating: manualSummary.rating,
  total: manualSummary.total,
  place_url: null,
  write_review_url: null,
  reviews: mergeReviews([]),
  source: 'none',
  updated_at: null,
};

async function fetchFromSupabase(): Promise<ReviewsPayload> {
  const sb = getSupabase()!;
  const [{ data: rows, error }, { data: stats }] = await Promise.all([
    sb
      .from('google_reviews')
      .select('id,author_name,author_photo_url,author_url,rating,text,relative_time,published_at,source,translated_from')
      .eq('is_hidden', false)
      .order('published_at', { ascending: false, nullsFirst: false }),
    sb.from('site_settings').select('value').eq('key', 'google_review_stats').maybeSingle(),
  ]);
  if (error) throw error;
  const s = (stats?.value ?? {}) as Partial<ReviewsPayload>;
  return {
    rating: s.rating ?? null,
    total: s.total ?? null,
    place_url: s.place_url ?? null,
    write_review_url: s.write_review_url ?? null,
    updated_at: s.updated_at ?? null,
    source: (s.source as ReviewsPayload['source']) ?? 'none',
    reviews: (rows ?? []) as Review[],
  };
}

async function fetchFromWorker(): Promise<ReviewsPayload> {
  const res = await fetch('/api/reviews', { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function Stars({ value, className = 'h-4 w-4' }: { value: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`5 üzerinden ${value} yıldız`} role="img">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`${className} ${i < Math.round(value) ? 'fill-sun text-ink' : 'fill-transparent text-ink/30'}`}
          strokeWidth={2}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function Avatar({ r }: { r: Review }) {
  const [broken, setBroken] = useState(false);
  if (r.author_photo_url && !broken) {
    return (
      <img
        src={r.author_photo_url}
        alt=""
        width={44}
        height={44}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className="h-11 w-11 shrink-0 rounded-full border-2 border-ink object-cover"
      />
    );
  }
  return (
    <span
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun font-display text-lg font-extrabold"
      aria-hidden="true"
    >
      {r.author_name.trim().charAt(0).toLocaleUpperCase('tr-TR') || '?'}
    </span>
  );
}

const rtf = typeof Intl !== 'undefined' && 'RelativeTimeFormat' in Intl ? new Intl.RelativeTimeFormat('tr', { numeric: 'always' }) : null;
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];
/** Yayın tarihinden "3 hafta önce" gibi güncel göreli zaman üretir */
function relTime(r: Review) {
  if (!r.published_at || !rtf) return r.relative_time;
  const diff = (Date.parse(r.published_at) - Date.now()) / 1000;
  for (const [unit, sec] of UNITS) if (Math.abs(diff) >= sec) return rtf.format(Math.round(diff / sec), unit);
  return 'az önce';
}

function ReviewCard({ r, placeUrl, clone = false }: { r: Review; placeUrl: string; clone?: boolean }) {
  const link = r.author_url || placeUrl;
  return (
    <li
      className="sticker flex w-[18.5rem] shrink-0 flex-col gap-3 p-5 sm:w-[22rem]"
      aria-hidden={clone || undefined}
      // kopyalar klavye sırasına girmesin
      {...(clone ? { inert: true } : {})}
    >
      <div className="flex items-center gap-3">
        <Avatar r={r} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg leading-tight font-bold">{r.author_name}</p>
          {relTime(r) && (
            <p className="text-sm text-muted">
              {relTime(r)}
              {r.translated_from && ` · Google çevirisi (${r.translated_from})`}
            </p>
          )}
        </div>
        <GoogleG className="h-6 w-6 shrink-0" title="Google yorumu" />
      </div>
      <Stars value={r.rating} />
      {r.text ? (
        <p className="line-clamp-5 text-[0.98rem] leading-relaxed">{r.text}</p>
      ) : (
        <p className="text-[0.98rem] text-muted italic">Yorum metni olmadan puan verildi.</p>
      )}
      <a
        href={link}
        target="_blank"
        rel="noopener"
        className="mt-auto inline-flex items-center gap-1.5 self-start pt-1 text-sm font-bold text-brand underline decoration-2 underline-offset-4"
      >
        Google'da oku <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </li>
  );
}

function MarqueeRow({ reviews, reverse, paused, placeUrl }: { reviews: Review[]; reverse?: boolean; paused: boolean; placeUrl: string }) {
  // Az yorum varsa şerit boş kalmasın diye liste çoğaltılır
  const repeat = Math.max(1, Math.ceil(8 / reviews.length));
  const base = Array.from({ length: repeat }).flatMap(() => reviews);
  const duration = Math.max(40, base.length * 9);
  return (
    <div
      className="marquee relative overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
      data-paused={paused}
      style={{ ['--marquee-duration' as string]: `${duration}s` }}
    >
      <ul className={`flex w-max gap-5 ${reverse ? 'animate-marquee-reverse' : 'animate-marquee'}`}>
        {base.map((r, i) => (
          <ReviewCard key={`a-${r.id}-${i}`} r={r} placeUrl={placeUrl} clone={i >= reviews.length} />
        ))}
        {base.map((r, i) => (
          <ReviewCard key={`b-${r.id}-${i}`} r={r} placeUrl={placeUrl} clone />
        ))}
      </ul>
    </div>
  );
}

export default function Reviews() {
  const [data, setData] = useState<ReviewsPayload>(INITIAL);
  const [paused, setPaused] = useState(false);

  const load = useCallback(async () => {
    try {
      if (mode === 'supabase') {
        const payload = await fetchFromSupabase();
        // Elle aktarılan yorumlar veritabanına yüklendiyse (seed.sql) gizleme ayarı oradan gelir
        const seeded = payload.reviews.some((r) => r.source === 'google_manual');
        payload.reviews = mergeReviews(payload.reviews, seeded ? [] : manualReviews);
        setData({ ...payload, rating: payload.rating ?? manualSummary.rating, total: payload.total ?? manualSummary.total });
        return;
      }
      let payload: ReviewsPayload = INITIAL;
      try {
        const api = await fetchFromWorker();
        payload = {
          ...api,
          rating: api.rating ?? manualSummary.rating,
          total: api.total ?? manualSummary.total,
          reviews: mergeReviews(api.reviews),
        };
      } catch (err) {
        console.warn('Google yorumları API’den alınamadı, kayıtlı yorumlar gösteriliyor', err);
      }
      const hidden = new Set(localHiddenReviews());
      setData({ ...payload, reviews: payload.reviews.filter((r) => !hidden.has(r.id)) });
    } catch (err) {
      console.warn('Yorumlar alınamadı', err);
    }
  }, []);

  useEffect(() => {
    load();
    if (mode === 'demo') {
      const on = () => load();
      window.addEventListener('cza:data-changed', on);
      return () => window.removeEventListener('cza:data-changed', on);
    }
    // Yeni yorum veritabanına düştüğü an (senkron worker'ı yazınca) şerit güncellenir
    const sb = getSupabase();
    const ch = sb
      ?.channel('public:google_reviews')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'google_reviews' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, () => load())
      .subscribe();
    return () => {
      if (ch) sb?.removeChannel(ch);
    };
  }, [load]);

  const reviews = data.reviews;
  const placeUrl = data.place_url || site.mapsUrl;
  const writeUrl = data.write_review_url || site.reviewUrl(PLACE_ID);
  // 8+ yorumda iki şerit: biri sola, biri sağa kayar
  const rows = useMemo(
    () => (reviews.length >= 8 ? [reviews.filter((_, i) => i % 2 === 0), reviews.filter((_, i) => i % 2 === 1)] : [reviews]),
    [reviews],
  );

  return (
    <div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
        <div className="sticker inline-flex items-center gap-5 self-start !rounded-[1.75rem] px-6 py-5">
          <GoogleG className="h-12 w-12" />
          <div>
            {data.rating ? (
              <>
                <p className="flex items-baseline gap-2">
                  <span className="font-display text-5xl leading-none font-extrabold">
                    {data.rating.toLocaleString('tr-TR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}
                  </span>
                  <Stars value={data.rating} className="h-5 w-5" />
                </p>
                <p className="mt-1 font-semibold text-muted">
                  Google'da {data.total?.toLocaleString('tr-TR')} değerlendirme
                </p>
              </>
            ) : (
              <>
                <p className="font-display text-2xl leading-tight font-extrabold">Google yorumları</p>
                <p className="font-semibold text-muted">Velilerimiz ve öğrencilerimiz anlatıyor</p>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {reviews.length > 0 && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="btn btn-paper"
              aria-pressed={paused}
              aria-label={paused ? 'Yorum şeridini oynat' : 'Yorum şeridini durdur'}
            >
              {paused ? <Play className="h-5 w-5" aria-hidden="true" /> : <Pause className="h-5 w-5" aria-hidden="true" />}
              {paused ? 'Oynat' : 'Durdur'}
            </button>
          )}
          <a href={placeUrl} target="_blank" rel="noopener" className="btn btn-paper">
            Tümünü gör <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
          <a href={writeUrl} target="_blank" rel="noopener" className="btn btn-sun">
            <Star className="h-5 w-5 fill-ink" aria-hidden="true" /> Yorum yaz
          </a>
        </div>
      </div>

      <div className="mt-10" aria-live="polite">
        {reviews.length === 0 && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="sticker flex flex-col items-start gap-3 p-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-lg font-semibold">Yorumlarımızı Google Haritalar sayfamızda okuyabilirsiniz.</p>
              <a href={placeUrl} target="_blank" rel="noopener" className="btn btn-primary">
                Google'da aç <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}

        {reviews.length > 0 && (
          <div className="grid gap-2" aria-label="Google yorumları" role="region">
            {rows.map((row, i) => (
              <MarqueeRow key={i} reviews={row} reverse={i === 1} paused={paused} placeUrl={placeUrl} />
            ))}
          </div>
        )}

        <p className="mx-auto mt-6 flex max-w-7xl items-center gap-2 px-4 text-sm text-muted sm:px-6 lg:px-8">
          <GoogleG className="h-4 w-4" /> Yorumlar Google Haritalar'dan alınır ve yeni yorumlar otomatik eklenir.
        </p>
      </div>
    </div>
  );
}
