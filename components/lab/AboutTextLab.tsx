'use client';

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { about } from '@/lib/content';
import './about-text-lab.css';

gsap.registerPlugin(SplitText, ScrambleTextPlugin, ScrollTrigger);

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** blue at the computing end, green at the biology end, as on the home page */
const BLUE = '#1a63c2';
const GREEN = '#23805b';
const between = gsap.utils.interpolate(BLUE, GREEN) as (p: number) => string;

/* ---------------- A · flip board: the key words flip through what they can be, on a loop ---------------- */

const charSpans = (word: string) =>
  word
    .split('')
    .map((c) => `<span class="fc">${c === ' ' ? '&nbsp;' : c}</span>`)
    .join('');

function FlipWord({ words, offset = 0 }: { words: string[]; offset?: number }) {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || still()) return;
    const face = el.querySelector<HTMLElement>('.flip-face')!;
    const ruler = el.querySelector<HTMLElement>('.flip-ruler')!;
    const style = getComputedStyle(el);
    const pad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    let i = 0;
    let busy = false;
    face.innerHTML = charSpans(words[0]);
    gsap.set(el, { width: face.offsetWidth + pad });
    const flip = () => {
      if (busy) return;
      busy = true;
      const next = (i + 1) % words.length;
      ruler.innerHTML = charSpans(words[next]);
      gsap
        .timeline({ onComplete: () => void (busy = false) })
        .to(face.children, { rotationX: 90, autoAlpha: 0, duration: 0.3, stagger: 0.018, ease: 'power2.in' })
        .to(el, { width: ruler.offsetWidth + pad, duration: 0.5, ease: 'power3.inOut' }, 0.12)
        .add(() => {
          i = next;
          face.innerHTML = charSpans(words[i]);
        })
        .fromTo(
          () => face.children,
          { rotationX: -90, autoAlpha: 0 },
          { rotationX: 0, autoAlpha: 1, duration: 0.6, stagger: 0.026, ease: 'back.out(2.4)', immediateRender: false },
        );
    };
    // flips on its own every few seconds, and at once when pointed at
    const loop = gsap.delayedCall(2.4 + offset, function tick() {
      flip();
      loop.restart(true);
    });
    el.addEventListener('pointerenter', flip);
    return () => {
      loop.kill();
      el.removeEventListener('pointerenter', flip);
      gsap.killTweensOf([el, face.children]);
    };
  }, [words, offset]);
  return (
    <span ref={root} className="flip">
      <span className="flip-face">{words[0]}</span>
      <span className="flip-ruler" />
    </span>
  );
}

function FlipBoard() {
  return (
    <>
      <p className="sr-only">{about.text}</p>
      <p className="lab-text flip-text" aria-hidden="true">
        I studied <FlipWord words={['computer science', 'data science']} /> at UC Berkeley, with an emphasis in computational methods in molecular
        and genomic biology. Now I build <FlipWord words={['protein viewers', 'embedding search', 'data pipelines']} offset={1.2} /> where
        machine learning meets biology.
      </p>
    </>
  );
}

/* ---------------- B · magnetic letters: the letters near the cursor lift and turn toward it ---------------- */

function Magnetic() {
  const root = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || still()) return;
    const split = SplitText.create(el, { type: 'words,chars', charsClass: 'mc' });
    const chars = split.chars as HTMLElement[];
    const n = chars.length;
    gsap.set(chars, { transformPerspective: 520 });
    const sets = chars.map((c) => gsap.quickSetter(c, 'css') as (vars: gsap.TweenVars) => void);
    const cx = new Float32Array(n);
    const cy = new Float32Array(n);
    // every letter is a small spring on four channels (lift, tilt across, tilt up, glow): it chases
    // its target near the cursor, and overshoots a little on the way back down
    const pos = new Float32Array(n * 4);
    const vel = new Float32Array(n * 4);
    const live = new Uint8Array(n);
    const R = 130;
    const STIFF = 0.13;
    const DAMP = 0.74;
    let px = 0;
    let py = 0;
    let on = false;
    let stale = true;
    let awake = false;
    let release = 0;

    const measure = () => {
      chars.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        cx[i] = r.left + r.width / 2;
        cy[i] = r.top + r.height / 2;
      });
      stale = false;
    };

    const tick = () => {
      if (on && stale) measure();
      let moving = false;
      for (let i = 0; i < n; i++) {
        let tz = 0;
        let tx = 0;
        let ty = 0;
        let tk = 0;
        if (on) {
          const dx = px - cx[i];
          const dy = py - cy[i];
          const d = Math.hypot(dx, dy);
          if (d < R) {
            const k = (1 - d / R) ** 2;
            tz = k * 52;
            tx = (-dy / R) * 70 * k;
            ty = (dx / R) * 70 * k;
            tk = k;
          }
        }
        const j = i * 4;
        vel[j] = vel[j] * DAMP + (tz - pos[j]) * STIFF;
        vel[j + 1] = vel[j + 1] * DAMP + (tx - pos[j + 1]) * STIFF;
        vel[j + 2] = vel[j + 2] * DAMP + (ty - pos[j + 2]) * STIFF;
        vel[j + 3] = vel[j + 3] * DAMP + (tk - pos[j + 3]) * STIFF;
        pos[j] += vel[j];
        pos[j + 1] += vel[j + 1];
        pos[j + 2] += vel[j + 2];
        pos[j + 3] += vel[j + 3];
        const busy =
          Math.abs(pos[j]) + Math.abs(pos[j + 1]) + Math.abs(pos[j + 2]) + Math.abs(vel[j]) + Math.abs(vel[j + 1]) + Math.abs(vel[j + 2]) > 0.02;
        if (busy || live[i]) {
          sets[i]({ z: busy ? pos[j] : 0, rotationX: busy ? pos[j + 1] : 0, rotationY: busy ? pos[j + 2] : 0 });
          chars[i].style.setProperty('--k', busy ? Math.max(0, pos[j + 3]).toFixed(3) : '0');
          live[i] = busy ? 1 : 0;
          if (busy) moving = true;
        }
      }
      if (!moving && !on) sleep();
    };
    const wake = () => {
      if (awake) return;
      awake = true;
      gsap.ticker.add(tick);
    };
    const sleep = () => {
      awake = false;
      gsap.ticker.remove(tick);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      px = event.clientX;
      py = event.clientY;
      on = true;
      wake();
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      on = false;
    };
    // on a phone a tap ripples the letters around the finger
    const tap = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') return;
      px = event.clientX;
      py = event.clientY;
      on = true;
      stale = true;
      wake();
      window.clearTimeout(release);
      release = window.setTimeout(() => (on = false), 380);
    };
    const restale = () => (stale = true);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointerdown', tap);
    window.addEventListener('scroll', restale, { passive: true });
    window.addEventListener('resize', restale);
    return () => {
      sleep();
      window.clearTimeout(release);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointerdown', tap);
      window.removeEventListener('scroll', restale);
      window.removeEventListener('resize', restale);
      split.revert();
    };
  }, []);
  return (
    <p ref={root} className="lab-text magnet-text">
      {about.text}
    </p>
  );
}

/* ---------------- C · decode: the key phrases scramble and resolve, in their own alphabets ---------------- */

type Tone = 'code' | 'bio' | 'meet' | 'tool';
const PHRASES: { text: string; chars: string; tone: Tone }[] = [
  { text: 'computer science and data science', chars: '01', tone: 'code' },
  { text: 'molecular and genomic biology', chars: 'acgt', tone: 'bio' },
  { text: 'machine learning meets biology', chars: '01acgt', tone: 'meet' },
  { text: 'protein viewers', chars: 'acdefghiklmnpqrstvwy', tone: 'tool' },
  { text: 'embedding search', chars: '0123456789.-', tone: 'tool' },
  { text: 'data pipelines', chars: '{}[]<>/=', tone: 'tool' },
];

function Decode() {
  const root = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || still()) return;
    const phrases = Array.from(el.querySelectorAll<HTMLElement>('.dc'));
    const running = new WeakSet<HTMLElement>();
    gsap.set(el.querySelectorAll('.dw'), { transformPerspective: 480 });
    const decode = (phrase: HTMLElement) => {
      if (running.has(phrase)) return;
      running.add(phrase);
      const set = phrase.dataset.chars ?? '01';
      const words = Array.from(phrase.querySelectorAll<HTMLElement>('.dw'));
      // the words keep their width while they scramble, so the paragraph never reflows
      words.forEach((w) => {
        w.style.width = `${w.offsetWidth}px`;
        w.classList.add('is-decoding');
      });
      const tl = gsap.timeline({
        onComplete: () => {
          words.forEach((w) => {
            w.style.width = '';
            w.classList.remove('is-decoding');
          });
          running.delete(phrase);
        },
      });
      words.forEach((w, i) => {
        tl.fromTo(w, { rotationX: -75, z: -24 }, { rotationX: 0, z: 0, duration: 0.75, ease: 'back.out(2.2)' }, i * 0.09).to(
          w,
          { duration: 1, scrambleText: { text: w.dataset.word ?? '', chars: set, revealDelay: 0.3, speed: 0.7 }, ease: 'none' },
          i * 0.09,
        );
      });
    };
    const onEnter = (event: Event) => decode(event.currentTarget as HTMLElement);
    phrases.forEach((p) => p.addEventListener('pointerenter', onEnter));
    // now and then one decodes by itself, so the paragraph shows that it can
    const idle = gsap.delayedCall(2, function tick() {
      decode(phrases[Math.floor(Math.random() * phrases.length)]);
      idle.restart(true);
    });
    return () => {
      idle.kill();
      phrases.forEach((p) => p.removeEventListener('pointerenter', onEnter));
    };
  }, []);

  // the paragraph, with its key phrases marked and each phrase's words in their own spans
  const parts: ReactNode[] = [];
  let rest = about.text;
  PHRASES.forEach((ph, n) => {
    const at = rest.indexOf(ph.text);
    if (at < 0) return;
    const words = ph.text.split(' ');
    parts.push(rest.slice(0, at));
    rest = rest.slice(at + ph.text.length);
    // the punctuation after a phrase stays on the line with its last word
    const stop = rest.match(/^[,.:;!?]+/)?.[0] ?? '';
    rest = rest.slice(stop.length);
    parts.push(
      <span key={n} className={`dc dc--${ph.tone}`} data-chars={ph.chars}>
        {words.map((w, i) => (
          <Fragment key={i}>
            <span className="dwrap">
              <span className="dw" data-word={w} style={ph.tone === 'meet' ? { color: between(i / (words.length - 1)) } : undefined}>
                {w}
              </span>
              {i === words.length - 1 && stop ? <span className="dstop">{stop}</span> : null}
            </span>
            {i < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>,
    );
  });
  parts.push(rest);

  return (
    <p ref={root} className="lab-text decode-text">
      {parts}
    </p>
  );
}

/* ---------------- D · fold and wave: the lines fold up into place, the meeting point waves, words pop ---------------- */

const MEET = 'machine learning meets biology';

function FoldWave({ replay }: { replay: number }) {
  const root = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || still()) return;
    let alive = true;
    let split: SplitText | undefined;
    let wave: gsap.core.Tween | undefined;
    let folded = false;
    let words: HTMLElement[] = [];
    const pop = (event: Event) =>
      gsap.to(event.currentTarget as HTMLElement, { z: 12, y: -7, rotationX: -16, '--k': 1, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
    const drop = (event: Event) =>
      gsap.to(event.currentTarget as HTMLElement, { z: 0, y: 0, rotationX: 0, '--k': 0, duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
    const unbind = () =>
      words.forEach((w) => {
        w.removeEventListener('pointerenter', pop);
        w.removeEventListener('pointerleave', drop);
      });

    // split once the face has loaded, so the lines are the real lines; re-split when they rewrap
    document.fonts.ready.then(() => {
      if (!alive) return;
      split = SplitText.create(el, {
        type: 'lines,words,chars',
        linesClass: 'fl',
        wordsClass: 'fw',
        charsClass: 'fch',
        autoSplit: true,
        onSplit(self) {
          unbind();
          wave?.kill();
          words = self.words as HTMLElement[];
          gsap.set(self.lines, { transformPerspective: 900, transformOrigin: '50% 0%' });
          gsap.set(words, { transformPerspective: 520 });
          const waveChars = Array.from(el.querySelectorAll<HTMLElement>('.wave .fch'));
          waveChars.forEach((c, i) => gsap.set(c, { transformPerspective: 380, color: between(i / Math.max(1, waveChars.length - 1)) }));
          wave = gsap.to(waveChars, {
            y: -5,
            rotationX: 32,
            duration: 0.6,
            ease: 'sine.inOut',
            stagger: { each: 0.045, repeat: -1, yoyo: true },
            paused: !folded,
          });
          words.forEach((w) => {
            w.addEventListener('pointerenter', pop);
            w.addEventListener('pointerleave', drop);
          });
          return gsap.from(self.lines, {
            rotationX: -84,
            yPercent: 40,
            autoAlpha: 0,
            duration: 1.05,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
            onComplete: () => {
              folded = true;
              wave?.play();
            },
          });
        },
      });
    });
    return () => {
      alive = false;
      unbind();
      wave?.kill();
      split?.revert();
    };
  }, [replay]);
  const [before, after] = about.text.split(MEET);
  return (
    <p ref={root} className="lab-text fold-text" key={replay}>
      {before}
      <span className="wave">{MEET}</span>
      {after}
    </p>
  );
}

/* ---------------- the page ---------------- */

function Option({
  letter,
  name,
  kind,
  note,
  children,
  action,
}: {
  letter: string;
  name: string;
  kind: string;
  note: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="lab-option" aria-labelledby={`option-${letter}`}>
      <header className="lab-option-head">
        <span className="lab-letter" aria-hidden="true">
          {letter}
        </span>
        <div className="lab-option-copy">
          <h2 id={`option-${letter}`}>{name}</h2>
          <p className="lab-kind">{kind}</p>
          <p>{note}</p>
        </div>
        {action}
      </header>
      <div className="lab-stage">{children}</div>
    </section>
  );
}

/**
 * Four directions for the about paragraph, live, to choose from: each a different kind of 3D,
 * interactive type with GSAP (SplitText, ScrambleText, ScrollTrigger), some on a loop and some
 * under the cursor. The home page keeps its paragraph until one is chosen.
 */
export function AboutTextLab() {
  const [replay, setReplay] = useState(0);
  return (
    <div className="lab-about">
      <main className="lab-about-inner">
        <header className="lab-about-head">
          <p className="lab-about-kicker">Lab · About text</p>
          <h1>Four directions for the About paragraph</h1>
          <p>
            Each one is live, with the real paragraph: point at the words (on a phone, tap them). They can be mixed, for example the flips of A with
            the pops of D.
          </p>
          <nav className="lab-about-links" aria-label="Lab">
            <Link href="/#about">Back to the home page</Link>
            <Link href="/lab">All of the lab</Link>
          </nav>
        </header>

        <Option
          letter="A"
          name="Flip board"
          kind="Loops, and on hover"
          note="The key words flip through what they can be, letter by letter in 3D like a departures board, and the sentence makes room for each. Point at one to flip it now."
        >
          <FlipBoard />
        </Option>
        <Option
          letter="B"
          name="Magnetic letters"
          kind="On hover"
          note="The letters near the cursor lift toward you and turn to face it, then spring back with a little wobble. Sweep across the paragraph."
        >
          <Magnetic />
        </Option>
        <Option
          letter="C"
          name="Decode"
          kind="On hover, and now and then by itself"
          note="The key phrases tip up and scramble through their own alphabets before they settle: binary for the computing, the four DNA bases for the biology, the amino acid letters for the proteins."
        >
          <Decode />
        </Option>
        <Option
          letter="D"
          name="Fold and wave"
          kind="On arrival, a loop, and on hover"
          note="The lines fold up into place as the paragraph arrives, “machine learning meets biology” keeps a gentle 3D wave from blue to green, and any word you point at pops toward you."
          action={
            <button type="button" className="lab-replay" onClick={() => setReplay((n) => n + 1)}>
              Replay
            </button>
          }
        >
          <FoldWave replay={replay} />
        </Option>
      </main>
    </div>
  );
}
