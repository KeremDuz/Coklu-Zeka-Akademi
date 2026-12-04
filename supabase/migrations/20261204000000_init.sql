-- Çoklu Zeka Akademi: başlangıç şeması
-- Supabase SQL Editor'de bir kez çalıştırın (ya da `supabase db push`).

-- ───────── Yöneticiler ─────────
create table if not exists public.admins (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
-- admins tablosuna istemciden erişim yok; yalnızca SQL Editor / service role

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins a
    where a.email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ───────── Duyurular ─────────
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  summary text not null default '',
  body text not null default '',
  category text not null default 'duyuru' check (category in ('duyuru', 'kurs', 'sinav', 'etkinlik')),
  image_url text,
  date_label text,
  expires_at timestamptz,
  is_pinned boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.announcements enable row level security;

create policy "Yayındaki duyurular herkese açık"
  on public.announcements for select
  using (is_published and (expires_at is null or expires_at > now()));
create policy "Yönetici tüm duyuruları görür"
  on public.announcements for select to authenticated
  using ((select public.is_admin()));
create policy "Yönetici duyuru ekler"
  on public.announcements for insert to authenticated
  with check ((select public.is_admin()));
create policy "Yönetici duyuru günceller"
  on public.announcements for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Yönetici duyuru siler"
  on public.announcements for delete to authenticated
  using ((select public.is_admin()));

-- ───────── Eğitim kadrosu ─────────
create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  branch text not null,
  bio text not null default '',
  photo_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.teachers enable row level security;

create policy "Aktif kadro herkese açık"
  on public.teachers for select using (is_active);
create policy "Yönetici tüm kadroyu görür"
  on public.teachers for select to authenticated using ((select public.is_admin()));
create policy "Yönetici kadro ekler"
  on public.teachers for insert to authenticated with check ((select public.is_admin()));
create policy "Yönetici kadro günceller"
  on public.teachers for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Yönetici kadro siler"
  on public.teachers for delete to authenticated using ((select public.is_admin()));

-- ───────── Google yorumları (worker yazar) ─────────
create table if not exists public.google_reviews (
  id text primary key,
  author_name text not null,
  author_photo_url text,
  author_url text,
  rating smallint not null check (rating between 1 and 5),
  text text not null default '',
  relative_time text,
  published_at timestamptz,
  source text not null check (source in ('google_business', 'google_places', 'google_manual')),
  translated_from text,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.google_reviews enable row level security;
create index if not exists google_reviews_published_idx on public.google_reviews (published_at desc);

create policy "Görünür yorumlar herkese açık"
  on public.google_reviews for select using (not is_hidden);
create policy "Yönetici tüm yorumları görür"
  on public.google_reviews for select to authenticated using ((select public.is_admin()));
-- Yönetici yalnızca gizle/göster yapabilir; ekleme/silme worker'ın (service role) işi
create policy "Yönetici yorum gizler"
  on public.google_reviews for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
revoke update on public.google_reviews from authenticated;
grant update (is_hidden) on public.google_reviews to authenticated;

-- ───────── Site ayarları (yorum istatistikleri vb.) ─────────
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
create policy "Ayarlar herkese açık okunur"
  on public.site_settings for select using (true);

-- ───────── İletişim formu mesajları (worker yazar) ─────────
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  grade text,
  program text,
  message text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);

create policy "Yönetici mesajları okur"
  on public.contact_messages for select to authenticated using ((select public.is_admin()));
create policy "Yönetici mesajı okundu yapar"
  on public.contact_messages for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Yönetici mesaj siler"
  on public.contact_messages for delete to authenticated using ((select public.is_admin()));

-- ───────── updated_at tetikleyicisi ─────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists announcements_touch on public.announcements;
create trigger announcements_touch before update on public.announcements
  for each row execute function public.touch_updated_at();
drop trigger if exists teachers_touch on public.teachers;
create trigger teachers_touch before update on public.teachers
  for each row execute function public.touch_updated_at();

-- ───────── API yetkileri ─────────
-- "Grant API access to new tables automatically" kapalı açılan projelerde de çalışsın diye açıkça verilir.
-- Satır düzeyinde kimin neyi göreceğini yukarıdaki RLS politikaları belirler.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.announcements, public.teachers, public.google_reviews, public.site_settings to anon, authenticated;
grant insert, update, delete on public.announcements, public.teachers to authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant update (is_hidden) on public.google_reviews to authenticated;
grant all on all tables in schema public to service_role;

-- ───────── Realtime: sitede anında güncelleme ─────────
alter publication supabase_realtime add table public.google_reviews;
alter publication supabase_realtime add table public.announcements;
alter publication supabase_realtime add table public.site_settings;

-- ───────── Görsel deposu ─────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "Yönetici görsel yükler"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "Yönetici görsel günceller"
  on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "Yönetici görsel siler"
  on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
