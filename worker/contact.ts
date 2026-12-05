import { has, type Env } from './env';
import { rest, supabaseReady } from './supabase';

interface Payload {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  grade?: unknown;
  program?: unknown;
  message?: unknown;
  website?: unknown;
  elapsed?: unknown;
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

// Aynı IP'den kısa sürede çok fazla gönderimi engeller (izolat başına, en iyi çaba)
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 5;
}

export async function handleContact(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false, error: 'Yöntem desteklenmiyor.' }, 405);
  const ip = request.headers.get('cf-connecting-ip') ?? 'yerel';
  if (limited(ip)) return json({ ok: false, error: 'Çok fazla deneme yapıldı, birkaç dakika sonra tekrar deneyin.' }, 429);

  let body: Payload;
  try {
    body = (await request.json()) as Payload;
  } catch {
    return json({ ok: false, error: 'Geçersiz istek.' }, 400);
  }

  // Bot tuzağı doluysa ya da form 2,5 saniyeden kısa sürede gönderildiyse sessizce kabul et
  if (str(body.website, 200) || (typeof body.elapsed === 'number' && body.elapsed < 2500)) {
    return json({ ok: true });
  }

  const msg = {
    name: str(body.name, 120),
    phone: str(body.phone, 30),
    email: str(body.email, 160) || null,
    grade: str(body.grade, 40) || null,
    program: str(body.program, 60) || null,
    message: str(body.message, 2000),
  };
  const phoneDigits = msg.phone.replace(/\D/g, '');
  if (msg.name.length < 3) return json({ ok: false, error: 'Ad soyad eksik.' }, 422);
  if (!/^(90)?0?5\d{9}$/.test(phoneDigits)) return json({ ok: false, error: 'Telefon numarası geçersiz.' }, 422);
  if (msg.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(msg.email)) return json({ ok: false, error: 'E-posta geçersiz.' }, 422);

  const canMail = has(env.RESEND_API_KEY) && has(env.CONTACT_TO_EMAIL);
  const canStore = supabaseReady(env);

  if (!canMail && !canStore) {
    if (env.CONTACT_DRY_RUN === 'true') {
      console.log('[contact] DRY RUN', msg);
      return json({ ok: true, dryRun: true });
    }
    return json({ ok: false, error: 'Mesaj servisi henüz yapılandırılmadı.' }, 503);
  }

  const tasks: Promise<unknown>[] = [];

  if (canStore) {
    tasks.push(
      rest(env, 'contact_messages', {
        method: 'POST',
        headers: { prefer: 'return=minimal' },
        body: JSON.stringify(msg),
      }),
    );
  }

  if (canMail) {
    const rows: [string, string | null][] = [
      ['Veli', msg.name],
      ['Telefon', msg.phone],
      ['E-posta', msg.email],
      ['Sınıf', msg.grade],
      ['Program', msg.program],
    ];
    const intl = phoneDigits.startsWith('90') ? phoneDigits : phoneDigits.startsWith('0') ? `9${phoneDigits}` : `90${phoneDigits}`;
    const tel = `+${intl}`;
    const html = `
      <div style="font-family:Arial,sans-serif;font-size:15px;color:#14213D">
        <h2 style="margin:0 0 12px">Web sitesinden yeni bilgi talebi</h2>
        <table style="border-collapse:collapse">
          ${rows
            .filter(([, v]) => v)
            .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#4A5672">${k}</td><td style="padding:4px 0"><b>${esc(v!)}</b></td></tr>`)
            .join('')}
        </table>
        ${msg.message ? `<p style="margin:16px 0 0;white-space:pre-line">${esc(msg.message)}</p>` : ''}
        <p style="margin:20px 0 0">
          <a href="tel:${tel}">Ara</a> ·
          <a href="https://wa.me/${tel.slice(1)}">WhatsApp'tan yaz</a>
        </p>
      </div>`;
    const text = [...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), '', msg.message].join('\n');

    // Aynı form iki kez gönderilirse (çift tıklama, yeniden deneme) Resend 24 saat içinde tek e-posta yollar
    const digest = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode([msg.name, msg.phone, msg.grade, msg.program, msg.message].join('|')),
    );
    const idempotencyKey = `contact-${[...new Uint8Array(digest)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('')}`;

    const payload = JSON.stringify({
      from: env.CONTACT_FROM_EMAIL || 'Çoklu Zeka Akademi <form@cokluzekaakademi.com.tr>',
      to: env.CONTACT_TO_EMAIL!.split(',').map((s) => s.trim()).filter(Boolean),
      subject: `Yeni bilgi talebi: ${msg.name}${msg.grade ? ` (${msg.grade})` : ''}`,
      html,
      text,
      ...(msg.email ? { reply_to: msg.email } : {}),
    });

    const send = async () => {
      for (let attempt = 1; ; attempt++) {
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            authorization: `Bearer ${env.RESEND_API_KEY}`,
            'content-type': 'application/json',
            'idempotency-key': idempotencyKey,
          },
          body: payload,
        });
        if (r.ok) {
          const { id } = (await r.json()) as { id?: string };
          console.log(`[contact] Resend e-posta gönderildi: ${id}`);
          return;
        }
        // Ağ yoğunluğu (429) ve sunucu hatalarında (5xx) bir kez daha dene; diğer 4xx hataları kalıcıdır
        if (attempt < 2 && (r.status === 429 || r.status >= 500)) {
          const wait = Math.min(Number(r.headers.get('retry-after') ?? 1) * 1000, 2000);
          await new Promise((res) => setTimeout(res, wait));
          continue;
        }
        throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 300)}`);
      }
    };
    tasks.push(send());
  }

  const results = await Promise.allSettled(tasks);
  const failed = results.filter((r) => r.status === 'rejected') as PromiseRejectedResult[];
  failed.forEach((f) => console.error('[contact]', f.reason));
  if (failed.length === results.length) {
    return json({ ok: false, error: 'Mesaj şu an iletilemedi.' }, 502);
  }
  return json({ ok: true });
}
