import { useEffect, useState } from 'react';
import { Inbox, MailOpen, Phone, Trash2 } from 'lucide-react';
import { WhatsAppIcon } from '../BrandIcons';
import { deleteMessage, listMessages, mode, setMessageRead } from '@/lib/store';
import type { ContactMessage } from '@/lib/types';
import { Empty, useToast } from './ui';

const digits = (p: string) => {
  const d = p.replace(/\D/g, '');
  if (d.startsWith('90')) return d;
  if (d.startsWith('0')) return `9${d}`;
  return `90${d}`;
};

export default function MessagesAdmin({ onUnread }: { onUnread?: (n: number) => void }) {
  const [items, setItems] = useState<ContactMessage[] | null>(null);
  const toast = useToast();

  async function load() {
    try {
      const list = await listMessages();
      setItems(list);
      onUnread?.(list.filter((m) => !m.is_read).length);
    } catch (err) {
      setItems([]);
      toast('error', `Mesajlar alınamadı: ${(err as Error).message}`);
    }
  }
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function markRead(m: ContactMessage) {
    try {
      await setMessageRead(m.id, !m.is_read);
      load();
    } catch (err) {
      toast('error', (err as Error).message);
    }
  }
  async function remove(m: ContactMessage) {
    if (!window.confirm(`${m.name} adlı kişinin mesajı kalıcı olarak silinsin mi?`)) return;
    try {
      await deleteMessage(m.id);
      toast('ok', 'Mesaj silindi.');
      load();
    } catch (err) {
      toast('error', (err as Error).message);
    }
  }

  return (
    <section aria-labelledby="m-title">
      <h2 id="m-title" className="text-3xl font-extrabold">
        Gelen Mesajlar
      </h2>
      <p className="text-muted">
        İletişim formundan gelen mesajlar e-postanıza da gönderilir.
        {mode === 'demo' && ' Demo modunda yalnızca bu tarayıcıdan gönderilen mesajlar burada görünür.'}
      </p>

      <div className="mt-6 grid gap-3">
        {items === null && <p className="text-muted">Yükleniyor…</p>}
        {items?.length === 0 && (
          <Empty icon={<Inbox className="h-9 w-9 text-brand" aria-hidden="true" />} title="Mesaj yok" text="Formdan gelen ilk mesaj burada görünecek." />
        )}
        {items?.map((m) => (
          <article key={m.id} className={`sticker grid gap-3 !rounded-2xl p-4 ${m.is_read ? '' : 'bg-sun-soft'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {!m.is_read && <span className="h-2.5 w-2.5 rounded-full bg-coral" aria-label="Okunmadı" />}
                <span className="font-display text-xl font-bold">{m.name}</span>
                {m.grade && <span className="rounded-full border-2 border-ink bg-paper px-2 py-0.5 text-xs font-bold">{m.grade}</span>}
                {m.program && <span className="rounded-full border-2 border-ink bg-paper px-2 py-0.5 text-xs font-bold">{m.program}</span>}
              </div>
              <time className="text-sm text-muted" dateTime={m.created_at}>
                {new Date(m.created_at).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })}
              </time>
            </div>
            {m.message && <p className="whitespace-pre-line">{m.message}</p>}
            <p className="text-sm font-semibold text-muted">
              {m.phone}
              {m.email && ` · ${m.email}`}
            </p>
            <div className="flex flex-wrap gap-2">
              <a href={`tel:+${digits(m.phone)}`} className="btn btn-primary !min-h-10 !px-3 !text-sm">
                <Phone className="h-4 w-4" aria-hidden="true" /> Ara
              </a>
              <a href={`https://wa.me/${digits(m.phone)}`} target="_blank" rel="noopener" className="btn btn-whatsapp !min-h-10 !px-3 !text-sm">
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp
              </a>
              <button type="button" className="btn btn-paper !min-h-10 !px-3 !text-sm" onClick={() => markRead(m)}>
                <MailOpen className="h-4 w-4" aria-hidden="true" /> {m.is_read ? 'Okunmadı yap' : 'Okundu'}
              </button>
              <button type="button" className="btn !min-h-10 !px-3 !text-sm bg-coral-soft" onClick={() => remove(m)} aria-label="Mesajı sil">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
