import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CircleAlert, CircleCheck, ImagePlus, LoaderCircle, Trash2, X } from 'lucide-react';
import { uploadImage } from '@/lib/store';

/* ───────── Bildirim (toast) ───────── */

type Toast = { id: number; kind: 'ok' | 'error'; text: string };
const ToastCtx = createContext<(kind: Toast['kind'], text: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 7000 : 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed right-4 bottom-4 z-[60] grid w-[min(24rem,calc(100%-2rem))] gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className={`sticker flex items-start gap-2 !rounded-2xl px-4 py-3 font-semibold ${t.kind === 'error' ? 'bg-coral-soft' : 'bg-leaf-soft'}`}
          >
            {t.kind === 'error' ? (
              <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-coral" aria-hidden="true" />
            ) : (
              <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-leaf" aria-hidden="true" />
            )}
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ───────── Pencere (modal) ───────── */

export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[94dvh] w-[min(46rem,calc(100%-1.5rem))] overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper p-0 text-ink shadow-[6px_6px_0_0_#14213D] backdrop:bg-ink/60"
      aria-label={title}
    >
      {open && (
        <div className="flex max-h-[94dvh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b-2 border-ink px-6 py-4">
            <h2 className="text-2xl font-extrabold">{title}</h2>
            <button type="button" onClick={onClose} className="btn btn-paper !min-h-10 !px-2" aria-label="Kapat">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="overflow-y-auto px-6 py-5">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-3 border-t-2 border-ink bg-cream px-6 py-4">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

/* ───────── Form alanları ───────── */

export function Field({
  label,
  hint,
  required,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label">
        {label} {required && <span className="text-coral">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  id: string;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-3 font-bold select-none">
      <input id={id} type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="relative h-7 w-12 shrink-0 rounded-full border-2 border-ink bg-ink/15 transition-colors peer-checked:bg-leaf peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:border-2 after:border-ink after:bg-paper after:transition-transform peer-checked:after:translate-x-5" />
      {label}
    </label>
  );
}

/* ───────── Görsel seçici ───────── */

export function ImageInput({
  value,
  onChange,
  folder,
  id,
  aspect = 'aspect-[4/5]',
}: {
  value: string | null;
  onChange: (url: string | null) => void;
  folder: 'duyurular' | 'kadro';
  id: string;
  aspect?: string;
}) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast('error', 'Lütfen bir görsel dosyası seçin.');
    if (file.size > 15 * 1024 * 1024) return toast('error', 'Görsel 15 MB’tan küçük olmalı.');
    setBusy(true);
    try {
      onChange(await uploadImage(file, folder));
    } catch (err) {
      toast('error', err instanceof Error ? err.message : 'Görsel yüklenemedi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3 sm:grid-cols-[10rem_1fr] sm:items-start">
      <div className={`relative overflow-hidden rounded-2xl border-2 border-ink bg-cream ${aspect}`}>
        {value ? (
          <img src={value} alt="Seçilen görsel" className="h-full w-full object-cover object-top" />
        ) : (
          <div className="grid h-full place-items-center text-muted">
            <ImagePlus className="h-8 w-8" aria-hidden="true" />
          </div>
        )}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-paper/80">
            <LoaderCircle className="h-7 w-7 animate-spin" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="grid gap-2">
        <label htmlFor={id} className="btn btn-paper cursor-pointer justify-self-start">
          <ImagePlus className="h-5 w-5" aria-hidden="true" />
          {value ? 'Görseli değiştir' : 'Görsel yükle'}
        </label>
        <input id={id} type="file" accept="image/*" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
        {value && (
          <button type="button" onClick={() => onChange(null)} className="inline-flex cursor-pointer items-center gap-1.5 justify-self-start text-sm font-bold text-coral">
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Görseli kaldır
          </button>
        )}
        <p className="text-sm text-muted">JPG, PNG ya da WebP. Görsel otomatik küçültülür.</p>
      </div>
    </div>
  );
}

export function Empty({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="sticker flex flex-col items-center gap-2 p-10 text-center">
      {icon}
      <p className="font-display text-xl font-extrabold">{title}</p>
      <p className="max-w-sm text-muted">{text}</p>
    </div>
  );
}

export const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '—';
