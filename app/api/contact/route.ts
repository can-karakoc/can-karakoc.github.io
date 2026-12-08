import { NextResponse } from 'next/server';

/**
 * Delivers the contact form straight to Can's inbox through Resend (https://resend.com).
 *
 * Needs RESEND_API_KEY in the environment (.env.local locally, Vercel project settings live).
 * Without a verified domain, Resend only sends from onboarding@resend.dev, and only to the
 * email address the Resend account was created with, so that account must use TO_EMAIL.
 * After verifying cankarakoc.com in Resend, set CONTACT_FROM_EMAIL to e.g.
 * "Portfolio <hello@cankarakoc.com>".
 */
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const TO_EMAIL = process.env.CONTACT_TO_EMAIL || 'cankarakoc103@gmail.com';
const FROM_EMAIL = process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SEND_FAILED = 'The message couldn’t be sent. Please try again.';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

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

  if (!RESEND_API_KEY) {
    console.error('[contact] RESEND_API_KEY is not set');
    return NextResponse.json({ error: SEND_FAILED }, { status: 500 });
  }

  const text = `${note}\n\n— ${name}${email ? ` (${email})` : ''}`;
  const html = `<p style="white-space:pre-wrap">${escapeHtml(note)}</p><p>— ${escapeHtml(name)}${
    email ? ` (<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>)` : ''
  }</p>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(10_000),
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [TO_EMAIL],
        subject: `Portfolio: hello from ${name}`,
        text,
        html,
        ...(email ? { reply_to: email } : {}),
      }),
    });

    if (!res.ok) {
      console.error('[contact] Resend rejected the message', res.status, await res.text().catch(() => ''));
      return NextResponse.json({ error: SEND_FAILED }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[contact] send failed', error);
    return NextResponse.json({ error: SEND_FAILED }, { status: 502 });
  }
}
