import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, UserRound, Users } from 'lucide-react';
import { deleteTeacher, listTeachers, reorderTeachers, saveTeacher, uid } from '@/lib/store';
import type { Teacher } from '@/lib/types';
import { Empty, Field, ImageInput, Modal, Toggle, useToast } from './ui';

export default function TeachersAdmin() {
  const [items, setItems] = useState<Teacher[] | null>(null);
  const [draft, setDraft] = useState<Teacher | null>(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const load = async () => {
    try {
      setItems(await listTeachers({ includeInactive: true }));
    } catch (err) {
      toast('error', `Kadro yüklenemedi: ${(err as Error).message}`);
      setItems([]);
    }
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = <K extends keyof Teacher>(k: K, v: Teacher[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));

  const newTeacher = (): Teacher => ({
    id: uid(),
    name: '',
    branch: '',
    bio: '',
    photo_url: null,
    sort_order: (items?.length ?? 0) + 1,
    is_active: true,
  });

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (!draft.name.trim() || !draft.branch.trim()) return toast('error', 'Ad soyad ve branş zorunlu.');
    setSaving(true);
    try {
      await saveTeacher({ ...draft, name: draft.name.trim(), branch: draft.branch.trim() });
      toast('ok', 'Öğretmen kaydedildi.');
      setDraft(null);
      load();
    } catch (err) {
      toast('error', `Kaydedilemedi: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  async function move(index: number, dir: -1 | 1) {
    if (!items) return;
    const next = [...items];
    const j = index + dir;
    if (j < 0 || j >= next.length) return;
    [next[index], next[j]] = [next[j], next[index]];
    setItems(next);
    try {
      await reorderTeachers(next.map((t) => t.id));
    } catch (err) {
      toast('error', (err as Error).message);
      load();
    }
  }

  async function onDelete(t: Teacher) {
    if (!window.confirm(`${t.name} kadrodan kalıcı olarak silinsin mi?`)) return;
    try {
      await deleteTeacher(t.id);
      toast('ok', 'Öğretmen silindi.');
      load();
    } catch (err) {
      toast('error', (err as Error).message);
    }
  }

  async function toggleActive(t: Teacher) {
    try {
      await saveTeacher({ ...t, is_active: !t.is_active });
      load();
    } catch (err) {
      toast('error', (err as Error).message);
    }
  }

  return (
    <section aria-labelledby="t-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="t-title" className="text-3xl font-extrabold">
            Eğitim Kadrosu
          </h2>
          <p className="text-muted">Oklarla sitedeki sırayı değiştirebilirsiniz. Pasif öğretmenler sitede görünmez.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setDraft(newTeacher())}>
          <Plus className="h-5 w-5" aria-hidden="true" /> Öğretmen ekle
        </button>
      </div>

      <div className="mt-6 grid gap-3">
        {items === null && <p className="text-muted">Yükleniyor…</p>}
        {items?.length === 0 && (
          <Empty icon={<Users className="h-9 w-9 text-brand" aria-hidden="true" />} title="Kadro boş" text="“Öğretmen ekle” ile ilk öğretmeni ekleyin." />
        )}
        {items?.map((t, i) => (
          <article key={t.id} className={`sticker flex flex-wrap items-center gap-4 !rounded-2xl p-3 sm:flex-nowrap ${t.is_active ? '' : 'opacity-60'}`}>
            <div className="flex flex-col gap-1">
              <button type="button" className="btn btn-paper !min-h-8 !px-1.5" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`${t.name} yukarı taşı`}>
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-paper !min-h-8 !px-1.5"
                onClick={() => move(i, 1)}
                disabled={i === items.length - 1}
                aria-label={`${t.name} aşağı taşı`}
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-ink bg-cream">
              {t.photo_url ? (
                <img src={t.photo_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center">
                  <UserRound className="h-7 w-7 text-muted" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-xl font-extrabold">{t.name}</h3>
              <p className="text-sm font-bold text-brand">{t.branch}</p>
              {!t.is_active && <p className="text-xs font-bold text-muted">Pasif: sitede görünmüyor</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Toggle id={`active-${t.id}`} label="Aktif" checked={t.is_active} onChange={() => toggleActive(t)} />
              <button type="button" className="btn btn-paper !min-h-10 !px-3 !text-sm" onClick={() => setDraft(t)}>
                <Pencil className="h-4 w-4" aria-hidden="true" /> Düzenle
              </button>
              <button type="button" className="btn !min-h-10 !px-3 !text-sm bg-coral-soft" onClick={() => onDelete(t)} aria-label={`${t.name} sil`}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <Modal
        open={!!draft}
        title={draft && items?.some((x) => x.id === draft.id) ? 'Öğretmeni düzenle' : 'Öğretmen ekle'}
        onClose={() => setDraft(null)}
        footer={
          <>
            <button type="button" className="btn btn-paper" onClick={() => setDraft(null)}>
              Vazgeç
            </button>
            <button type="submit" form="t-form" className="btn btn-primary" disabled={saving}>
              {saving ? 'Kaydediliyor…' : 'Kaydet'}
            </button>
          </>
        }
      >
        {draft && (
          <form id="t-form" onSubmit={onSave} className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Ad soyad" htmlFor="t-name" required>
                <input id="t-name" className="field" value={draft.name} onChange={(e) => set('name', e.target.value)} required />
              </Field>
              <Field label="Branş" htmlFor="t-branch" required hint="Ör. Matematik, Rehberlik (PDR)">
                <input id="t-branch" className="field" value={draft.branch} onChange={(e) => set('branch', e.target.value)} required />
              </Field>
            </div>
            <Field label="Kısa tanıtım" htmlFor="t-bio" hint="Bir cümle yeterli.">
              <textarea id="t-bio" className="field" rows={3} value={draft.bio} onChange={(e) => set('bio', e.target.value)} maxLength={220} />
            </Field>
            <Field label="Fotoğraf" htmlFor="t-photo" hint="Kare (1:1) fotoğraf en iyi sonucu verir.">
              <ImageInput id="t-photo" folder="kadro" aspect="aspect-square" value={draft.photo_url} onChange={(v) => set('photo_url', v)} />
            </Field>
            <Toggle id="t-active" label="Sitede göster" checked={draft.is_active} onChange={(v) => set('is_active', v)} />
          </form>
        )}
      </Modal>
    </section>
  );
}
