'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MutableRefObject, type PointerEvent, type ReactNode } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LiquidLayer } from '@/components/liquid/Liquid';
import { glassy, soapy, useLook } from '@/components/look/Look';
import { useTilt } from '@/components/motion/useTilt';
import { ArrowButton, Dots } from '@/components/ui/ui';
import { about, aboutStory, gradPhoto, manifesto, type StoryBeat, type StoryChapter } from '@/lib/content';
import { Helix } from './Helix';

gsap.registerPlugin(ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Where a beat's words are as they fade in, hold and fade out: the height of their middle on the
 * screen, in % from the top. On a phone they only fade in, under their picture.
 */
const FADE = {
  wide: { from: 108, full: 74, fading: 46, gone: 24 },
  narrow: { from: 104, full: 84 },
};

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- the pictures that hold still beside the words ---------------- */

/** where each card sits in the hand: in front, leaning right; behind, leaning left and peeking out */
const HAND = {
  front: { xPercent: 14, yPercent: 0, rotation: 6, scale: 1 },
  back: { xPercent: -22, yPercent: -4, rotation: -8, scale: 0.96 },
};

/**
 * Graduation day as two cards held in a hand, fanned from a grip below them: the Berkeley card (in
 * Berkeley Blue with a band of California Gold: the school, the degree and the year) and the photo,
 * as a print. Clicking the hand (or the button over it, from the keyboard) brings the card behind to
 * the front: it rises out of the hand and drops in front while the other slips back (with reduced
 * motion they simply change places). The hand leans toward the cursor, and the card behind peeks up
 * while it is pointed at.
 */
function GradHand() {
  const tilt = useTilt<HTMLDivElement>({ tilt: 4, follow: 6, lift: 1.01 });
  const card = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const swap = useRef<gsap.core.Timeline | null>(null);
  const [front, setFront] = useState<'card' | 'photo'>('card');
  const { degree } = about;

  useLayoutEffect(() => {
    gsap.set(card.current, { ...HAND.front, zIndex: 2 });
    gsap.set(photo.current, { ...HAND.back, zIndex: 1 });
    return () => {
      swap.current?.kill();
    };
  }, []);

  const turn = () => {
    const up = front === 'card' ? photo.current : card.current;
    const down = front === 'card' ? card.current : photo.current;
    if (!up || !down) return;
    setFront(front === 'card' ? 'photo' : 'card');
    swap.current?.kill();
    if (still()) {
      gsap.set(up, { ...HAND.front, zIndex: 2 });
      gsap.set(down, { ...HAND.back, zIndex: 1 });
      return;
    }
    swap.current = gsap
      .timeline()
      .to(up, { xPercent: -16, yPercent: -18, rotation: -10, scale: 1, duration: 0.3, ease: 'power2.out' }, 0)
      .to(down, { xPercent: 4, yPercent: 3, rotation: 2, scale: 0.98, duration: 0.3, ease: 'power2.out' }, 0)
      .set(up, { zIndex: 2 }, 0.3)
      .set(down, { zIndex: 1 }, 0.3)
      .to(up, { ...HAND.front, duration: 0.75, ease: 'expo.out' }, 0.3)
      .to(down, { ...HAND.back, duration: 0.75, ease: 'expo.out' }, 0.3);
  };

  return (
    <div ref={tilt} className="hand">
      <div ref={card} className={`hand-card${front === 'card' ? '' : ' is-back'}`}>
        <div className="hand-lift ucard">
          <span className="berk-band" aria-hidden="true" />
          <p className="ucard-school">{degree.school}</p>
          <span className="ucard-big" aria-hidden="true">
            ’{degree.year.slice(2)}
          </span>
          <p className="ucard-degree">{degree.title}</p>
          <p className="ucard-year">
            <span>Class of</span> {degree.year}
          </p>
        </div>
      </div>
      <div ref={photo} className={`hand-card${front === 'photo' ? '' : ' is-back'}`}>
        <figure className="hand-lift pcard">
          <img src={gradPhoto.src} alt={gradPhoto.alt} loading="lazy" draggable={false} />
        </figure>
      </div>
      <button
        type="button"
        className="hand-switch"
        onClick={turn}
        aria-label={front === 'card' ? 'Bring the photo to the front' : 'Bring the Berkeley card to the front'}
      />
    </div>
  );
}

/** the glass helix on its own, turned further by the scroll */
function HelixBox({ spin }: { spin: MutableRefObject<number> }) {
  const look = useLook();
  return (
    <div className="helix-box">
      <Helix pops={soapy(look)} spinBy={spin} />
    </div>
  );
}

/**
 * How I design, as a carousel of three cards: product-focused, research-driven and user-centric.
 * The current card stands in the middle with the others waiting to either side; the arrows, the
 * dots, a swipe or a click on a waiting card move it on (from the last, the next goes back round to
 * the first).
 */
function ManifestoCarousel() {
  const look = useLook();
  const liquid = glassy(look);
  const glass = liquid ? <LiquidLayer radius={999} /> : undefined;
  const [index, setIndex] = useState(0);
  const count = manifesto.length;
  const go = (to: number) => setIndex(((to % count) + count) % count);

  // a swipe (touch or pen; a mouse uses the arrows, the dots or the cards to the side)
  const startX = useRef<number | null>(null);
  const press = (e: PointerEvent) => {
    startX.current = e.pointerType === 'mouse' ? null : e.clientX;
  };
  const release = (e: PointerEvent) => {
    const from = startX.current;
    startX.current = null;
    if (from === null) return;
    const dx = e.clientX - from;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <div className="mcar" aria-label="How I design" role="group">
      <div className="mcar-view" onPointerDown={press} onPointerUp={release} onPointerCancel={() => (startX.current = null)}>
        {manifesto.map((m, i) => {
          const d = i - index;
          return (
            <article
              key={m.id}
              className={`mcard${d === 0 ? ' is-on' : ''}`}
              style={
                {
                  '--tone': m.tone,
                  transform: `translateX(${d * 94}%) scale(${d === 0 ? 1 : 0.9})`,
                  opacity: d === 0 ? 1 : Math.abs(d) === 1 ? 0.5 : 0,
                } as CSSProperties
              }
              onClick={d === 0 ? undefined : () => go(i)}
            >
              <img className="mcard-mark" src={m.icon} alt="" draggable={false} />
              <p className="mcard-n">
                {pad(i + 1)} / {pad(count)}
              </p>
              <h4 className="mcard-title">{m.title}</h4>
              <p className="mcard-text">{m.text}</p>
            </article>
          );
        })}
      </div>
      <div className="about-controls mcar-controls">
        <ArrowButton back label="Previous principle" onClick={() => go(index - 1)} className={liquid ? 'is-liquid' : ''} layer={glass} />
        {/* frosted in every look, like the hobbies' controls */}
        <div className="deck-meta deck-meta--plain glass">
          <Dots count={count} index={index} onSelect={go} label="Design principles" />
        </div>
        <ArrowButton
          variant={liquid ? 'outline' : 'solid'}
          label="Next principle"
          onClick={() => go(index + 1)}
          className={liquid ? 'is-liquid' : ''}
          layer={glass}
        />
      </div>
    </div>
  );
}

/* ---------------- the words ---------------- */

/** a title, with its hyphenated words (human-centered) kept whole when it wraps */
const whole = (text: string) =>
  text.split(/(\S+-\S+)/).map((part, i) =>
    part.includes('-') ? (
      <span key={i} style={{ whiteSpace: 'nowrap' }}>
        {part}
      </span>
    ) : (
      part
    ),
  );

function Beat({ chapter, n, beat, i }: { chapter: StoryChapter; n: number; beat: StoryBeat; i: number }) {
  const id = `story-${chapter.id}`;
  return (
    <div className="beat" data-beat={i}>
      <div className="beat-inner">
        {i === 0 && (
          <p className="beat-kicker">
            <span className="beat-n">{pad(n)}</span>
            {chapter.label}
          </p>
        )}
        {i === 0 ? (
          <h3 id={id} className="beat-title">
            {whole(beat.title)}
          </h3>
        ) : (
          <p className="beat-title">{whole(beat.title)}</p>
        )}
        <p className="beat-text">{beat.text}</p>
        {beat.links && (
          <ul className="beat-links">
            {beat.links.map((l) => (
              <li key={l.href}>
                {l.external ? (
                  <a href={l.href} target="_blank" rel="noreferrer" className="beat-link">
                    {l.label}
                    <span className="beat-link-go" aria-hidden="true">
                      ↗
                    </span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <Link href={l.href} className="beat-link">
                    {l.label}
                    <span className="beat-link-go" aria-hidden="true">
                      →
                    </span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/**
 * A chapter: its picture holds still in the middle of the screen for a moment (CSS sticky) while its
 * words pass beside it, fading in as they rise toward the middle and out as they leave (GSAP,
 * scrubbed to the scroll). The picture rises into place as the chapter arrives and fades as it goes;
 * the helix also turns with the scroll.
 * Chapters swap sides as they go, each starting a little before the last one ends. On phones the
 * picture comes first and the words follow it.
 */
function Chapter({ chapter, n, flip }: { chapter: StoryChapter; n: number; flip: boolean }) {
  const root = useRef<HTMLElement>(null);
  const spin = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const beats = [...el.querySelectorAll<HTMLElement>('.beat')];
    const mm = gsap.matchMedia();
    mm.add(
      { wide: '(min-width: 740px)', narrow: '(max-width: 739px)', moving: '(prefers-reduced-motion: no-preference)' },
      (ctx) => {
        const { wide, moving } = ctx.conditions as { wide: boolean; narrow: boolean; moving: boolean };
        if (!moving) return;

        // the words fade and lift in, hold, and fade and lift away (on a phone, they only fade in).
        // Only their opacity changes, so they stay in the accessibility tree and in the tab order (a
        // focused beat shows in full, home.css); the links only take clicks while they can be seen.
        beats.forEach((beat) => {
          const inner = beat.querySelector('.beat-inner');
          if (!wide) {
            const { from, full } = FADE.narrow;
            gsap.fromTo(
              inner,
              { opacity: 0, y: 30 },
              { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: beat, start: `center ${from}%`, end: `center ${full}%`, scrub: true } },
            );
            return;
          }
          const f = FADE.wide;
          const span = f.from - f.gone;
          const [arrive, stay, leave] = [(f.from - f.full) / span, (f.full - f.fading) / span, (f.fading - f.gone) / span];
          gsap
            .timeline({ scrollTrigger: { trigger: beat, start: `center ${f.from}%`, end: `center ${f.gone}%`, scrub: true } })
            .set(inner, { pointerEvents: 'none' }, 0)
            .fromTo(inner, { opacity: 0, y: 30 }, { opacity: 1, y: 0, ease: 'none', duration: arrive }, 0)
            .set(inner, { pointerEvents: 'auto' }, arrive * 0.5)
            .to(inner, { opacity: 1, duration: stay }, arrive)
            .to(inner, { opacity: 0, y: -30, ease: 'none', duration: leave }, arrive + stay)
            .set(inner, { pointerEvents: 'none' }, arrive + stay + leave * 0.5);
        });

        // the picture rises into place as the chapter arrives (until the chapter's top is 20% down the
        // screen) and sinks away as it leaves (from its bottom 70% down to 5%): one timeline over the
        // chapter's whole pass across the screen, so the two never fight over the same properties.
        // The chapter is sized in screen heights, so these shares hold at any window size.
        // (only its opacity changes, so what is in it stays in the tab order, and shows in full when it
        // has keyboard focus, home.css; on wider screens it only takes clicks while it can be seen)
        const picture = el.querySelector('.chapter-picture');
        if (picture && !wide) {
          // on a phone, the picture just rises into place
          gsap.fromTo(
            picture,
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: picture, start: 'top 98%', end: 'top 72%', scrub: true } },
          );
        }
        if (picture && wide) {
          const h = el.offsetHeight / window.innerHeight;
          const pass = h + 1;
          const [rise, sink] = [0.8 / pass, 0.65 / pass];
          const leave = (h + 0.3) / pass;
          gsap
            .timeline({ scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
            .set(picture.firstElementChild, { pointerEvents: 'none' }, 0)
            .fromTo(picture, { y: 90, scale: 0.9, opacity: 0 }, { y: 0, scale: 1, opacity: 1, ease: 'none', duration: rise }, 0)
            .set(picture.firstElementChild, { pointerEvents: 'auto' }, rise * 0.5)
            .to(picture, { y: -70, scale: 0.94, opacity: 0, ease: 'none', duration: sink }, leave)
            .set(picture.firstElementChild, { pointerEvents: 'none' }, leave + sink * 0.5)
            .set({}, {}, 1);
        }

        // the helix turns with the scroll, on top of its own slow turning
        if (chapter.id === 'interests') {
          ScrollTrigger.create({
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: (self) => {
              // (a refresh mid-navigation can measure the chapter at no height, and the progress at NaN)
              spin.current = Number.isFinite(self.progress) ? self.progress * Math.PI * 3 : 0;
            },
          });
        }

      },
    );
    return () => mm.revert();
  }, [chapter.id]);

  let picture: ReactNode = null;
  if (chapter.id === 'education') picture = <GradHand />;
  else if (chapter.id === 'interests') picture = <HelixBox spin={spin} />;
  else picture = <ManifestoCarousel />;

  return (
    <section ref={root} className={`chapter chapter--${chapter.id}${flip ? ' chapter--flip' : ''}`} aria-labelledby={`story-${chapter.id}`}>
      <div className="chapter-beats">
        {chapter.beats.map((beat, i) => (
          <Beat key={beat.title} chapter={chapter} n={n} beat={beat} i={i} />
        ))}
      </div>
      <div className="chapter-visual">
        <div className="chapter-hold">
          <div className="chapter-picture">{picture}</div>
        </div>
      </div>
    </section>
  );
}

/**
 * About as a short scroll story: Education (the Berkeley card and a photo, held like cards, on the
 * right), What I'm interested in (the helix on the left) and Product design (how I design, as a
 * carousel, on the right), with Berkeley Innovation linked from the words.
 */
export function AboutStory() {
  return (
    <div className="story">
      {aboutStory.map((chapter, i) => (
        <Chapter key={chapter.id} chapter={chapter} n={i + 1} flip={i % 2 === 1} />
      ))}
    </div>
  );
}
