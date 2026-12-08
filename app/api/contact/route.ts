import { after, NextResponse } from 'next/server';

/**
 * Delivers the contact form straight to Can's inbox via FormSubmit (https://formsubmit.co),
 * which needs no account or API key. The recipient stays on the server so it never ships
 * in the client bundle. Override it with CONTACT_TO_EMAIL if needed.
 *
 * Note: FormSubmit sends a one-time activation email to the recipient on the first
 * submission from a site; messages are delivered once that link is clicked. Activation
 * is tied to the sending site, so every request names the live domain (www.cankarakoc.com
 * redirects to cankarakoc.com). Local dev and production then share one activation.
 */
const TO_EMAIL = process.env.CONTACT_TO_EMAIL || 'cankarakoc103@gmail.com';
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://cankarakoc.com').replace(/\/$/, '');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const name = String(payload.name ?? '').trim().slice(0, 120);
  const email = String(payload.email ?? '').trim().slice(0, 200);
  const note = String(payload.note ?? '').trim().slice(0, 5000);
  const honeypot = String(payload.company ?? '').trim();

  // Bots fill the hidden field; pretend it worked and drop it.
  if (honeypot) return NextResponse.json({ ok: true });

  if (!name || !note) {
    return NextResponse.json({ error: 'Please add your name and a note.' }, { status: 400 });
  }
  if (email && !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'That email address doesn’t look right.' }, { status: 400 });
  }

  // FormSubmit can take 15–50s to answer, so reply to the visitor now and deliver after the
  // response (on Vercel, after() keeps the function alive until the send finishes).
  after(() => deliver({ name, email, note }));

  return NextResponse.json({ ok: true });
}

async function deliver({ name, email, note }: { name: string; email: string; note: string }) {
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(TO_EMAIL)}`, {
      method: 'POST',
      signal: AbortSignal.timeout(120_000),
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: SITE_URL,
        Referer: `${SITE_URL}/`,
      },
      body: JSON.stringify({
        _subject: `Portfolio: hello from ${name}`,
        _template: 'table',
        _captcha: 'false',
        ...(email ? { _replyto: email } : {}),
        name,
        email: email || '(not given)',
        message: note,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
    if (!res.ok || String(data.success) !== 'true') {
      console.error('[contact] FormSubmit rejected the message', res.status, data);
    }
  } catch (error) {
    console.error('[contact] send failed', error);
  }
}
