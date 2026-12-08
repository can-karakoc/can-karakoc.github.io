'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type PointerEvent } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SoapField, wiggle, type Soap } from '@/components/bubbles/Bubbles';
import { LiquidLayer } from '@/components/liquid/Liquid';
import { glassy, soapy, useLook } from '@/components/look/Look';
import { MaskWords, Rise, useInView } from '@/components/motion/Reveal';
import { SectionTitle } from '@/components/site/Parts';
import { ArrowButton, Dots, PauseIcon, PlayIcon } from '@/components/ui/ui';
import { hobbySlides } from '@/lib/content';
import { sizeOf } from '@/lib/images';
import { AboutStory } from './AboutStory';

gsap.registerPlugin(ScrollTrigger, Draggable);

/** the two lines of huge words drift a little sideways as the hobbies scroll past, in opposite directions */
const DRIFT: [number, number][] = [
  [-3, 3],
  [3, -3],
];

/** a few bubbles drifting through the about card (Bubbles), down by the hobbies */
const ABOUT_SOAPS: Soap[] = [
  { r: 46, x: 0.88, y: 0.86 },
  { r: 30, x: 0.06, y: 0.9 },
  { r: 22, x: 0.52, y: 0.96 },
];

/** how long each slide shows before the deck shuffles on by itself, in seconds */
const AUTOPLAY = 5.5;

/** where the photos sit in the deck, from the top one down: the ones behind fan out to either side */
const STACK = [
  { xPercent: 0, yPercent: 0, rotation: -3, scale: 1 },
  { xPercent: 15, yPercent: 2, rotation: 7, scale: 0.92 },
  { xPercent: -14, yPercent: 4, rotation: -9, scale: 0.86 },
];

const COUNT = hobbySlides.length;

/** how far down the deck photo `i` is while slide `top` shows (0 is on top) */
const depth = (i: number, top: number) => (i - top + COUNT) % COUNT;

/** photo `i`'s resting place while slide `top` shows */
const restFor = (i: number, top: number) => {
  const d = depth(i, top);
  return { ...STACK[Math.min(d, STACK.length - 1)], x: 0, y: 0, zIndex: COUNT - d };
};

const pad = (n: number) => String(n).padStart(2, '0');

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The about card: the scroll story (Education, What I'm interested in, Product design: each a
 * picture that holds still while the words pass beside it), then the hobbies: huge words (faint,
 * with one in full charcoal) in two lines on the left, and a deck of film photos on the right. Every
 * few seconds the top photo is tossed to the back of the deck; when the next photo belongs to another
 * hobby, its words lift out of their masks. A bar in the current dot shows the time left. The arrows,
 * the dots and dragging the top photo (either way) move it on by hand; pointing at the deck or the
 * controls holds it, as does the pause button, and it waits while the section is off screen. With
 * reduced motion it only moves when asked. The glass interface turns the arrows to glass; with
 * bubbles, the words pop in, the photo wobbles and a few bubbles drift through.
 */
export function About() {
  const look = useLook();
  const liquid = glassy(look);
  const glass = liquid ? <LiquidLayer radius={999} /> : undefined;
  const [index, setIndex] = useState(0);
  const slide = hobbySlides[index];
  const [stageRef, stageInView] = useInView<HTMLDivElement>({
    threshold: 0.25,
  });

  // the deck
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const drags = useRef<(Draggable | undefined)[]>([]);
  const shown = useRef(index);
  const shuffle = useRef<gsap.core.Timeline | null>(null);
  /** which way a dragged photo was thrown (-1 left, 1 right); 0 when a button moved the deck */
  const thrown = useRef(0);

  // the timer
  const fill = useRef<HTMLSpanElement>(null);
  const timer = useRef<gsap.core.Tween | null>(null);
  /** what is holding the timer: the pointer, keyboard focus, a drag, the pause button, being off screen */
  const holds = useRef(new Set<string>(['away']));
  const [paused, setPaused] = useState(false);
  const [moving, setMoving] = useState(true);
  /** the words are announced only once someone steers the slides, not on every timed change */
  const [steered, setSteered] = useState(false);

  const step = useCallback((by: number) => setIndex((i) => (i + by + COUNT) % COUNT), []);
  const steer = (to: number) => {
    setSteered(true);
    setIndex(to);
  };

  const hold = useCallback((why: string, on: boolean) => {
    const set = holds.current;
    if (on) set.add(why);
    else set.delete(why);
    timer.current?.paused(set.size > 0);
  }, []);

  // the huge words drift as the hobbies scroll past
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      el.querySelectorAll<HTMLElement>('[data-drift]').forEach((word) => {
        const [from, to] = DRIFT[Number(word.dataset.drift)] ?? [0, 0];
        gsap.fromTo(
          word,
          { xPercent: from },
          {
            xPercent: to,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    });
    return () => mm.revert();
  }, [stageRef]);

  // with reduced motion there is no timer, so no pause button either
  useEffect(() => setMoving(!still()), []);

  // the timer waits while the deck is off screen
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => hold('away', !entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [stageRef, hold]);

  useEffect(() => hold('paused', paused), [paused, hold]);

  // each slide's timer: the bar in the current dot fills, then the deck moves on
  useLayoutEffect(() => {
    const el = fill.current;
    if (!el) return;
    if (still()) {
      gsap.set(el, { scaleX: 1 });
      return;
    }
    timer.current = gsap.fromTo(
      el,
      { scaleX: 0 },
      { scaleX: 1, duration: AUTOPLAY, ease: 'none', paused: holds.current.size > 0, onComplete: () => step(1) },
    );
    return () => {
      timer.current?.kill();
      timer.current = null;
    };
  }, [index, step]);

  // the deck: the top photo is tossed aside and tucked in at the back (or, going back, the bottom one
  // comes out and lands on top) while the others shuffle up into place
  useLayoutEffect(() => {
    const els = cards.current;
    const from = shown.current;
    shown.current = index;
    shuffle.current?.kill();
    drags.current.forEach((d, i) => d && (i === index ? d.enable() : d.disable()));

    if (from === index || still()) {
      els.forEach((el, i) => el && gsap.set(el, restFor(i, index)));
      return;
    }

    const forward = index === (from + 1) % COUNT;
    const mover = forward ? from : index;
    const el = els[mover];
    if (!el) return;
    const side = thrown.current || -1;
    thrown.current = 0;
    const w = el.offsetWidth;
    const rest = restFor(mover, index);

    // the photo that moves: out to the side (over the deck going forward, under it going back), then
    // into its new place (under the deck going forward, over it going back)
    const out = Math.max(Math.abs(Number(gsap.getProperty(el, 'x'))), w * 0.62);
    const tl = gsap.timeline();
    shuffle.current = tl;
    tl.set(el, { zIndex: forward ? COUNT + 1 : 0 }, 0)
      .to(el, { x: side * out, y: -w * 0.08, rotation: `+=${side * 12}`, duration: 0.42, ease: 'power2.in' }, 0)
      .set(el, { zIndex: forward ? 0 : COUNT + 1 }, '>')
      .to(el, { ...rest, zIndex: forward ? rest.zIndex : COUNT + 1, duration: 0.8, ease: 'expo.out' }, '>')
      .set(el, { zIndex: rest.zIndex }, '>');
    // and the rest shuffle up (or down) a place
    els.forEach((other, i) => {
      if (!other || i === mover) return;
      const r = restFor(i, index);
      tl.set(other, { zIndex: r.zIndex }, 0).to(other, { ...r, duration: 0.85, ease: 'expo.out' }, forward ? 0.14 : 0.32);
    });
  }, [index]);

  // the top photo can be dragged off the deck, either way
  useEffect(() => {
    if (still()) return;
    let pressed = 0;
    drags.current = cards.current.map((el, i) => {
      if (!el) return undefined;
      const [drag] = Draggable.create(el, {
        type: 'x',
        zIndexBoost: false,
        allowContextMenu: true,
        onPress() {
          pressed = performance.now();
          hold('drag', true);
        },
        onDrag() {
          gsap.set(el, { rotation: STACK[0].rotation + this.x * 0.05 });
        },
        onRelease() {
          hold('drag', false);
          const x = this.x as number;
          const flick = Math.abs(x) > 36 && performance.now() - pressed < 260;
          if (Math.abs(x) > Math.min(96, el.offsetWidth * 0.32) || flick) {
            thrown.current = Math.sign(x);
            setSteered(true);
            step(1);
          } else {
            gsap.to(el, { x: 0, rotation: STACK[0].rotation, duration: 0.75, ease: 'elastic.out(1, 0.55)' });
          }
        },
      });
      if (i !== shown.current) drag.disable();
      return drag;
    });
    return () => {
      drags.current.forEach((d) => d?.kill());
      drags.current = [];
    };
  }, [hold, step]);

  // pointing at the deck or the controls holds the timer, as does keyboard focus on the controls
  const pointer = {
    onPointerEnter: (event: PointerEvent) => event.pointerType === 'mouse' && hold('pointer', true),
    onPointerLeave: () => hold('pointer', false),
  };
  const focus = {
    onFocus: (event: FocusEvent) => hold('focus', event.target.matches(':focus-visible')),
    onBlur: () => hold('focus', false),
  };

  return (
    <section className="card card--about" id="about" aria-labelledby="about-title">
      <div className="card-inner">
        <div id="about-title">
          <SectionTitle float>A bit about me</SectionTitle>
        </div>
        <AboutStory />

        <h3 className="hobbies-title">
          <MaskWords text="Hobbies & Interests" stagger={90} duration={900} />
        </h3>
        <div ref={stageRef} className="ghost-stage">
          {/* the words, on the left in two lines; they lift in again only when the hobby changes, not
              between photos of the same one */}
          <p className="ghost" aria-live={steered ? 'polite' : 'off'}>
            <span className="sr-only">{slide.words.filter(Boolean).join(' ')}</span>
            {[0, 1].map((line) => (
              <span key={line} className="ghost-line" data-drift={line} aria-hidden="true">
                {[0, 1].map((col) => {
                  const w = line * 2 + col;
                  const word = slide.words[w];
                  return word ? (
                    <span key={w} className={`ghost-word${slide.ink === w ? ' ghost-word--ink' : ''}`}>
                      <MaskWords text={word} play={stageInView} replayKey={slide.words.join(' ')} stagger={0} duration={700} delay={w * 60} />
                    </span>
                  ) : null;
                })}
              </span>
            ))}
          </p>

          {/* the photos on the right (on phones, under the words), then the controls: under the words
              from tablets up, under the photos on phones */}
          <div className="hobbies-photos">
            <div className="deck-slot" {...pointer}>
              <Rise className="deck" y={60} scale={0.92}>
                {hobbySlides.map((s, i) => (
                  <div
                    key={s.image}
                    ref={(el) => {
                      cards.current[i] = el;
                    }}
                    className={`deck-card${i === index ? ' is-top' : ''}`}
                    aria-hidden={i !== index}
                  >
                    <figure className="deck-photo" onPointerEnter={soapy(look) && i === index ? (event) => wiggle(event.currentTarget) : undefined}>
                      {/* a landscape photo covering a portrait card: drawn about twice the card's width */}
                      <Image
                        src={s.image}
                        alt={i === index ? s.alt : ''}
                        {...sizeOf(s.image)}
                        sizes="(min-width: 1024px) 512px, (min-width: 768px) 46vw, 420px"
                        draggable={false}
                        style={{ objectPosition: s.focus }}
                      />
                      {/* frosted, in every look: bending glass over a photo would only make the caption harder to read */}
                      <figcaption className="glass deck-caption">
                        <span className="deck-name">{s.name}</span>
                        <span className="deck-role">{s.role}</span>
                      </figcaption>
                    </figure>
                  </div>
                ))}
              </Rise>
            </div>
          </div>
          <div className="about-controls" {...pointer} {...focus}>
            <ArrowButton
              back
              label="Previous"
              onClick={() => steer((index - 1 + COUNT) % COUNT)}
              className={liquid ? 'is-liquid' : ''}
              layer={glass}
            />
            {/* frosted in every look, like the weather pill: it carries small text */}
            <div className="deck-meta glass">
              <Dots count={COUNT} index={index} onSelect={steer} label="Hobbies" fill={fill} />
              <span className="deck-count" aria-hidden="true">
                <b>{pad(index + 1)}</b> / {pad(COUNT)}
              </span>
              {moving && (
                <button
                  type="button"
                  className="deck-pause"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Play the slideshow' : 'Pause the slideshow'}
                >
                  {paused ? <PlayIcon /> : <PauseIcon />}
                </button>
              )}
            </div>
            <ArrowButton
              variant={liquid ? 'outline' : 'solid'}
              label="Next"
              onClick={() => steer((index + 1) % COUNT)}
              className={liquid ? 'is-liquid' : ''}
              layer={glass}
            />
          </div>
        </div>
      </div>
      {soapy(look) && <SoapField soaps={ABOUT_SOAPS} />}
    </section>
  );
}
