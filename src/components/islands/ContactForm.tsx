import { useRef, useState, type FormEvent } from 'react';
import { CircleAlert, CircleCheck, LoaderCircle, Send } from 'lucide-react';
import { WhatsAppIcon } from '../BrandIcons';
import { rememberMessageLocally } from '@/lib/store';
import { site } from '@/config/site';

type Errors = Partial<Record<'name' | 'phone' | 'email' | 'message' | 'consent', string>>;

const grades = ['1. sınıf', '2. sınıf', '3. sınıf', '4. sınıf', '5. sınıf', '6. sınıf', '7. sınıf', '8. sınıf', 'Diğer'];
const programs = ['Okula destek', 'LGS hazırlık', 'LGS Deneme Kulübü', 'Birebir özel ders', 'Yaz kursu', 'İlkokul etüt', 'Henüz karar vermedim'];

const phoneOk = (v: string) => /^(\+?90)?0?5\d{9}$/.test(v.replace(/[\s()-]/g, ''));
const emailOk = (v: string) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [failMsg, setFailMsg] = useState('');
  const startedAt = useRef(Date.now());

  function validate(fd: FormData): Errors {
    const e: Errors = {};
    const name = String(fd.get('name') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const message = String(fd.get('message') || '').trim();
    if (name.length < 3) e.name = 'Lütfen adınızı ve soyadınızı yazın.';
    if (!phoneOk(phone)) e.phone = 'Telefon numarasını 05xx xxx xx xx biçiminde yazın.';
    if (!emailOk(email)) e.email = 'E-posta adresi geçerli görünmüyor.';
    if (message.length > 2000) e.message = 'Mesaj en fazla 2000 karakter olabilir.';
    if (!fd.get('consent')) e.consent = 'Devam etmek için aydınlatma metnini onaylayın.';
    return e;
  }

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    const e = validate(fd);
    setErrors(e);
    if (Object.keys(e).length) {
      const first = form.querySelector<HTMLElement>(`[name="${Object.keys(e)[0]}"]`);
      first?.focus();
      return;
    }
    setState('sending');
    const payload = {
      name: String(fd.get('name')).trim(),
      phone: String(fd.get('phone')).trim(),
      email: String(fd.get('email') || '').trim() || null,
      grade: String(fd.get('grade') || '') || null,
      program: String(fd.get('program') || '') || null,
      message: String(fd.get('message') || '').trim(),
      website: String(fd.get('website') || ''), // bot tuzağı
      elapsed: Date.now() - startedAt.current,
    };
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !body.ok) throw new Error(body.error || 'Mesaj gönderilemedi.');
      rememberMessageLocally({
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        grade: payload.grade,
        program: payload.program,
        message: payload.message,
      });
      form.reset();
      setState('sent');
    } catch (err) {
      setFailMsg(err instanceof Error ? err.message : 'Mesaj gönderilemedi.');
      setState('failed');
    }
  }

  if (state === 'sent') {
    return (
      <div className="sticker flex flex-col items-start gap-4 bg-leaf-soft p-8" role="status">
        <CircleCheck className="h-12 w-12 text-leaf" aria-hidden="true" />
        <h3 className="text-3xl font-extrabold">Mesajınız bize ulaştı</h3>
        <p className="text-lg text-muted">
          En kısa sürede sizi arayacağız. Beklemek istemezseniz hemen WhatsApp'tan da yazabilirsiniz.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={site.whatsappHref()} target="_blank" rel="noopener" className="btn btn-whatsapp">
            <WhatsAppIcon className="h-5 w-5" /> WhatsApp
          </a>
          <button type="button" className="btn btn-paper" onClick={() => setState('idle')}>
            Yeni mesaj yaz
          </button>
        </div>
      </div>
    );
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${k}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-danger">
        <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: keyof Errors) => ({
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `${k}-error` : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="sticker grid gap-5 p-6 sm:p-8" aria-labelledby="form-title">
      <div>
        <h3 id="form-title" className="text-3xl font-extrabold">
          Sizi arayalım
        </h3>
        <p className="mt-1 text-muted">Formu doldurun, kayıt ve program bilgisi için size dönelim.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">
            Veli adı soyadı <span className="text-coral">*</span>
          </label>
          <input id="name" name="name" autoComplete="name" className="field" required {...a11y('name')} />
          {err('name')}
        </div>
        <div>
          <label htmlFor="phone" className="label">
            Telefon <span className="text-coral">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="05xx xxx xx xx"
            className="field"
            required
            {...a11y('phone')}
          />
          {err('phone')}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="grade" className="label">
            Öğrencinin sınıfı
          </label>
          <select id="grade" name="grade" className="field cursor-pointer" defaultValue="">
            <option value="">Seçin</option>
            {grades.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="program" className="label">
            İlgilendiğiniz program
          </label>
          <select id="program" name="program" className="field cursor-pointer" defaultValue="">
            <option value="">Seçin</option>
            {programs.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="email" className="label">
          E-posta <span className="font-semibold text-muted">(isteğe bağlı)</span>
        </label>
        <input id="email" name="email" type="email" autoComplete="email" className="field" {...a11y('email')} />
        {err('email')}
      </div>

      <div>
        <label htmlFor="message" className="label">
          Mesajınız <span className="font-semibold text-muted">(isteğe bağlı)</span>
        </label>
        <textarea id="message" name="message" rows={4} className="field resize-y" maxLength={2000} {...a11y('message')} />
        {err('message')}
      </div>

      {/* Bot tuzağı: insanlar görmez */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Web siteniz</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-[0.95rem]">
          <input
            type="checkbox"
            name="consent"
            className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-brand"
            {...a11y('consent')}
          />
          <span>
            Kişisel verilerimin iletişim amacıyla işlenmesine ilişkin{' '}
            <a href="/kvkk/" target="_blank" className="font-bold text-brand underline underline-offset-2">
              aydınlatma metnini
            </a>{' '}
            okudum.
          </span>
        </label>
        {err('consent')}
      </div>

      {state === 'failed' && (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-coral bg-coral-soft p-4" role="alert">
          <p className="flex items-start gap-2 font-bold">
            <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-coral" aria-hidden="true" />
            {failMsg} Lütfen bizi arayın ya da WhatsApp'tan yazın.
          </p>
          <div className="flex flex-wrap gap-2">
            <a href={site.phoneHref} className="btn btn-paper !min-h-11">
              {site.phoneDisplay}
            </a>
            <a href={site.whatsappHref()} target="_blank" rel="noopener" className="btn btn-whatsapp !min-h-11">
              <WhatsAppIcon className="h-5 w-5" /> WhatsApp
            </a>
          </div>
        </div>
      )}

      <button type="submit" className="btn btn-primary !min-h-14 w-full !text-lg sm:w-auto sm:justify-self-start" disabled={state === 'sending'}>
        {state === 'sending' ? (
          <>
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> Gönderiliyor
          </>
        ) : (
          <>
            <Send className="h-5 w-5" aria-hidden="true" /> Gönder
          </>
        )}
      </button>
    </form>
  );
}
