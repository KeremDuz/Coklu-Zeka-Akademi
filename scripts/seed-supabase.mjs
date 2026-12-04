// Başlangıç verilerini (duyurular, kadro, Google yorumları) Supabase'e yükler.
// Var olan kayıtların üzerine yazmaz. Anahtarları .dev.vars dosyasından okur.
// Kullanım: node scripts/seed-supabase.mjs [yonetici@eposta.com]
import { readFileSync } from 'node:fs';

const vars = Object.fromEntries(
  readFileSync(new URL('../.dev.vars', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
);
const url = vars.SUPABASE_URL?.replace(/\/$/, '');
const key = vars.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('.dev.vars içinde SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY gerekli.');

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const seed = read('../src/data/seed.json');
const google = read('../src/data/google-reviews.json');

async function insert(table, rows, conflict = 'id') {
  const headers = { apikey: key, 'content-type': 'application/json', prefer: 'resolution=ignore-duplicates,return=minimal' };
  if (key.startsWith('eyJ')) headers.authorization = `Bearer ${key}`;
  const res = await fetch(`${url}/rest/v1/${table}?on_conflict=${conflict}`, { method: 'POST', headers, body: JSON.stringify(rows) });
  if (!res.ok) throw new Error(`${table}: ${res.status} ${await res.text()}`);
  console.log(`${table}: ${rows.length} kayıt gönderildi`);
}

await insert('announcements', seed.announcements);
await insert('teachers', seed.teachers);
await insert('google_reviews', google.reviews);
await insert(
  'site_settings',
  [
    {
      key: 'google_review_stats',
      value: { ...google.summary, place_url: null, write_review_url: null, source: 'none', updated_at: google.captured_at },
    },
  ],
  'key',
);

const admin = process.argv[2]?.trim().toLowerCase();
if (admin) await insert('admins', [{ email: admin }], 'email');
