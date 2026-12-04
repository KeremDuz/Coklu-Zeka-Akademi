import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const key = (import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.PUBLIC_SUPABASE_ANON_KEY) as string | undefined;

/** Supabase ortam değişkenleri yoksa site "demo modunda" çalışır (veriler tarayıcıda tutulur). */
export const isSupabaseConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(url!, key!, {
      auth: { persistSession: typeof window !== 'undefined', autoRefreshToken: true },
    });
  }
  return client;
}

export const MEDIA_BUCKET = 'media';
