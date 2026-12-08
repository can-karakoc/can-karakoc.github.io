'use client';

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import gsap from 'gsap';
import { burstAt } from '@/components/bubbles/Bubbles';
import { useLook, type Look } from '@/components/look/Look';
import { useLenis } from '@/components/scroll/SmoothScroll';
import { CheckIcon, CloseButton, Eyebrow, PillButton, Wordmark } from '@/components/ui/ui';
import { MaskLines } from '@/components/motion/Reveal';
import { contact, wordmark } from '@/lib/content';
import './shell.css';

/**
 * The page's chrome: the intro curtain and the contact pop-up, plus the state
 * that connects them. While any of them covers the page, scrolling is locked.
 */

interface ShellApi {
  /** the curtain has lifted; the greeting and the hero cards play in */
  ready: boolean;
  contactOpen: boolean;
  openContact: () => void;
  closeContact: () => void;
  /** close whatever is open and glide to a section */
  go: (id: string) => void;
}

const ShellContext = createContext<ShellApi>({
  ready: true,
  contactOpen: false,
  openContact: () => {},
  closeContact: () => {},
  go: () => {},
});

export const useShell = () => useContext(ShellContext);

export const SECTIONS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

/** set by the layout's inline script before first paint, so a repeat visit skips the curtain */
const INTRO_KEY = 'can:intro';

export function Shell({ children }: { children: ReactNode }) {
  const lenis = useLenis();
  const [ready, setReady] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const locked = !ready || contactOpen;

  // lock scrolling while something covers the page
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('is-locked', locked);
    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    }
  }, [locked, lenis]);

  useEffect(() => () => document.documentElement.classList.remove('is-locked'), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setContactOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = useCallback(
    (id: string) => {
      setContactOpen(false);
      // wait for the lock to lift before gliding
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const target = document.getElementById(id);
          if (!target) return;
          if (lenis) lenis.scrollTo(target, { offset: 0, force: true });
          else target.scrollIntoView({ behavior: 'smooth' });
        }),
      );
    },
    [lenis],
  );

  const api = useMemo<ShellApi>(
    () => ({
      ready,
      contactOpen,
      openContact: () => setContactOpen(true),
      closeContact: () => setContactOpen(false),
      go,
    }),
    [ready, contactOpen, go],
  );

  return (
    <ShellContext.Provider value={api}>
      {children}
      <ContactModal />
      <Loader onDone={() => setReady(true)} />
    </ShellContext.Provider>
  );
}

/* ---------------- the intro curtain ---------------- */

const MIN_VISIBLE = 1400;
const MAX_VISIBLE = 2600;
const EXIT = 850;

/** how the curtain plays in each look */
type CurtainStyle = 'aero' | 'glass' | 'pop' | 'mix';
const CURTAIN: Record<Look, CurtainStyle> = { aero: 'aero', liquid: 'glass', bubbles: 'pop', mix: 'mix' };

/**
 * The intro curtain. Once the page has loaded, and at least 1.4s after it started loading (2.6s at
 * most, and never before its own entrance has played), it opens and the greeting plays in. A repeat
 * visit in the same session gets no curtain, and reduced motion a very short one. It matches the look:
 *
 * - Aero: a light curtain with the wordmark and a thin line filling up, which slides up.
 * - Liquid glass: frosted glass over the page; the orb rises behind it, blurred, and breaks through
 *   the surface with a ripple; then the glass slides up.
 * - Bubbles: the orb inflates like a soap bubble, swells and pops, and the curtain clears.
 * - Glass + bubbles: the orb rises through the glass, then pops as the glass clears.
 */
function Loader({ onDone }: { onDone: () => void }) {
  const look = useLook();
  const style = CURTAIN[look];
  const glass = style === 'glass' || style === 'mix';
  const pops = style === 'pop' || style === 'mix';
  const [phase, setPhase] = useState<'show' | 'exit' | 'gone'>('show');
  const done = useRef(onDone);
  done.current = onDone;
  const root = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLSpanElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);
  const quick = useRef(false);

  // when to open: the page has loaded and the minimum time has passed (or the maximum has)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === '1';
    } catch {
      /* private mode: show it */
    }
    quick.current = seen || reduce;
    const timers: number[] = [];
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      try {
        sessionStorage.setItem(INTRO_KEY, '1');
      } catch {
        /* nothing to remember it in */
      }
      setPhase('exit');
    };

    // the curtain has been up since the first paint, so both limits count from the start of the load
    const since = () => performance.now();
    const begin = () => timers.push(window.setTimeout(finish, seen ? 0 : Math.max(0, (reduce ? 200 : MIN_VISIBLE) - since())));
    if (document.readyState === 'complete') begin();
    else window.addEventListener('load', begin, { once: true });
    timers.push(window.setTimeout(finish, seen ? 0 : Math.max(0, MAX_VISIBLE - since())));

    return () => {
      window.removeEventListener('load', begin);
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  // the entrance: the orb rising through the glass, or inflating
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || style === 'aero') return;
    const slot = el.querySelector<HTMLElement>('.loader-orb-slot');
    const orb = el.querySelector('.loader-orb');
    const word = el.querySelector('.loader-word');
    const ripple = el.querySelector('.loader-ripple');
    if (!slot || !orb || !word) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduce) {
        gsap.set([orb, word], { autoAlpha: 1 });
        return;
      }
      const tl = gsap.timeline({ delay: 0.05 });
      if (glass && under.current) {
        const r = slot.getBoundingClientRect();
        gsap.set(under.current, { left: r.left, top: r.top, width: r.width, height: r.height });
        tl.fromTo(under.current, { y: window.innerHeight * 0.38, scale: 1.4, autoAlpha: 0 }, { y: 0, scale: 1.12, autoAlpha: 1, duration: 0.85, ease: 'power2.out' })
          .to(under.current, { x: 7, duration: 0.42, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0)
          .addLabel('through', '-=0.1')
          .to(under.current, { autoAlpha: 0, scale: 0.9, duration: 0.16, ease: 'power1.in' }, 'through')
          .fromTo(orb, { scale: 0.55, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(2.6)', immediateRender: false }, 'through')
          .fromTo(ripple, { scale: 0.5, autoAlpha: 0.95 }, { scale: 3.4, autoAlpha: 0, duration: 0.85, ease: 'power2.out', immediateRender: false }, 'through')
          .fromTo(word, { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: 0.55, ease: 'expo.out', immediateRender: false }, 'through+=0.1')
          .addLabel('landed', 'through+=0.5');
      } else {
        tl.fromTo(orb, { scale: 0, autoAlpha: 1 }, { scale: 1, duration: 1.2, ease: 'elastic.out(1, 0.42)' })
          .fromTo(word, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' }, 0.2)
          .addLabel('landed', 0.75);
      }
      intro.current = tl;
    }, el);
    return () => {
      intro.current = null;
      ctx.revert();
    };
  }, [style, glass]);

  // the exit
  useEffect(() => {
    if (phase !== 'exit') return;
    const el = root.current;
    // Aero (and every quick exit): the greeting starts now and the curtain slides up in CSS
    if (!el || style === 'aero' || quick.current) {
      done.current();
      const t = window.setTimeout(() => setPhase('gone'), quick.current ? 0 : EXIT);
      return () => clearTimeout(t);
    }
    const orb = el.querySelector<HTMLElement>('.loader-orb');
    const film = el.querySelector('.loader-film');
    const word = el.querySelector('.loader-word');
    // never cut the entrance short: wait until the mark has landed
    const entrance = intro.current;
    const wait = entrance ? Math.max(0, (entrance.labels.landed ?? entrance.duration()) - entrance.time()) : 0;
    const tl = gsap.timeline({ delay: wait + 0.1, onComplete: () => setPhase('gone') });
    if (pops && orb) {
      tl.to(film, { autoAlpha: 1, duration: 0.3, ease: 'power1.out' }, 0)
        .to(orb, { scale: 1.65, duration: 0.36, ease: 'power2.in' }, 0)
        .to(word, { autoAlpha: 0, x: 10, duration: 0.3, ease: 'power2.in' }, 0.05)
        .add(() => {
          const r = orb.getBoundingClientRect();
          burstAt(el, r.left + r.width / 2, r.top + r.height / 2, r.width / 2);
          done.current();
        }, 0.36)
        .to(orb, { scale: 2.2, autoAlpha: 0, duration: 0.12, ease: 'power2.out' }, 0.36)
        .to(el, { autoAlpha: 0, duration: 0.55, ease: 'power2.out' }, 0.42);
    } else {
      tl.add(() => done.current(), 0).to(el, { yPercent: -105, duration: EXIT / 1000, ease: 'power3.inOut' }, 0);
    }
    return () => {
      tl.kill();
    };
  }, [phase, style, pops]);

  if (phase === 'gone') return null;
  return (
    <>
      {glass && <span ref={under} className="loader-under orb" aria-hidden="true" />}
      <div ref={root} className={`loader loader--${style} loader--${phase}`} aria-hidden={phase !== 'show'}>
        <span className="wordmark wordmark--lg loader-mark">
          <span className="loader-orb-slot">
            <span className="loader-ripple" />
            <span className="loader-orb">
              <span className="orb" />
              <span className="soap-film loader-film" />
            </span>
          </span>
          <span className="loader-word">{wordmark}</span>
        </span>
        {style === 'aero' && (
          <span className="loader-track">
            <span className="loader-fill" />
          </span>
        )}
        <span className="sr-only" role="status">
          Loading
        </span>
      </div>
    </>
  );
}

/* ---------------- the contact pop-up ---------------- */

/**
 * A short form that sends the note straight to Can's inbox through /api/contact,
 * without opening the visitor's email app.
 */
function ContactModal() {
  const { contactOpen, closeContact } = useShell();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (contactOpen) {
      const t = window.setTimeout(() => nameRef.current?.focus(), 120);
      return () => clearTimeout(t);
    }
    const t = window.setTimeout(() => {
      setSentTo(null);
      setError(null);
      formRef.current?.reset();
    }, 350);
    return () => clearTimeout(t);
  }, [contactOpen]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: String(data.get('email') ?? '').trim(),
          note: String(data.get('note') ?? '').trim(),
          company: String(data.get('company') ?? ''),
        }),
      });
      const result = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(result.error || 'The message couldn’t be sent. Please try again.');
      setSentTo(name.split(/\s+/)[0] || 'there');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The message couldn’t be sent. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={`modal${contactOpen ? ' is-open' : ''}`} aria-hidden={!contactOpen} inert={!contactOpen}>
      <div className="modal-backdrop" onClick={closeContact} />
      <div className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="contact-title">
        <div className="modal-head">
          <div>
            <Eyebrow>Get in touch</Eyebrow>
            <h2 id="contact-title" className="modal-title">
              <MaskLines lines={['Say hello']} play={contactOpen} stagger={90} duration={800} />
            </h2>
          </div>
          <CloseButton onClick={closeContact} label="Close" />
        </div>

        {sentTo ? (
          <div className="modal-done">
            <span className="modal-check">
              <CheckIcon />
            </span>
            <p className="modal-done-title">Message sent</p>
            <p className="modal-done-text">Thanks, {sentTo}. Your note is on its way and I’ll get back to you soon.</p>
            <PillButton variant="solid" arrow={false} onClick={closeContact}>
              Done
            </PillButton>
          </div>
        ) : (
          <form ref={formRef} className="modal-form" onSubmit={submit}>
            <label className="field">
              <span className="field-label">Your name</span>
              <input ref={nameRef} name="name" type="text" autoComplete="name" placeholder="Alex Rivera" required />
            </label>
            <label className="field">
              <span className="field-label">Your email</span>
              <input name="email" type="email" autoComplete="email" placeholder="you@email.com" />
            </label>
            <label className="field">
              <span className="field-label">What’s on your mind?</span>
              <textarea name="note" rows={4} placeholder="A role, a project, a question about one of the tools…" required />
            </label>
            <label className="field-trap" aria-hidden="true">
              Company
              <input name="company" type="text" tabIndex={-1} autoComplete="off" />
            </label>
            <div className="modal-actions">
              <PillButton type="submit" variant="solid" disabled={sending}>
                {sending ? 'Sending…' : 'Send message'}
              </PillButton>
              {error ? (
                <p className="modal-hint modal-error" role="alert">
                  {error} Or write to <a href={`mailto:${contact.email}`}>{contact.email}</a>.
                </p>
              ) : (
                <p className="modal-hint">Goes straight to my inbox.</p>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
