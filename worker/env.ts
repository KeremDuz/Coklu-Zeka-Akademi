export interface Env {
  ASSETS: Fetcher;

  SITE_NAME: string;

  // İletişim formu (Resend)
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
  /** Yerel geliştirmede "true": e-posta göndermeden başarılı döner */
  CONTACT_DRY_RUN?: string;

  // Supabase (sunucu tarafı, service role / secret key)
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;

  // Google Places API (New): en fazla 5 yorum döner
  GOOGLE_MAPS_API_KEY?: string;
  GOOGLE_PLACE_ID?: string;
  GOOGLE_PLACE_QUERY?: string;

  // Google Business Profile API: tüm yorumlar (işletme sahibinin hesabıyla)
  GBP_CLIENT_ID?: string;
  GBP_CLIENT_SECRET?: string;
  GBP_REFRESH_TOKEN?: string;
  GBP_ACCOUNT_ID?: string;
  GBP_LOCATION_ID?: string;

  /** Google Pub/Sub push aboneliğinin ?token= değeri (yeni yorum bildirimi) */
  REVIEWS_WEBHOOK_TOKEN?: string;
}

export const has = (v?: string) => typeof v === 'string' && v.trim().length > 0;
