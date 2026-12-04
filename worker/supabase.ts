import { has, type Env } from './env';

export const supabaseReady = (env: Env) => has(env.SUPABASE_URL) && has(env.SUPABASE_SERVICE_ROLE_KEY);

function headers(env: Env, extra: HeadersInit = {}): Headers {
  const key = env.SUPABASE_SERVICE_ROLE_KEY!;
  const h = new Headers(extra);
  h.set('apikey', key);
  // Eski tip JWT anahtarlar Authorization ister; yeni "sb_secret_" anahtarlar yalnızca apikey ile çalışır
  if (key.startsWith('eyJ')) h.set('authorization', `Bearer ${key}`);
  if (!h.has('content-type')) h.set('content-type', 'application/json');
  return h;
}

/** PostgREST çağrısı (service role ile, RLS'i atlar). */
export async function rest(env: Env, path: string, init: RequestInit = {}) {
  const res = await fetch(`${env.SUPABASE_URL!.replace(/\/$/, '')}/rest/v1/${path}`, {
    ...init,
    headers: headers(env, init.headers),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase ${res.status}: ${body.slice(0, 300)}`);
  }
  return res;
}

/** Kullanıcı erişim belirtecinin yönetici hesabına ait olup olmadığını doğrular. */
export async function verifyAdmin(env: Env, accessToken: string): Promise<string | null> {
  if (!accessToken) return null;
  const res = await fetch(`${env.SUPABASE_URL!.replace(/\/$/, '')}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY!, authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  const user = (await res.json()) as { email?: string };
  if (!user.email) return null;
  const q = await rest(env, `admins?select=email&email=eq.${encodeURIComponent(user.email.toLowerCase())}`);
  const rows = (await q.json()) as unknown[];
  return rows.length ? user.email : null;
}
