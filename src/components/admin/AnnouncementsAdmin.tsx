import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Megaphone, Pencil, Pin, Plus, Trash2 } from 'lucide-react';
import { deleteAnnouncement, isVisible, listAnnouncements, saveAnnouncement, uid } from '@/lib/store';
import { categoryLabels, type Announcement, type AnnouncementCategory } from '@/lib/types';
import { Empty, Field, fmtDate, ImageInput, Modal, Toggle, useToast } from './ui';

const blank = (): Announcement => ({
  id: uid(),
  title: '',
  summary: '',
  body: '',
  category: 'duyuru',
  image_url: null,
  date_label: null,
  expires_at: null,
  is_pinned: false,
  is_published: true,
  created_at: new Date().toISOString(),
});

function Status({ a }: { a: Announcement }) {
  const expired = a.is_published && !isVisible(a);
  const cls = 'rounded-full border-2 border-ink px-2 py-0.5 text-xs font-extrabold';
  return (
    <span className="flex flex-wrap gap-1.5">
      {expired ? (
        <span className={`${cls} bg-coral-soft`}>Süresi doldu</span>
      ) : a.is_published ? (
        <span className={`${cls} bg-leaf-soft`}>Yayında</span>
      ) : (
        <span className={`${cls} bg-ink/10`}>Taslak</span>
      )}
      {a.is_pinned && (
        <span className={`${cls} inline-flex items-center gap-1 bg-sun`}>
          <Pin className="h-3 w-3" aria-hidden="true" /> Sabit
        </span>
      )}
      <span className={`${cls} bg-paper`}>{categoryLabels[a.category]}</span>
    </span>
  );
}

export default function AnnouncementsAdmin() {
  const [items, setItems] = useState<Announcement[] | null>(null);
  const [draft, setDraft] = useState<Announcement | null>(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const load = async () => {
    try {
      setItems(await listAnnouncements({ includeDrafts: true }));
    } catch (err) {
      toast('error', `Duyurular yüklenemedi: ${(err as Error).message}`);
      setItems([]);
    }
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = <K extends keyof Announcement>(k: K, v: Announcement[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (!draft.title.trim() || !draft.summary.trim()) return toast('error', 'Başlık ve kısa özet zorunlu.');
    setSaving(true);
    try {
      await saveAnnouncement({ ...draft, title: draft.title.trim(), summary: draft.summary.trim() });
      toast('ok', 'Duyuru kaydedildi.');
      setDraft(null);
      load();
    } catch (err) {
      toast('error', `Kaydedilemedi: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  async function quick(a: Announcement, patch: Partial<Announcement>, msg: string) {
    try {
      await saveAnnouncement({ ...a, ...patch });
      toast('ok', msg);
      load();
    } catch (err) {
      toast('error', (err as Error).message);
    }
  }

  async function onDelete(a: Announcement) {
    if (!window.confirm(`"${a.title}" duyurusu kalıcı olarak silinsin mi?`)) return;
    try {
      await deleteAnnouncement(a.id);
      toast('ok', 'Duyuru silindi.');
      load();
    } catch (err) {
      toast('error', (err as Error).message);
    }
  }

  return (
    <section aria-labelledby="ann-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="ann-title" className="text-3xl font-extrabold">
            Duyurular
          </h2>
          <p className="text-muted">Sabitlenen duyuru sitede en üstte büyük kartta görünür.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setDraft(blank())}>
          <Plus className="h-5 w-5" aria-hidden="true" /> Yeni duyuru
        </button>
      </div>

      <div className="mt-6 grid gap-3">
        {items === null && <p className="text-muted">Yükleniyor…</p>}
        {items?.length === 0 && (
          <Empty
            icon={<Megaphone className="h-9 w-9 text-brand" aria-hidden="true" />}
            title="Henüz duyuru yok"
            text="İlk duyurunuzu eklemek için “Yeni duyuru” butonuna basın."
          />
        )}
        {items?.map((a) => (
          <article key={a.id} className="sticker flex flex-col gap-4 !rounded-2xl p-4 sm:flex-row sm:items-center">
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-ink bg-cream">
              {a.image_url ? (
                <img src={a.image_url} alt="" className="h-full w-full object-cover object-top" />
              ) : (
                <div className="grid h-full place-items-center">
                  <Megaphone className="h-6 w-6 text-muted" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Status a={a} />
              <h3 className="mt-1.5 truncate text-xl font-extrabold">{a.title}</h3>
              <p className="line-clamp-1 text-sm text-muted">{a.summary}</p>
              <p className="mt-0.5 text-xs text-muted">
                Eklenme: {fmtDate(a.created_at)}
                {a.expires_at && ` · Bitiş: ${fmtDate(a.expires_at)}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-paper !min-h-10 !px-3 !text-sm"
                onClick={() => quick(a, { is_pinned: !a.is_pinned }, a.is_pinned ? 'Sabitleme kaldırıldı.' : 'Duyuru sabitlendi.')}
                aria-label={a.is_pinned ? 'Sabitlemeyi kaldır' : 'Sabitle'}
                title={a.is_pinned ? 'Sabitlemeyi kaldır' : 'Sabitle'}
              >
                <Pin className={`h-4 w-4 ${a.is_pinned ? 'fill-sun' : ''}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-paper !min-h-10 !px-3 !text-sm"
                onClick={() =>
                  quick(a, { is_published: !a.is_published }, a.is_published ? 'Yayından kaldırıldı.' : 'Yayınlandı.')
                }
              >
                {a.is_published ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                {a.is_published ? 'Gizle' : 'Yayınla'}
              </button>
              <button type="button" className="btn btn-paper !min-h-10 !px-3 !text-sm" onClick={() => setDraft(a)}>
                <Pencil className="h-4 w-4" aria-hidden="true" /> Düzenle
              </button>
              <button
                type="button"
                className="btn !min-h-10 !px-3 !text-sm bg-coral-soft"
                onClick={() => onDelete(a)}
                aria-label={`${a.title} duyurusunu sil`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={!!draft}
        title={draft && items?.some((x) => x.id === draft.id) ? 'Duyuruyu düzenle' : 'Yeni duyuru'}
        onClose={() => setDraft(null)}
        footer={
          <>
            <button type="button" className="btn btn-paper" onClick={() => setDraft(null)}>
              Vazgeç
            </button>
            <button type="submit" form="ann-form" className="btn btn-primary" disabled={saving}>
              {saving ? 'Kaydediliyor…' : 'Kaydet'}
            </button>
          </>
        }
      >
        {draft && (
          <form id="ann-form" onSubmit={onSave} className="grid gap-5">
            <Field label="Başlık" htmlFor="a-title" required>
              <input id="a-title" className="field" value={draft.title} onChange={(e) => set('title', e.target.value)} maxLength={120} required />
            </Field>
            <Field label="Kısa özet" htmlFor="a-summary" required hint="Kartta görünen 1–2 cümle.">
              <textarea id="a-summary" className="field" rows={2} value={draft.summary} onChange={(e) => set('summary', e.target.value)} maxLength={280} required />
            </Field>
            <Field label="Detay metni" htmlFor="a-body" hint="Detay penceresinde görünür. Satır başları korunur; madde için • kullanabilirsiniz.">
              <textarea id="a-body" className="field" rows={7} value={draft.body} onChange={(e) => set('body', e.target.value)} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Kategori" htmlFor="a-cat">
                <select id="a-cat" className="field cursor-pointer" value={draft.category} onChange={(e) => set('category', e.target.value as AnnouncementCategory)}>
                  {Object.entries(categoryLabels).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Tarih etiketi" htmlFor="a-date" hint="Ör. 6 Temmuz – 28 Ağustos">
                <input id="a-date" className="field" value={draft.date_label ?? ''} onChange={(e) => set('date_label', e.target.value || null)} />
              </Field>
              <Field label="Yayından kalkış" htmlFor="a-exp" hint="Boşsa süresiz">
                <input
                  id="a-exp"
                  type="date"
                  className="field"
                  value={draft.expires_at ? draft.expires_at.slice(0, 10) : ''}
                  onChange={(e) => set('expires_at', e.target.value ? new Date(`${e.target.value}T23:59:59`).toISOString() : null)}
                />
              </Field>
            </div>
            <Field label="Afiş / görsel" htmlFor="a-img">
              <ImageInput id="a-img" folder="duyurular" value={draft.image_url} onChange={(v) => set('image_url', v)} />
            </Field>
            <div className="flex flex-wrap gap-6 rounded-2xl border-2 border-ink/15 bg-cream p-4">
              <Toggle id="a-pub" label="Sitede yayınla" checked={draft.is_published} onChange={(v) => set('is_published', v)} />
              <Toggle id="a-pin" label="En üste sabitle" checked={draft.is_pinned} onChange={(v) => set('is_pinned', v)} />
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
}
