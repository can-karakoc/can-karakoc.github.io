'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import gsap from 'gsap';
import { usePathname } from 'next/navigation';
import { SoapField, type Soap } from '@/components/bubbles/Bubbles';
import { LensField, type Drop } from '@/components/liquid/Liquid';
import { soapy, useLook } from '@/components/look/Look';
import { MaskLines, MaskWords, Rise } from '@/components/motion/Reveal';
import { SECTIONS, useShell } from '@/components/shell/Shell';
import { Mark } from '@/components/ui/ui';
import { greeting, heroLine, wordmark } from '@/lib/content';
import { motion } from '@/lib/motion';
import { Aurora } from './Aurora';
import { WeatherWidget } from './WeatherWidget';

/** the glass droplets over the greeting (Liquid glass), placed along the line */
const HERO_DROPS: Drop[] = [
  { size: 230, x: 0.62, y: 0.5 },
  { size: 150, x: 0.2, y: 0.42 },
  { size: 108, x: 0.88, y: 0.58 },
  { size: 82, x: 0.4, y: 0.62 },
];

/** the soap bubbles in the greeting's card (Bubbles) */
const HERO_SOAPS: Soap[] = [
  { r: 74, x: 0.78, y: 0.34 },
  { r: 52, x: 0.12, y: 0.52 },
  { r: 38, x: 0.46, y: 0.22 },
  { r: 96, x: 0.62, y: 0.6 },
  { r: 30, x: 0.9, y: 0.7 },
  { r: 58, x: 0.3, y: 0.74 },
  { r: 24, x: 0.24, y: 0.3 },
  { r: 44, x: 0.95, y: 0.2 },
  { r: 34, x: 0.54, y: 0.82 },
];

/** a label that rolls up to a blue copy of itself on hover, as on the current site's nav */
function RollText({ children }: { children: string }) {
  return (
    <span className="roll-clip">
      <span className="roll-a">{children}</span>
      <span className="roll-b" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

function RollLink({ href, children }: { href: string; children: string }) {
  return (
    <a className="roll" href={href}>
      <RollText>{children}</RollText>
    </a>
  );
}

/**
 * The header: the logo (the bubble and "can") on the left and the links on the right, on every
 * screen size (there is no menu to open). It sits inside the greeting's card, or floats as a pill of
 * glass. On a project's page the links lead back to the home page's sections.
 */
export function SiteHeader() {
  const { openContact } = useShell();
  const home = usePathname() === '/';
  return (
    <header className="site-header">
      <a className="site-brand" href={home ? '#top' : '/'} aria-label={home ? 'Back to the top' : 'Home'}>
        <Mark className="site-orb" />
        <span className="site-name">{wordmark}</span>
      </a>
      <nav className="site-nav" aria-label="Sections">
        {SECTIONS.filter((s) => s.id !== 'contact').map((s) => (
          <RollLink key={s.id} href={home ? `#${s.id}` : `/#${s.id}`}>
            {s.label}
          </RollLink>
        ))}
        <button type="button" className="roll" onClick={openContact}>
          <RollText>Get in touch</RollText>
        </button>
      </nav>
    </header>
  );
}

/** the last word of the line, swapping every few seconds and rolling up out of a mask */
function RotatingWord({ words, play }: { words: string[]; play: boolean }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!play || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % words.length), motion.rotate.every);
    return () => clearInterval(id);
  }, [play, words.length]);
  return (
    <span className="rot">
      {words.map((word, i) => (
        <span
          key={word}
          className={`rot-word${i === index ? ' is-on' : ''}${i === (index - 1 + words.length) % words.length ? ' is-off' : ''}`}
        >
          {word}
        </span>
      ))}
    </span>
  );
}

/**
 * On a computer with a mouse, the greeting's letters stretch downward under the cursor in a bell
 * curve, like a normal distribution: each letter hangs from the top of its own ink and its bottom is
 * pulled down along the curve, the nearest one furthest (to over twice the capitals' height), the
 * ones either side less and less, about seven letters in all, so the letters' bottoms trace the bell
 * exactly; they spring back (with a small overshoot) as it moves on or leaves. Each letter runs on a
 * spring on GSAP's ticker, which stops once they are all at rest. It starts once the greeting has
 * landed; on touch screens and with reduced motion nothing changes.
 */
function useStretch(ref: RefObject<HTMLElement | null>, on: boolean) {
  useEffect(() => {
    const title = ref.current;
    if (!title || !on) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const letters = [...title.querySelectorAll<HTMLElement>('.ch')];
    if (!letters.length) return;
    title.classList.add('is-stretchy');
    const { stretch: MAX, reach: REACH, stiffness: K, damping: C } = motion.stretch;

    // each letter's spring: how far its bottom is pulled down, as a share of the bell's full drop
    const springs = letters.map(() => ({ v: 0, speed: 0, aim: 0 }));
    let centres: number[] = [];
    let heights: number[] = [];
    const size = () => parseFloat(getComputedStyle(title).fontSize);
    let drop = size() * 0.72 * MAX;
    let reach = size() * REACH;
    const ink = document.createElement('canvas').getContext('2d');

    const apply = () =>
      springs.forEach((s, i) => {
        // stretched down from the top of its ink, and a touch narrower, as if pulled; springing back,
        // it squashes no more than a capital would
        const ratio = drop / (heights[i] || drop);
        const pull = s.v >= 0 ? s.v * ratio : s.v * Math.min(ratio, 1.25);
        gsap.set(letters[i], { scaleY: 1 + pull, scaleX: 1 - s.v * 0.14 });
      });

    // where each letter is, and the top and height of its ink (the type's own measures, read on a
    // canvas, from the line's baseline), measured with the letters at rest
    const measure = () => {
      gsap.set(letters, { clearProps: 'transform' });
      const style = getComputedStyle(title);
      const px = parseFloat(style.fontSize);
      const probe = document.createElement('span');
      probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      title.appendChild(probe);
      const baseline = probe.getBoundingClientRect().bottom;
      probe.remove();
      if (ink) ink.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      centres = [];
      heights = [];
      letters.forEach((el) => {
        const r = el.getBoundingClientRect();
        const glyph = ink?.measureText(el.textContent ?? '');
        const top = baseline - (glyph ? glyph.actualBoundingBoxAscent : px * 0.72);
        const bottom = baseline + (glyph ? glyph.actualBoundingBoxDescent : 0);
        centres.push(r.left + r.width / 2);
        heights.push(Math.max(1, bottom - top));
        gsap.set(el, { transformOrigin: `50% ${top - r.top}px` });
      });
      drop = px * 0.72 * MAX;
      reach = px * REACH;
      apply();
    };

    let running = false;
    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(0.05, deltaMs / 1000);
      let moving = false;
      springs.forEach((s) => {
        s.speed += (K * (s.aim - s.v) - C * s.speed) * dt;
        s.v += s.speed * dt;
        if (Math.abs(s.aim - s.v) > 0.0005 || Math.abs(s.speed) > 0.0005) moving = true;
        else {
          s.v = s.aim;
          s.speed = 0;
        }
      });
      apply();
      if (!moving) {
        gsap.ticker.remove(tick);
        running = false;
      }
    };
    const wake = () => {
      if (running) return;
      running = true;
      gsap.ticker.add(tick);
    };

    // the window listens, not the title, so a bubble drifting over the letters does not stop it
    let inside = false;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const box = title.getBoundingClientRect();
      const over = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom + drop;
      if (!over) {
        if (inside) leave();
        return;
      }
      if (!inside || !centres.length) measure();
      inside = true;
      springs.forEach((s, i) => {
        const d = (event.clientX - centres[i]) / reach;
        s.aim = Math.exp(-d * d);
      });
      wake();
    };
    const leave = () => {
      inside = false;
      springs.forEach((s) => (s.aim = 0));
      wake();
    };
    const resize = () => {
      centres = [];
    };

    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('resize', resize);
      gsap.ticker.remove(tick);
      gsap.set(letters, { clearProps: 'transform,transformOrigin' });
      title.classList.remove('is-stretchy');
    };
  }, [ref, on]);
}

/**
 * The greeting's card: the current site's aurora with its bubbles and grid, the greeting huge across
 * the top in Plus Jakarta Sans, the current site's line with its rotating word, and the frosted
 * cards along the bottom. Everything here waits for the intro curtain to lift.
 */
export function Hero() {
  const { ready } = useShell();
  const look = useLook();
  const title = useRef<HTMLHeadingElement>(null);

  // the droplets wait until the greeting has landed, so they magnify it whole
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setLanded(true), 1700);
    return () => clearTimeout(t);
  }, [ready]);
  useStretch(title, landed);

  return (
    <section className="card home-hero" id="top" aria-labelledby="hero-title">
      <Aurora bubbles={look === 'aero'} />

      <SiteHeader />

      <div className="hero-title-wrap">
        <h1 ref={title} id="hero-title" className="hero-title">
          <MaskWords text={greeting} play={ready} stagger={140} duration={1100} letters />
        </h1>
      </div>

      <div className="hero-bottom">
        <p className="hero-line">
          <MaskLines
            lines={heroLine.lines}
            play={ready}
            delay={350}
            stagger={110}
            duration={900}
            last={
              <>
                {heroLine.lead} <RotatingWord words={heroLine.words} play={ready} />
              </>
            }
            lastText={`${heroLine.lead} ${heroLine.words.join(' ')}`}
          />
        </p>
        <Rise gate={ready} delay={700} className="hero-live">
          <WeatherWidget />
        </Rise>
      </div>

      {look === 'liquid' && <LensField target=".hero-title" drops={HERO_DROPS} ready={landed} />}
      {soapy(look) && landed && <SoapField soaps={HERO_SOAPS} />}
    </section>
  );
}
