import { has, type Env } from './env';
import { handleContact } from './contact';
import { provider, reviewsForPublic, syncReviews } from './reviews';
import { supabaseReady, verifyAdmin } from './supabase';

const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } });

/** Sabit sürede karşılaştırma (webhook belirteci için) */
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, '');

    try {
      if (path === '/api/contact') return await handleContact(request, env);

      if (path === '/api/reviews' && request.method === 'GET') {
        const data = await reviewsForPublic(env);
        return json(data, 200, { 'cache-control': 'public, max-age=300' });
      }

      // Yönetim panelindeki "Google'dan şimdi çek" butonu
      if (path === '/api/reviews/sync' && request.method === 'POST') {
        if (!supabaseReady(env)) return json({ ok: false, error: 'Supabase bağlı değil.' }, 400);
        const token = (request.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
        const admin = await verifyAdmin(env, token);
        if (!admin) return json({ ok: false, error: 'Yetkisiz.' }, 401);
        const count = await syncReviews(env);
        return json({ ok: true, count });
      }

      // Google Business Profile → Pub/Sub push bildirimi: yeni yorum geldiğinde anında senkron
      if (path === '/api/reviews/webhook' && request.method === 'POST') {
        const token = url.searchParams.get('token') ?? '';
        if (!has(env.REVIEWS_WEBHOOK_TOKEN) || !safeEqual(token, env.REVIEWS_WEBHOOK_TOKEN!)) {
          return json({ ok: false }, 401);
        }
        ctx.waitUntil(syncReviews(env).catch((e) => console.error('[webhook sync]', e)));
        return json({ ok: true });
      }

      // Hangi servislerin bağlı olduğunu gösterir (gizli değer döndürmez)
      if (path === '/api/health') {
        return json({
          ok: true,
          supabase: supabaseReady(env),
          resend: has(env.RESEND_API_KEY) && has(env.CONTACT_TO_EMAIL),
          reviews_provider: provider(env),
        });
      }

      return json({ ok: false, error: 'Bulunamadı.' }, 404);
    } catch (err) {
      console.error(`[${path}]`, err);
      return json({ ok: false, error: 'Sunucu hatası.' }, 500);
    }
  },

  async scheduled(event, env, ctx) {
    const p = provider(env);
    if (p === 'none' || !supabaseReady(env)) return;
    // Places API ücretli SKU'dur: ayda ~720 çağrıyla ücretsiz kotada kalmak için saatte bir
    if (p === 'google_places' && new Date(event.scheduledTime).getUTCMinutes() >= 15) return;
    ctx.waitUntil(
      syncReviews(env)
        .then((n) => console.log(`[cron] ${n} yorum senkronlandı (${p})`))
        .catch((e) => console.error('[cron]', e)),
    );
  },
} satisfies ExportedHandler<Env>;
