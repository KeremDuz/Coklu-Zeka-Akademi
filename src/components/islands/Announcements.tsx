import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Check, Megaphone, Pin, X } from 'lucide-react';
import { WhatsAppIcon } from '../BrandIcons';
import { listAnnouncements, mode } from '@/lib/store';
import { getSupabase } from '@/lib/supabase';
import { categoryLabels, type Announcement } from '@/lib/types';
import { site } from '@/config/site';

const categoryTone: Record<string, string> = {
  kurs: 'bg-sun',
  sinav: 'bg-coral text-white',
  etkinlik: 'bg-leaf text-white',
  duyuru: 'bg-sky',
};

/** Detay metnindeki "•" ile başlayan satırları madde listesi olarak alır */
const bullets = (body: string) =>
  body
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('•'))
    .map((l) => l.replace(/^•\s*/, '').replace(/[,.]$/, ''));

function Meta({ a }: { a: Announcement }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-extrabold tracking-wide uppercase ${categoryTone[a.category] ?? 'bg-sky'}`}>
        {categoryLabels[a.category] ?? 'Duyuru'}
      </span>
      {a.date_label && (
        <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-bold">
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          {a.date_label}
        </span>
      )}
      {a.is_pinned && (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-muted">
          <Pin className="h-3.5 w-3.5" aria-hidden="true" /> Sabitlendi
        </span>
      )}
    </div>
  );
}

export default function Announcements({ initial }: { initial: Announcement[] }) {
  const [items, setItems] = useState<Announcement[]>(initial);
  const [active, setActive] = useState<Announcement | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const load = useCallback(async () => {
    try {
      setItems(await listAnnouncements());
    } catch (err) {
      console.error('Duyurular yüklenemedi', err);
    }
  }, []);

  useEffect(() => {
    load();
    if (mode === 'demo') {
      const onChange = () => load();
      window.addEventListener('cza:data-changed', onChange);
      window.addEventListener('storage', onChange);
      return () => {
        window.removeEventListener('cza:data-changed', onChange);
        window.removeEventListener('storage', onChange);
      };
    }
    const sb = getSupabase();
    const ch = sb
      ?.channel('public:announcements')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, () => load())
      .subscribe();
    return () => {
      if (ch) sb?.removeChannel(ch);
    };
  }, [load]);

  // #duyuru-<id> bağlantısıyla gelindiyse ilgili duyuruyu aç
  useEffect(() => {
    const m = window.location.hash.match(/^#duyuru-(.+)$/);
    if (!m) return;
    const found = items.find((a) => a.id === m[1]);
    if (found) open(found);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  function open(a: Announcement) {
    setActive(a);
    requestAnimationFrame(() => dialogRef.current?.showModal());
    history.replaceState(null, '', `#duyuru-${a.id}`);
  }
  function close() {
    dialogRef.current?.close();
  }
  function onDialogClose() {
    setActive(null);
    history.replaceState(null, '', '#duyurular');
  }

  if (items.length === 0) {
    return (
      <div className="sticker mt-10 flex flex-col items-center gap-3 p-10 text-center">
        <Megaphone className="h-10 w-10 text-brand" aria-hidden="true" />
        <p className="font-display text-2xl font-extrabold">Şu an yayında bir duyuru yok</p>
        <p className="max-w-md text-muted">
          Yeni dönem kayıtları ve kurs haberleri için Instagram hesabımızı takip edebilir ya da bizi arayabilirsiniz.
        </p>
        <a href={site.instagramUrl} target="_blank" rel="noopener" className="btn btn-paper mt-2">
          {site.instagramHandle}
        </a>
      </div>
    );
  }

  const [featured, ...rest] = items;

  return (
    <>
      <article className="sticker mt-10 grid overflow-hidden !rounded-[2rem] md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
        {featured.image_url ? (
          <button
            type="button"
            onClick={() => open(featured)}
            className="group relative block min-h-[26rem] cursor-pointer overflow-hidden border-b-2 border-ink bg-brand md:min-h-[30rem] md:border-r-2 md:border-b-0"
            aria-label={`${featured.title} duyurusunun detayını aç`}
          >
            <img
              src={featured.image_url}
              alt=""
              className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              loading="lazy"
            />
          </button>
        ) : (
          <div className="grid place-items-center border-b-2 border-ink bg-sun-soft p-10 md:border-r-2 md:border-b-0">
            <Megaphone className="h-20 w-20 text-brand" aria-hidden="true" />
          </div>
        )}
        <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
          <Meta a={featured} />
          <h3 className="text-3xl font-extrabold sm:text-[2.6rem]">{featured.title}</h3>
          <p className="text-lg text-muted">{featured.summary}</p>
          {bullets(featured.body).length > 0 && (
            <ul className="grid gap-2 sm:grid-cols-2">
              {bullets(featured.body)
                .slice(0, 4)
                .map((b) => (
                  <li key={b} className="flex items-start gap-2 font-semibold">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-ink text-white">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    {b}
                  </li>
                ))}
            </ul>
          )}
          <div className="mt-2 flex flex-wrap gap-3">
            <button type="button" onClick={() => open(featured)} className="btn btn-primary">
              Detayları gör
            </button>
            <a
              href={site.whatsappHref(`Merhaba, "${featured.title}" duyurusu hakkında bilgi almak istiyorum.`)}
              target="_blank"
              rel="noopener"
              className="btn btn-whatsapp"
            >
              <WhatsAppIcon className="h-5 w-5" /> Bilgi al
            </a>
          </div>
        </div>
      </article>

      {rest.length > 0 && (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => open(a)}
                className="sticker group flex h-full w-full cursor-pointer flex-col overflow-hidden text-left transition-transform duration-200 hover:-translate-y-1"
              >
                {a.image_url && (
                  <span className="block h-52 overflow-hidden border-b-2 border-ink bg-brand">
                    <img
                      src={a.image_url}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </span>
                )}
                <span className="flex flex-1 flex-col gap-3 p-5">
                  <Meta a={a} />
                  <span className="font-display text-xl leading-tight font-extrabold">{a.title}</span>
                  <span className="line-clamp-3 text-muted">{a.summary}</span>
                  <span className="mt-auto pt-1 font-display font-bold text-brand underline decoration-2 underline-offset-4">
                    Devamını oku
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        onClose={onDialogClose}
        onClick={(e) => e.target === dialogRef.current && close()}
        className="m-auto max-h-[92dvh] w-[min(64rem,calc(100%-1.5rem))] overflow-hidden rounded-[2rem] border-2 border-ink bg-paper p-0 text-ink shadow-[6px_6px_0_0_#14213D] backdrop:bg-ink/60 backdrop:backdrop-blur-sm"
        aria-labelledby="duyuru-dialog-title"
      >
        {active && (
          <div className="grid max-h-[92dvh] overflow-y-auto md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            {active.image_url && (
              <div className="border-b-2 border-ink bg-brand md:border-r-2 md:border-b-0">
                <img src={active.image_url} alt={`${active.title} afişi`} className="h-full w-full object-contain object-top" />
              </div>
            )}
            <div className="relative flex flex-col gap-4 p-6 sm:p-8">
              <button
                type="button"
                onClick={close}
                className="btn btn-paper absolute top-4 right-4 !min-h-11 !px-2.5"
                aria-label="Kapat"
                autoFocus
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <Meta a={active} />
              <h3 id="duyuru-dialog-title" className="pr-14 text-3xl font-extrabold">
                {active.title}
              </h3>
              <p className="text-lg font-semibold">{active.summary}</p>
              <div className="whitespace-pre-line text-muted">{active.body}</div>
              <div className="mt-auto flex flex-wrap gap-3 pt-4">
                <a
                  href={site.whatsappHref(`Merhaba, "${active.title}" duyurusu hakkında bilgi almak istiyorum.`)}
                  target="_blank"
                  rel="noopener"
                  className="btn btn-whatsapp"
                >
                  <WhatsAppIcon className="h-5 w-5" /> WhatsApp'tan sor
                </a>
                <a href={site.phoneHref} className="btn btn-primary">
                  {site.phoneDisplay}
                </a>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
