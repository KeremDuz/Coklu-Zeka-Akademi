/**
 * Veri katmanı. Supabase yapılandırıldıysa her şey Supabase'e gider;
 * yapılandırılmadıysa "demo modu": veriler seed.json'dan başlar ve tarayıcının
 * localStorage'ında saklanır. Böylece yönetim paneli Supabase açılmadan da denenebilir.
 */
import seed from '@/data/seed.json';
import { getSupabase, isSupabaseConfigured, MEDIA_BUCKET } from './supabase';
import type { Announcement, ContactMessage, Teacher } from './types';

export const mode: 'supabase' | 'demo' = isSupabaseConfigured ? 'supabase' : 'demo';

export const seedAnnouncements = seed.announcements as Announcement[];
export const seedTeachers = seed.teachers as Teacher[];

const KEYS = {
  announcements: 'cza:announcements',
  teachers: 'cza:teachers',
  messages: 'cza:messages',
  hiddenReviews: 'cza:hidden-reviews',
} as const;

const hasWindow = () => typeof window !== 'undefined' && !!window.localStorage;

function readLocal<T>(key: string, fallback: T): T {
  if (!hasWindow()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T) {
  if (!hasWindow()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('cza:data-changed', { detail: key }));
  } catch (err) {
    throw new Error(
      'Tarayıcı depolama alanı doldu. Demo modunda büyük görseller yerine görsel bağlantısı kullanın.',
    );
  }
}

export function uid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

/* ───────────── Duyurular ───────────── */

export function sortAnnouncements(list: Announcement[]) {
  return [...list].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export function isVisible(a: Announcement, now = Date.now()) {
  return a.is_published && (!a.expires_at || new Date(a.expires_at).getTime() > now);
}

export async function listAnnouncements(opts: { includeDrafts?: boolean } = {}) {
  const sb = getSupabase();
  let list: Announcement[];
  if (sb) {
    let q = sb.from('announcements').select('*');
    if (!opts.includeDrafts) q = q.eq('is_published', true);
    list = must(await q) as Announcement[];
  } else {
    list = readLocal<Announcement[]>(KEYS.announcements, seedAnnouncements);
  }
  if (!opts.includeDrafts) list = list.filter((a) => isVisible(a));
  return sortAnnouncements(list);
}

export async function saveAnnouncement(a: Announcement) {
  const sb = getSupabase();
  if (sb) {
    return must(await sb.from('announcements').upsert(a).select().single()) as Announcement;
  }
  const list = readLocal<Announcement[]>(KEYS.announcements, seedAnnouncements);
  const i = list.findIndex((x) => x.id === a.id);
  if (i >= 0) list[i] = a;
  else list.unshift(a);
  writeLocal(KEYS.announcements, list);
  return a;
}

export async function deleteAnnouncement(id: string) {
  const sb = getSupabase();
  if (sb) {
    must(await sb.from('announcements').delete().eq('id', id));
    return;
  }
  const list = readLocal<Announcement[]>(KEYS.announcements, seedAnnouncements);
  writeLocal(
    KEYS.announcements,
    list.filter((x) => x.id !== id),
  );
}

/* ───────────── Eğitim kadrosu ───────────── */

const byOrder = (a: Teacher, b: Teacher) => a.sort_order - b.sort_order;

export async function listTeachers(opts: { includeInactive?: boolean } = {}) {
  const sb = getSupabase();
  let list: Teacher[];
  if (sb) {
    let q = sb.from('teachers').select('*').order('sort_order');
    if (!opts.includeInactive) q = q.eq('is_active', true);
    list = must(await q) as Teacher[];
  } else {
    list = readLocal<Teacher[]>(KEYS.teachers, seedTeachers);
    if (!opts.includeInactive) list = list.filter((t) => t.is_active);
  }
  return [...list].sort(byOrder);
}

export async function saveTeacher(t: Teacher) {
  const sb = getSupabase();
  if (sb) return must(await sb.from('teachers').upsert(t).select().single()) as Teacher;
  const list = readLocal<Teacher[]>(KEYS.teachers, seedTeachers);
  const i = list.findIndex((x) => x.id === t.id);
  if (i >= 0) list[i] = t;
  else list.push(t);
  writeLocal(KEYS.teachers, list);
  return t;
}

export async function deleteTeacher(id: string) {
  const sb = getSupabase();
  if (sb) {
    must(await sb.from('teachers').delete().eq('id', id));
    return;
  }
  const list = readLocal<Teacher[]>(KEYS.teachers, seedTeachers);
  writeLocal(
    KEYS.teachers,
    list.filter((x) => x.id !== id),
  );
}

/** Sıralamayı verilen id dizisine göre yeniden yazar. */
export async function reorderTeachers(ids: string[]) {
  const sb = getSupabase();
  if (sb) {
    await Promise.all(
      ids.map((id, i) =>
        sb
          .from('teachers')
          .update({ sort_order: i + 1 })
          .eq('id', id)
          .then((r) => must(r)),
      ),
    );
    return;
  }
  const list = readLocal<Teacher[]>(KEYS.teachers, seedTeachers);
  const next = list.map((t) => ({ ...t, sort_order: ids.indexOf(t.id) + 1 || t.sort_order }));
  writeLocal(KEYS.teachers, next);
}

/* ───────────── Görsel yükleme ───────────── */

/** Görseli en fazla `max` piksel genişliğe küçültüp WebP'ye çevirir. */
async function resizeImage(file: File, max = 1400, quality = 0.85): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Görsel işlenemedi'))), 'image/webp', quality),
  );
}

export async function uploadImage(file: File, folder: 'duyurular' | 'kadro') {
  const sb = getSupabase();
  if (sb) {
    const blob = await resizeImage(file, folder === 'kadro' ? 800 : 1600);
    const path = `${folder}/${uid()}.webp`;
    must(
      await sb.storage.from(MEDIA_BUCKET).upload(path, blob, {
        contentType: 'image/webp',
        cacheControl: '31536000',
      }),
    );
    return sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
  }
  // Demo modu: localStorage'a sığsın diye daha küçük kaydedilir
  const blob = await resizeImage(file, folder === 'kadro' ? 400 : 900, 0.78);
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(new Error('Görsel okunamadı'));
    r.readAsDataURL(blob);
  });
}

/* ───────────── İletişim mesajları ───────────── */

export async function listMessages() {
  const sb = getSupabase();
  if (sb) {
    return must(
      await sb.from('contact_messages').select('*').order('created_at', { ascending: false }),
    ) as ContactMessage[];
  }
  return readLocal<ContactMessage[]>(KEYS.messages, []);
}

export function rememberMessageLocally(m: Omit<ContactMessage, 'id' | 'is_read' | 'created_at'>) {
  if (mode !== 'demo') return;
  const list = readLocal<ContactMessage[]>(KEYS.messages, []);
  list.unshift({ ...m, id: uid(), is_read: false, created_at: new Date().toISOString() });
  writeLocal(KEYS.messages, list);
}

export async function setMessageRead(id: string, is_read: boolean) {
  const sb = getSupabase();
  if (sb) {
    must(await sb.from('contact_messages').update({ is_read }).eq('id', id));
    return;
  }
  const list = readLocal<ContactMessage[]>(KEYS.messages, []);
  writeLocal(
    KEYS.messages,
    list.map((m) => (m.id === id ? { ...m, is_read } : m)),
  );
}

export async function deleteMessage(id: string) {
  const sb = getSupabase();
  if (sb) {
    must(await sb.from('contact_messages').delete().eq('id', id));
    return;
  }
  const list = readLocal<ContactMessage[]>(KEYS.messages, []);
  writeLocal(
    KEYS.messages,
    list.filter((m) => m.id !== id),
  );
}

/* ───────────── Google yorumları (moderasyon) ───────────── */

export function localHiddenReviews(): string[] {
  return readLocal<string[]>(KEYS.hiddenReviews, []);
}

export async function setReviewHidden(id: string, hidden: boolean) {
  const sb = getSupabase();
  if (sb) {
    must(await sb.from('google_reviews').update({ is_hidden: hidden }).eq('id', id));
    return;
  }
  const set = new Set(localHiddenReviews());
  if (hidden) set.add(id);
  else set.delete(id);
  writeLocal(KEYS.hiddenReviews, [...set]);
}

/* ───────────── Demo verisini dışa aktar ───────────── */

export function exportDemoData() {
  return {
    announcements: readLocal<Announcement[]>(KEYS.announcements, seedAnnouncements),
    teachers: readLocal<Teacher[]>(KEYS.teachers, seedTeachers),
  };
}

export function resetDemoData() {
  if (!hasWindow()) return;
  Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  window.dispatchEvent(new CustomEvent('cza:data-changed', { detail: '*' }));
}
