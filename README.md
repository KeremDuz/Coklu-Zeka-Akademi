# Çoklu Zeka Akademi — Web Sitesi

Astro (statik site) + React adacıkları + Tailwind 4, Cloudflare Workers'ta (ücretsiz plan) yayınlanır.
Veriler Supabase'te, form e-postaları Resend ile, Google yorumları Google API ile gelir.

```
src/                 Site (Astro sayfaları, React bileşenleri)
  config/site.ts     Telefon, adres, Instagram, harita linkleri — tek yerden değişir
  data/seed.json     Başlangıç duyuruları ve (geçici) öğretmen kartları
worker/              Cloudflare Worker: /api/contact, /api/reviews, zamanlanmış yorum senkronu
supabase/            Veritabanı şeması (migrations) ve seed.sql
public/images/       Afişler, sınıf fotoğrafları, geçici öğretmen fotoğrafları
```

## Yerelde çalıştırma

```bash
npm install
npm run build            # dist/ üretir (worker bunu sunar)
npx wrangler dev         # API + site: http://localhost:8787
npm run dev              # ayrı terminalde, anlık yenilenen site: http://localhost:4321
```

`.dev.vars` dosyasında `CONTACT_DRY_RUN=true` olduğu için yerelde form e-posta göndermeden "başarılı" döner.

Supabase bağlanmadan site **demo modunda** çalışır: `/yonetim` panelinde yapılan değişiklikler yalnızca o tarayıcıda saklanır.

## Kurulum sırası

### 1. Supabase

1. supabase.com'da proje açın (bölge: Frankfurt `eu-central-1`, Türkiye'ye en yakın).
2. SQL Editor'de sırayla çalıştırın:
   - `supabase/migrations/20261204000000_init.sql`
   - `supabase/seed.sql` (duyurular ve geçici kadro)
3. Authentication → Users → **Add user**: yönetici e-postası ve şifresi.
4. SQL Editor: `insert into public.admins (email) values ('yonetici@ornek.com');` (küçük harfle)
5. Authentication → Sign In / Providers → **Allow new users to sign up: kapalı**.
6. Authentication → URL Configuration → Site URL: canlı alan adı; Redirect URLs: `https://ALANADI/yonetim`.
7. Project Settings → API Keys'ten şu değerleri alın:
   - Project URL → `PUBLIC_SUPABASE_URL` ve worker'da `SUPABASE_URL`
   - Publishable key → `PUBLIC_SUPABASE_PUBLISHABLE_KEY` (tarayıcıya gider, gizli değil)
   - Secret key (service_role) → worker gizlisi `SUPABASE_SERVICE_ROLE_KEY` (**asla** tarayıcıya koymayın)

### 2. Resend (form e-postaları)

1. resend.com → API Keys → anahtar oluşturun → `RESEND_API_KEY`.
2. Domains → kurumun alan adını ekleyip DNS kayıtlarını girin. Doğrulanınca
   `CONTACT_FROM_EMAIL` = `Çoklu Zeka Akademi <form@alanadi.com>` yapın.
   Doğrulanmamış hesapta `onboarding@resend.dev` yalnızca Resend hesabının kendi e-postasına gönderir.
3. `CONTACT_TO_EMAIL` = mesajların gideceği adres (virgülle birden fazla yazılabilir).

### 3. Google yorumları

İki yol var; ikisi de kodda hazır.

| | Places API (hızlı kurulum) | Business Profile API (önerilen) |
|---|---|---|
| Gelen yorum | Google'ın seçtiği **en fazla 5** yorum; her saat çekilir, veritabanında birikir | **Tüm** yorumlar |
| Yeni yorum ne zaman görünür | En geç 1 saat içinde (ve 5'e girerse) | Pub/Sub bildirimiyle **anında** |
| Gerekenler | Google Cloud API anahtarı | İşletme sahibi Google hesabı + Google'ın API erişim onayı |
| Maliyet | Ayda 1.000 çağrıya kadar ücretsiz; saatlik senkron ≈ 720 çağrı | Ücretsiz |

**Places API:** Google Cloud Console → "Places API (New)"i etkinleştirin → API anahtarı oluşturun,
anahtarı yalnızca Places API (New) ile sınırlayın → `GOOGLE_MAPS_API_KEY`. `GOOGLE_PLACE_ID` boşsa worker
kaydı adresle kendisi bulur ve loglara yazar; o değeri değişkene kaydetmeniz önerilir.
Not: Google'ın Places kullanım koşulları içeriğin uzun süreli saklanmasını kısıtlar; kalıcı çözüm Business Profile API'dir.

**Business Profile API:** Google Cloud'da "My Business" API'leri için erişim başvurusu yapılır
(Google onayı birkaç gün sürebilir). Onay sonrası OAuth istemcisi oluşturulup işletme sahibinin hesabıyla
bir kez izin verilerek refresh token alınır → `GBP_CLIENT_ID`, `GBP_CLIENT_SECRET`, `GBP_REFRESH_TOKEN`,
`GBP_ACCOUNT_ID`, `GBP_LOCATION_ID`. Anında güncelleme için Business Profile bildirimlerini bir Pub/Sub
konusuna bağlayıp push aboneliğini `https://ALANADI/api/reviews/webhook?token=REVIEWS_WEBHOOK_TOKEN` adresine yönlendirin.

Akış: Google → Worker (cron her 15 dk ya da webhook) → Supabase `google_reviews` → Supabase Realtime → sitedeki kayan şerit.

### 4. Cloudflare'e yayınlama

**Otomatik:** `main` dalına her push'ta `.github/workflows/deploy.yml` siteyi derleyip Cloudflare'e yükler.
GitHub → repo → Settings → Secrets and variables → Actions altında şunlar tanımlı olmalı:

| Tür | Ad | Değer |
|---|---|---|
| Secret | `CLOUDFLARE_API_TOKEN` | `.env.deploy` dosyasındaki token |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | `.env.deploy` dosyasındaki hesap numarası |
| Variable | `PUBLIC_SUPABASE_URL` | Supabase proje adresi |
| Variable | `PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |

Supabase değişkenleri eksikse workflow yayın yapmadan durur (site demo modunda yayına çıkmasın diye).

**Elle:**

```bash
npx wrangler login
# Astro derlemesi için (tarayıcıya gömülür):
#   .env dosyasına PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_GOOGLE_PLACE_ID, SITE_URL yazın
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put GOOGLE_MAPS_API_KEY
# wrangler.jsonc > vars: CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, SUPABASE_URL, GOOGLE_PLACE_ID
npm run deploy
```

`https://ALANADI/api/health` hangi servislerin bağlı olduğunu gösterir (gizli değer göstermez).
Alan adı bağlanınca `astro.config.mjs` (SITE_URL) ve `public/robots.txt` içindeki adresi güncelleyin.

## Sonra yapılacaklar

- **Logo:** `public/images/logo/` altında. Logo değişirse orijinal görseli oraya koyup sürümleri (yatay, beyaz, işaret, ikonlar, og.jpg) yeniden üretin.
- **Öğretmenler:** kadrodaki isim ve fotoğraflar geçicidir; `/yonetim` → Eğitim Kadrosu'ndan değiştirin.
- **KVKK metni:** `src/pages/kvkk.astro` taslaktır, yayından önce hukuki kontrol gerekir.
- **İlkokul programı:** `src/components/Programs.astro` içindeki 1–4. sınıf kartının içeriğini kurumla teyit edin.
