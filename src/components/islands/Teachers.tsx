import { useCallback, useEffect, useState } from 'react';
import { UserRound } from 'lucide-react';
import { listTeachers, mode } from '@/lib/store';
import type { Teacher } from '@/lib/types';

const tones = ['bg-sun', 'bg-sky', 'bg-coral', 'bg-leaf'];
const tilts = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'];

export default function Teachers({ initial }: { initial: Teacher[] }) {
  const [items, setItems] = useState<Teacher[]>(initial);

  const load = useCallback(async () => {
    try {
      setItems(await listTeachers());
    } catch (err) {
      console.error('Kadro yüklenemedi', err);
    }
  }, []);

  useEffect(() => {
    load();
    if (mode !== 'demo') return;
    const onChange = () => load();
    window.addEventListener('cza:data-changed', onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener('cza:data-changed', onChange);
      window.removeEventListener('storage', onChange);
    };
  }, [load]);

  if (items.length === 0) {
    return <p className="mt-10 text-lg text-muted">Eğitim kadromuz yakında burada.</p>;
  }

  return (
    <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
      {items.map((t, i) => (
        <li key={t.id} className="group flex flex-col">
          <div
            className={`sticker relative aspect-square overflow-hidden !rounded-[1.75rem] p-2 transition-transform duration-300 group-hover:rotate-0 ${tilts[i % tilts.length]} ${tones[i % tones.length]}`}
          >
            {t.photo_url ? (
              <img
                src={t.photo_url}
                alt={`${t.name}, ${t.branch} öğretmeni`}
                loading="lazy"
                width={400}
                height={400}
                className="h-full w-full rounded-[1.3rem] border-2 border-ink object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center rounded-[1.3rem] border-2 border-ink bg-paper">
                <UserRound className="h-16 w-16 text-muted" aria-hidden="true" />
              </div>
            )}
          </div>
          <h3 className="mt-5 text-xl font-extrabold sm:text-2xl">{t.name}</h3>
          <p className="mt-1 self-start rounded-full border-2 border-ink bg-paper px-3 py-0.5 text-sm font-bold">{t.branch}</p>
          {t.bio && <p className="mt-2 text-[0.95rem] text-muted">{t.bio}</p>}
        </li>
      ))}
    </ul>
  );
}
