/**
 * Google yorumlarını çeker.
 *
 * İki kaynak desteklenir:
 *  1. Google Business Profile API (önerilen): işletme sahibinin hesabıyla TÜM yorumlar gelir.
 *     Pub/Sub bildirimi kurulursa yeni yorum geldiği an /api/reviews/webhook tetiklenir.
 *  2. Google Places API (New): yalnızca anahtar ister ama Google en fazla 5 yorum döndürür.
 *     Her senkronda gelenler veritabanında birikir.
 *
 * Supabase bağlıysa yorumlar `google_reviews` tablosuna yazılır; site Supabase Realtime ile
 * yeni satırı anında gösterir. Supabase yoksa sonuç worker belleğinde önbelleğe alınır.
 */
import { has, type Env } from './env';
import { rest, supabaseReady } from './supabase';

export type Provider = 'google_business' | 'google_places' | 'none';

export interface ReviewRow {
  id: string;
  author_name: string;
  author_photo_url: string | null;
  author_url: string | null;
  rating: number;
  text: string;
  relative_time: string | null;
  published_at: string | null;
  source: Exclude<Provider, 'none'> | 'google_manual';
  translated_from?: string | null;
}

export interface ReviewsResult {
  rating: number | null;
  total: number | null;
  place_url: string | null;
  write_review_url: string | null;
  reviews: ReviewRow[];
  source: Provider;
  updated_at: string | null;
}

export function provider(env: Env): Provider {
  if (has(env.GBP_CLIENT_ID) && has(env.GBP_CLIENT_SECRET) && has(env.GBP_REFRESH_TOKEN) && has(env.GBP_ACCOUNT_ID) && has(env.GBP_LOCATION_ID))
    return 'google_business';
  if (has(env.GOOGLE_MAPS_API_KEY)) return 'google_places';
  return 'none';
}

const MAPS_FALLBACK = 'https://maps.app.goo.gl/LQkRB5JvGPmMnYh18';
const writeUrl = (placeId: string | null) =>
  placeId ? `https://search.google.com/local/writereview?placeid=${placeId}` : MAPS_FALLBACK;

/* ───────── Places API (New) ───────── */

let cachedPlaceId: string | null = null;

async function resolvePlaceId(env: Env): Promise<string> {
  if (has(env.GOOGLE_PLACE_ID)) return env.GOOGLE_PLACE_ID!.trim();
  if (cachedPlaceId) return cachedPlaceId;
  // Text Search (yalnızca ID alanı) ücretsiz SKU'dur
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-Goog-Api-Key': env.GOOGLE_MAPS_API_KEY!,
      'X-Goog-FieldMask': 'places.id',
    },
    body: JSON.stringify({
      textQuery: env.GOOGLE_PLACE_QUERY || 'Çoklu Zeka Akademi Konyaaltı Antalya',
      languageCode: 'tr',
      locationBias: { circle: { center: { latitude: 36.8779586, longitude: 30.6465588 }, radius: 500 } },
    }),
  });
  if (!res.ok) throw new Error(`Places searchText ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = (await res.json()) as { places?: { id: string }[] };
  const id = data.places?.[0]?.id;
  if (!id) throw new Error('Google Haritalar kaydı bulunamadı; GOOGLE_PLACE_ID değişkenini elle girin.');
  cachedPlaceId = id;
  console.log(`[reviews] Place ID bulundu: ${id} (GOOGLE_PLACE_ID olarak kaydetmeniz önerilir)`);
  return id;
}

interface PlacesReview {
  name: string;
  rating: number;
  text?: { text: string };
  originalText?: { text: string };
  relativePublishTimeDescription?: string;
  publishTime?: string;
  googleMapsUri?: string;
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
}

async function fetchPlaces(env: Env): Promise<ReviewsResult> {
  const placeId = await resolvePlaceId(env);
  const res = await fetch(`https://places.googleapis.com/v1/places/${placeId}?languageCode=tr&regionCode=TR`, {
    headers: {
      'X-Goog-Api-Key': env.GOOGLE_MAPS_API_KEY!,
      'X-Goog-FieldMask': 'rating,userRatingCount,reviews,googleMapsUri',
    },
  });
  if (!res.ok) throw new Error(`Places details ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const p = (await res.json()) as { rating?: number; userRatingCount?: number; googleMapsUri?: string; reviews?: PlacesReview[] };
  return {
    rating: p.rating ?? null,
    total: p.userRatingCount ?? null,
    place_url: p.googleMapsUri ?? MAPS_FALLBACK,
    write_review_url: writeUrl(placeId),
    source: 'google_places',
    updated_at: new Date().toISOString(),
    reviews: (p.reviews ?? []).map((r) => ({
      id: r.name,
      author_name: r.authorAttribution?.displayName || 'Google kullanıcısı',
      author_photo_url: r.authorAttribution?.photoUri ?? null,
      author_url: r.googleMapsUri ?? r.authorAttribution?.uri ?? null,
      rating: r.rating,
      text: (r.originalText?.text ?? r.text?.text ?? '').trim(),
      relative_time: r.relativePublishTimeDescription ?? null,
      published_at: r.publishTime ?? null,
      source: 'google_places' as const,
    })),
  };
}

/* ───────── Business Profile API ───────── */

const STARS: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };

/** "(Translated by Google) … (Original) …" biçimindeki yorumdan özgün metni alır. */
function originalComment(c = '') {
  const m = c.match(/\(Original\)\s*([\s\S]*)$/i) || c.match(/\(Orijinal\)\s*([\s\S]*)$/i);
  if (m) return m[1].trim();
  return c.replace(/\(Translated by Google\)[\s\S]*$/i, '').trim();
}

async function gbpToken(env: Env) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.GBP_CLIENT_ID!,
      client_secret: env.GBP_CLIENT_SECRET!,
      refresh_token: env.GBP_REFRESH_TOKEN!,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) throw new Error(`Google OAuth ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

interface GbpReview {
  reviewId: string;
  reviewer?: { displayName?: string; profilePhotoUrl?: string; isAnonymous?: boolean };
  starRating?: string;
  comment?: string;
  createTime?: string;
}

async function fetchBusinessProfile(env: Env): Promise<ReviewsResult> {
  const token = await gbpToken(env);
  const base = `https://mybusiness.googleapis.com/v4/accounts/${env.GBP_ACCOUNT_ID}/locations/${env.GBP_LOCATION_ID}/reviews`;
  const all: GbpReview[] = [];
  let pageToken = '';
  let rating: number | null = null;
  let total: number | null = null;
  for (let i = 0; i < 40; i++) {
    const url = `${base}?pageSize=50&orderBy=${encodeURIComponent('updateTime desc')}${pageToken ? `&pageToken=${pageToken}` : ''}`;
    const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error(`Business Profile ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const page = (await res.json()) as { reviews?: GbpReview[]; averageRating?: number; totalReviewCount?: number; nextPageToken?: string };
    all.push(...(page.reviews ?? []));
    rating ??= page.averageRating ?? null;
    total ??= page.totalReviewCount ?? null;
    if (!page.nextPageToken) break;
    pageToken = page.nextPageToken;
  }
  const placeId = has(env.GOOGLE_PLACE_ID) ? env.GOOGLE_PLACE_ID!.trim() : null;
  return {
    rating,
    total,
    place_url: MAPS_FALLBACK,
    write_review_url: writeUrl(placeId),
    source: 'google_business',
    updated_at: new Date().toISOString(),
    reviews: all.map((r) => ({
      id: `gbp:${r.reviewId}`,
      author_name: r.reviewer?.isAnonymous ? 'Google kullanıcısı' : r.reviewer?.displayName || 'Google kullanıcısı',
      author_photo_url: r.reviewer?.profilePhotoUrl ?? null,
      author_url: null,
      rating: STARS[r.starRating ?? ''] ?? 5,
      text: originalComment(r.comment),
      relative_time: null,
      published_at: r.createTime ?? null,
      source: 'google_business' as const,
    })),
  };
}

/* ───────── Ortak ───────── */

export async function fetchFromGoogle(env: Env): Promise<ReviewsResult> {
  const p = provider(env);
  if (p === 'google_business') return fetchBusinessProfile(env);
  if (p === 'google_places') return fetchPlaces(env);
  return { rating: null, total: null, place_url: MAPS_FALLBACK, write_review_url: writeUrl(null), reviews: [], source: 'none', updated_at: null };
}

/** Google'dan çekip Supabase'e yazar. Yazılan yorum sayısını döndürür. */
export async function syncReviews(env: Env): Promise<number> {
  if (!supabaseReady(env)) throw new Error('Supabase yapılandırılmadı (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).');
  const result = await fetchFromGoogle(env);
  if (result.source === 'none') throw new Error('Google API bilgileri tanımlı değil.');

  if (result.reviews.length) {
    // is_hidden gönderilmez: yöneticinin gizlediği yorum gizli kalır
    await rest(env, 'google_reviews?on_conflict=id', {
      method: 'POST',
      headers: { prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(result.reviews.map((r) => ({ ...r, updated_at: result.updated_at }))),
    });
  }

  // Elle aktarılan yorumun API sürümü geldiyse elle aktarılanı sil (aynı yazar = aynı yorum)
  const authors = [...new Set(result.reviews.map((r) => `"${r.author_name.replace(/["\\]/g, '')}"`))];
  if (authors.length) {
    await rest(env, `google_reviews?source=eq.google_manual&author_name=in.(${encodeURIComponent(authors.join(','))})`, {
      method: 'DELETE',
    });
  }

  // Business Profile tam listeyi verdiği için Google'da silinen yorumları burada da siler
  if (result.source === 'google_business') {
    const ids = result.reviews.map((r) => `"${r.id.replace(/"/g, '')}"`).join(',');
    await rest(env, `google_reviews?source=eq.google_business${ids ? `&id=not.in.(${ids})` : ''}`, { method: 'DELETE' });
  }

  const { reviews: _omit, ...stats } = result;
  await rest(env, 'site_settings?on_conflict=key', {
    method: 'POST',
    headers: { prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ key: 'google_review_stats', value: stats, updated_at: result.updated_at }),
  });
  return result.reviews.length;
}

/* Supabase yokken /api/reviews için bellek önbelleği (Places ücretsiz kotasını korur) */
let memo: { at: number; data: ReviewsResult } | null = null;
const MEMO_TTL = 6 * 60 * 60 * 1000;

export async function reviewsForPublic(env: Env): Promise<ReviewsResult> {
  if (supabaseReady(env)) {
    const [rowsRes, statsRes] = await Promise.all([
      rest(env, 'google_reviews?select=id,author_name,author_photo_url,author_url,rating,text,relative_time,published_at,source,translated_from&is_hidden=eq.false&order=published_at.desc.nullslast'),
      rest(env, 'site_settings?select=value&key=eq.google_review_stats'),
    ]);
    const reviews = (await rowsRes.json()) as ReviewRow[];
    const stats = ((await statsRes.json()) as { value: Omit<ReviewsResult, 'reviews'> }[])[0]?.value;
    return {
      rating: stats?.rating ?? null,
      total: stats?.total ?? null,
      place_url: stats?.place_url ?? MAPS_FALLBACK,
      write_review_url: stats?.write_review_url ?? writeUrl(null),
      source: stats?.source ?? 'none',
      updated_at: stats?.updated_at ?? null,
      reviews,
    };
  }
  if (memo && Date.now() - memo.at < MEMO_TTL) return memo.data;
  const data = await fetchFromGoogle(env);
  memo = { at: Date.now(), data };
  return data;
}
