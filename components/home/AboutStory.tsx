'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MutableRefObject, type PointerEvent, type ReactNode, type RefObject } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LiquidLayer } from '@/components/liquid/Liquid';
import { glassy, soapy, useLook } from '@/components/look/Look';
import { useTilt } from '@/components/motion/useTilt';
import { useLenis, useScrollFilter, type ScrollFilter } from '@/components/scroll/SmoothScroll';
import { ArrowButton, Dots } from '@/components/ui/ui';
import { about, aboutStory, gradPhoto, manifesto, type StoryBeat, type StoryChapter } from '@/lib/content';
import { sizeOf } from '@/lib/images';
import { Helix } from './Helix';

gsap.registerPlugin(ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, '0');

/** on a phone, a chapter's words fade in as their middle rises from here to here (% from the top) */
const FADE = { from: 104, full: 84 };

/** turning the chapters like pages, on a wheel or a trackpad (see useChapterPages) */
const PAGE = {
  /** a rest this long between wheel events ends a scroll (ms) */
  rest: 160,
  /** how far a scroll must go before it turns a page (px), so fingers resting on a trackpad do not */
  nudge: 4,
  /** the soonest another scroll the same way can turn the next page after the last turn (ms): a few clicks of a mouse wheel turn one */
  again: 350,
  /** a scroll that keeps on pushing without easing off (a wheel spun on and on) turns another page after this long (ms) and this far (screens) */
  repeat: { after: 650, far: 0.9 },
  /** how near the first chapter (from above) or the last (from below) a scroll toward it glides to it (screens) */
  near: 0.5,
};

/** the glide to a chapter: it sets off at once, about as fast as a flick, and settles softly */
const settle = (t: number) => 1 - Math.pow(1 - t, 3);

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
          <Image src={gradPhoto.src} alt={gradPhoto.alt} {...sizeOf(gradPhoto.src)} sizes="(min-width: 1280px) 293px, (min-width: 740px) 22vw, 50vw" draggable={false} />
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
              <img className="mcard-mark" src={m.icon} alt="" loading="lazy" decoding="async" draggable={false} />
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

function Beat({ chapter, beat, i }: { chapter: StoryChapter; beat: StoryBeat; i: number }) {
  const id = `story-${chapter.id}`;
  return (
    <div className="beat" data-beat={i}>
      <div className="beat-inner">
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
 * A chapter: a full screen with its words on one side and its picture on the other (they swap sides
 * from one chapter to the next). As it arrives, its picture rises into place and its words fade in;
 * as it leaves, both fade away (GSAP, scrubbed to the scroll), and the helix turns with the scroll.
 * On phones the picture comes first and the words follow it.
 */
function Chapter({ chapter, flip }: { chapter: StoryChapter; flip: boolean }) {
  const root = useRef<HTMLElement>(null);
  const spin = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(
      { wide: '(min-width: 740px)', narrow: '(max-width: 739px)', moving: '(prefers-reduced-motion: no-preference)' },
      (ctx) => {
        const { wide, moving } = ctx.conditions as { wide: boolean; narrow: boolean; moving: boolean };
        if (!moving) return;
        const words = el.querySelector('.beat-inner');
        const picture = el.querySelector('.chapter-picture');
        if (!words || !picture) return;

        if (!wide) {
          // on a phone, the picture rises into place and then the words fade in under it
          gsap.fromTo(
            picture,
            { y: 40, opacity: 0 },
            { y: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: picture, start: 'top 98%', end: 'top 72%', scrub: true } },
          );
          gsap.fromTo(
            words,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: words, start: `center ${FADE.from}%`, end: `center ${FADE.full}%`, scrub: true } },
          );
        } else {
          // One timeline over the chapter's whole pass across the screen (its top at the bottom edge
          // to its bottom at the top edge), so arriving and leaving never fight over the same
          // properties: both rise into place until its top is 20% down the screen, stay in full
          // while it fills the screen, and fade as its bottom goes from 80% down the screen to the
          // top. Only their opacity changes, so what is in them stays in the tab order (and shows in
          // full with keyboard focus, home.css); they only take clicks while they can be seen.
          const h = el.offsetHeight / window.innerHeight;
          const pass = h + 1;
          const [arrive, leave] = [0.8 / pass, (h + 0.2) / pass];
          const fade = 0.8 / pass;
          const hit = [words, picture.firstElementChild];
          gsap
            .timeline({ scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
            .set(hit, { pointerEvents: 'none' }, 0)
            .fromTo(picture, { y: 90, scale: 0.9, opacity: 0 }, { y: 0, scale: 1, opacity: 1, ease: 'none', duration: arrive }, 0)
            .fromTo(words, { y: 50, opacity: 0 }, { y: 0, opacity: 1, ease: 'none', duration: arrive * 0.85 }, arrive * 0.15)
            .set(hit, { pointerEvents: 'auto' }, arrive * 0.6)
            .to(picture, { y: -70, scale: 0.94, opacity: 0, ease: 'none', duration: fade }, leave)
            .to(words, { y: -50, opacity: 0, ease: 'none', duration: fade * 0.85 }, leave)
            .set(hit, { pointerEvents: 'none' }, leave + fade * 0.4)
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
          <Beat key={beat.title} chapter={chapter} beat={beat} i={i} />
        ))}
      </div>
      <div className="chapter-visual">
        <div className="chapter-picture">{picture}</div>
      </div>
    </section>
  );
}

/* ---------------- turning the chapters like pages ---------------- */

const middle = (list: number[]) => [...list].sort((a, b) => a - b)[list.length >> 1];

/**
 * One scroll on a wheel or a trackpad, followed event by event, to tell a new push from the rest of
 * the one before. A trackpad goes on sending a flick's momentum for a second or two after the
 * fingers lift, slowing gradually, and putting the fingers down again stops it at once; so a scroll
 * picks up again when, after slowing from its fastest, it goes well faster again than at its
 * slowest since, or when it moves on after fingers land (see `read`). Its speed is taken over its
 * last 60ms or so (px per ms), so a fast screen (more, smaller events) and a busy browser (fewer,
 * bigger ones) read the same.
 */
class Scroll {
  /** its direction: 1 down, -1 up */
  readonly dir: number;
  /** when its last event came (ms) */
  last: number;
  /** what it does: turns pages (and the rest of it is spent), or scrolls the page as usual */
  mode: 'page' | 'free' = 'free';
  /** it has asked for a page turn and not had its answer yet */
  owed = true;
  /** since it began or last picked up: when (ms), and how far it has gone (px) */
  since: number;
  far = 0;
  /** how far it has gone the other way in a row (px): a wobble as the fingers lift, or a turn back */
  back = 0;
  /** its last few events: how far each went (px), and when it came (ms) */
  private moves: number[] = [];
  private times: number[] = [];
  /** its fastest since it began or picked up, and its slowest since it slowed from that (px/ms) */
  private fastest = 0;
  private slowest = Infinity;
  /** its speed as of its last event read */
  private speed = 0;
  /** its latest event, read once the next one comes, and the usual gap between the events read (ms; see `take`) */
  private held: { move: number; at: number } | null = null;
  private beat = 16;
  /** how many events in a row it has gone well faster than its slowest, or kept on as fast (see keepsOn) */
  private faster = 0;
  private steady = 0;

  constructor(dir: number, now: number) {
    this.dir = dir;
    this.last = now;
    this.since = now;
  }

  /**
   * takes its next event (`move` px, at `now` ms); true when that picks it up again. Events that
   * come much closer together than they usually do count as one (a busy browser handing over the
   * ones it held back, one straight after another, or one that rounds their times to the same
   * moment), read once the next one comes
   */
  take(move: number, now: number) {
    const held = this.held;
    if (held && now - held.at < Math.max(4, this.beat * 0.3)) {
      held.move += move;
      held.at = now;
      return false;
    }
    this.held = { move, at: now };
    return held ? this.read(held.move, held.at) : false;
  }

  /** reads an event (`move` px, at `now` ms): true when it picks the scroll up again */
  private read(move: number, now: number) {
    // fingers landing on the pad: the events pause for longer than they have been coming, and the
    // next one goes far slower than the scroll was going (a busy browser's pause instead brings all
    // the scroll it held back); the scroll is then measured afresh from there, at its slowest
    const n = this.times.length;
    if (n >= 3) {
      const gap = now - this.times[n - 1];
      this.beat = middle(this.times.slice(-6).slice(1).map((t, k) => t - this.times[Math.max(0, n - 6) + k]));
      if (gap >= Math.max(40, this.beat * 2.5) && move / gap <= this.speed * 0.35) {
        this.moves = [];
        this.times = [];
        this.slowest = Math.min(this.slowest, move / gap);
        this.faster = 0;
      }
    }
    this.moves.push(move);
    this.times.push(now);
    while (this.times.length > 2 && now - this.times[1] > 700) {
      this.moves.shift();
      this.times.shift();
    }
    // its speed over its events from at least 60ms back (or all it has, once that is 10ms or more)
    let i = this.moves.length - 1;
    let gone = 0;
    while (i > 0 && now - this.times[i] < 60) gone += this.moves[i--];
    const span = now - this.times[i];
    if (span < 10) return false;
    const speed = (this.speed = gone / span);

    if (this.slowest === Infinity) {
      this.fastest = Math.max(this.fastest, speed);
      if (this.fastest >= 0.15 && speed <= this.fastest * 0.7) this.slowest = speed;
    } else {
      this.slowest = Math.min(this.slowest, speed);
      this.faster = speed >= Math.max(this.slowest * 1.8, this.slowest + 0.15, 0.25) ? this.faster + 1 : 0;
      if (this.faster && speed >= this.slowest * 3) return true;
    }
    return this.faster >= 2;
  }

  /**
   * whether it has kept on pushing, long enough and far enough to count again: over its last 300ms
   * it has gone about as fast as over the 300ms before (momentum always slows by more than that)
   */
  keepsOn(now: number) {
    if (now - this.since < PAGE.repeat.after || this.far < window.innerHeight * PAGE.repeat.far) {
      this.steady = 0;
      return false;
    }
    // each over the time its own events cover, from the last event before it began
    const mark = (ago: number) => {
      let i = this.times.length - 1;
      while (i >= 0 && now - this.times[i] < ago) i--;
      return i;
    };
    const [a, b, n] = [mark(600), mark(300), this.times.length - 1];
    const speed = (from: number, to: number) => {
      let gone = 0;
      for (let i = from + 1; i <= to; i++) gone += this.moves[i];
      return gone / (this.times[to] - this.times[from]);
    };
    const steady = a >= 0 && b > a && n > b && speed(b, n) >= Math.max(speed(a, b) * 0.92, 0.25);
    this.steady = steady ? this.steady + 1 : 0;
    return this.steady >= 2;
  }

  /** a new push on it, which may turn another page */
  renew(now: number) {
    this.since = now;
    this.far = 0;
    this.owed = true;
    this.fastest = 0;
    this.slowest = Infinity;
    this.faster = 0;
    this.steady = 0;
  }
}

/**
 * Turning the chapters like pages, on a wheel or a trackpad: each new scroll at once glides the page
 * to the next chapter (or back to the one before), and the rest of that scroll, a trackpad's momentum
 * included, is spent, so the chapter then holds still. A scroll is new after the wheel has rested,
 * when it turns back, or when it picks up again (see Scroll), even while the page is still gliding or
 * the last flick's momentum is still coming in, so no scroll goes unanswered. Another scroll the same
 * way within a moment of a turn (PAGE.again) goes with it. A scroll toward the story from just above
 * the first chapter, or just below the last, glides to it, and so does one that runs into the story
 * from further away; scrolling on from the last chapter, or back past the first, carries on as usual.
 * Touch, the keyboard and the scroll bar scroll as they always do (every chapter is a full screen
 * anyway), and so does everything while reduced motion is asked for, or while a chapter is taller
 * than the window and would not fit on screen whole.
 */
function useChapterPages(story: RefObject<HTMLDivElement | null>) {
  const lenis = useLenis();
  const filter = useMemo<ScrollFilter | null>(() => {
    if (!lenis) return null;
    /** the scroll coming in, and when the last page turned and which way */
    let scroll: Scroll | null = null;
    let turned = { at: -Infinity, dir: 0 };

    /** where each chapter fills the screen, measured afresh (the page may have changed); none while one is taller than the window */
    const stops = () => {
      const chapters = [...(story.current?.querySelectorAll<HTMLElement>('.chapter') ?? [])];
      if (!chapters.length || chapters.some((c) => c.offsetHeight > window.innerHeight + 2)) return null;
      return chapters.map((c) => Math.round(c.getBoundingClientRect().top + window.scrollY));
    };

    /** where the page is heading: the chapter it is gliding to, or wherever the wheel has sent it */
    const heading = () => {
      const to = lenis.userData.chapter;
      return typeof to === 'number' ? to : lenis.targetScroll;
    };

    /** the chapter a page turn goes to, if any: the next one (or the one before), or the first or last from just outside */
    const next = (dir: number) => {
      const all = stops();
      if (!all) return undefined;
      const [first, end] = [all[0], all[all.length - 1]];
      const at = heading();
      const near = window.innerHeight * PAGE.near;
      if (at >= first - 2 && at <= end + 2) return dir > 0 ? all.find((s) => s > at + 2) : [...all].reverse().find((s) => s < at - 2);
      if (dir > 0 && at < first && first - at <= near) return first;
      if (dir < 0 && at > end && at - end <= near) return end;
      return undefined;
    };

    /** the first chapter (or the last), when a scroll from outside the story is about to run into it */
    const edge = (delta: number) => {
      const all = stops();
      if (!all) return undefined;
      const [first, end] = [all[0], all[all.length - 1]];
      const at = heading();
      if (delta > 0 && at < first - 2 && at + delta >= first) return first;
      if (delta < 0 && at > end + 2 && at + delta <= end) return end;
      return undefined;
    };

    const glide = (to: number, dir: number, now: number) => {
      const far = Math.abs(to - window.scrollY) / window.innerHeight;
      lenis.scrollTo(to, { duration: 0.45 + 0.4 * Math.min(far, 1.5), easing: settle, userData: { chapter: to } });
      turned = { at: now, dir };
    };

    return ({ deltaX, deltaY, event }) => {
      // only an up-and-down wheel (not a sideways swipe or a pinch), and not while a sheet is open
      // over the page (Lenis is stopped then) or over a panel that scrolls on its own
      if (!event.type.includes('wheel') || !story.current || still() || lenis.isStopped) return true;
      if (event.ctrlKey || Math.abs(deltaY) <= Math.abs(deltaX)) return true;
      if ((event.target as Element | null)?.closest?.('[data-lenis-prevent], [role="dialog"]')) return true;
      const now = event.timeStamp;
      const move = Math.abs(deltaY);
      const dir = Math.sign(deltaY);
      const spend = () => {
        if (event.cancelable) event.preventDefault();
        return false;
      };

      // the scroll this belongs to: a new one after a rest or when it turns back, or the same one
      // going on (and perhaps picking up again)
      let s = scroll;
      if (!s || now - s.last > PAGE.rest) {
        s = scroll = new Scroll(dir, now);
        s.take(move, now);
        s.far = move;
      } else if (dir !== s.dir) {
        s.last = now;
        s.back += move;
        if (s.back < PAGE.nudge) return s.mode === 'page' ? spend() : true;
        const back = s.back;
        s = scroll = new Scroll(dir, now);
        s.take(move, now);
        s.far = back;
      } else {
        s.last = now;
        s.back = 0;
        if (s.take(move, now) || s.keepsOn(now)) s.renew(now);
        s.far += move;
      }

      // a scroll asking for a page turns one once it has gone far enough, if the page is in the story
      // or just outside it heading in (and is not still on its way there from a turn a moment ago)
      if (s.owed) {
        const recent = dir === turned.dir && now - turned.at < PAGE.again;
        const to = recent ? undefined : next(dir);
        if (recent || to !== undefined) {
          s.mode = 'page';
          if (to !== undefined && s.far < PAGE.nudge) return spend();
          s.owed = false;
          if (to !== undefined) glide(to, dir, now);
          return spend();
        }
        s.owed = false;
        s.mode = 'free';
      }
      if (s.mode === 'page') return spend();

      // a scroll running into the story from outside stops at its edge
      const to = edge(deltaY);
      if (to === undefined) return true;
      s.mode = 'page';
      glide(to, dir, now);
      return spend();
    };
  }, [lenis, story]);
  useScrollFilter(filter);
}

/**
 * About as three full-screen chapters, one per scroll: Education (the Berkeley card and a photo,
 * held like cards, on the right), What I'm interested in (the helix on the left) and Product design
 * (how I design, as a carousel, on the right), with Berkeley Innovation linked from the words.
 */
export function AboutStory() {
  const story = useRef<HTMLDivElement>(null);
  useChapterPages(story);
  return (
    <div ref={story} className="story">
      {aboutStory.map((chapter, i) => (
        <Chapter key={chapter.id} chapter={chapter} flip={i % 2 === 1} />
      ))}
    </div>
  );
}
