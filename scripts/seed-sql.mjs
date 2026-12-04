// src/data/seed.json içeriğini Supabase'e aktarmak için supabase/seed.sql üretir.
// Kullanım: node scripts/seed-sql.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const seed = JSON.parse(readFileSync(new URL('../src/data/seed.json', import.meta.url), 'utf8'));
const google = JSON.parse(readFileSync(new URL('../src/data/google-reviews.json', import.meta.url), 'utf8'));
const q = (v) => (v === null || v === undefined ? 'null' : typeof v === 'boolean' || typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);

const ann = seed.announcements
  .map((a) => `  (${[a.id, a.title, a.summary, a.body, a.category, a.image_url, a.date_label, a.expires_at, a.is_pinned, a.is_published, a.created_at].map(q).join(', ')})`)
  .join(',\n');
const tea = seed.teachers
  .map((t) => `  (${[t.id, t.name, t.branch, t.bio, t.photo_url, t.sort_order, t.is_active].map(q).join(', ')})`)
  .join(',\n');

const rev = google.reviews
  .map((r) => `  (${[r.id, r.author_name, r.author_photo_url, r.author_url, r.rating, r.text, r.relative_time, r.published_at, r.source, r.translated_from].map(q).join(', ')})`)
  .join(',\n');
const stats = JSON.stringify({ rating: google.summary.rating, total: google.summary.total, place_url: null, write_review_url: null, source: 'none', updated_at: google.captured_at });

const sql = `-- Otomatik üretildi: node scripts/seed-sql.mjs
-- Migration'dan SONRA SQL Editor'de çalıştırın. Mevcut kayıtların üzerine yazmaz.

insert into public.announcements (id, title, summary, body, category, image_url, date_label, expires_at, is_pinned, is_published, created_at) values
${ann}
on conflict (id) do nothing;

insert into public.teachers (id, name, branch, bio, photo_url, sort_order, is_active) values
${tea}
on conflict (id) do nothing;

-- Google Haritalar'dan elle aktarılan yorumlar. API aynı yazarın yorumunu getirince worker bunları siler.
insert into public.google_reviews (id, author_name, author_photo_url, author_url, rating, text, relative_time, published_at, source, translated_from) values
${rev}
on conflict (id) do nothing;

insert into public.site_settings (key, value) values ('google_review_stats', ${q(stats)}::jsonb)
on conflict (key) do nothing;

-- Yönetici hesabı: önce Supabase > Authentication > Users'ta kullanıcıyı oluşturun,
-- sonra e-postasını (küçük harfle) buraya yazıp çalıştırın:
-- insert into public.admins (email) values ('yonetici@ornek.com');
`;
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql);
console.log('supabase/seed.sql yazıldı');
