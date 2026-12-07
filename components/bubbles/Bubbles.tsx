'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { CustomWiggle } from 'gsap/CustomWiggle';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { Physics2DPlugin } from 'gsap/Physics2DPlugin';
import ClickSpark, { type ClickSparkHandle } from '@/components/bits/ClickSpark/ClickSpark';
import { useLenis } from '@/components/scroll/SmoothScroll';
import { motion } from '@/lib/motion';
import './bubbles.css';

gsap.registerPlugin(CustomEase, CustomWiggle, Draggable, InertiaPlugin, Physics2DPlugin);

/**
 * Soap bubbles (the Bubbles look, and the site's Glass + bubbles): iridescent bubbles that drift
 * toward the cursor, get blown about by its movement and by scrolling, can be grabbed and thrown,
 * and pop with a splash. The physics run on GSAP's ticker; Draggable and InertiaPlugin handle the
 * throw, Physics2DPlugin the droplets and the little bubbles, and React Bits' ClickSpark the splashes.
 */

const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- splashes ---------------- */

type Splash = (clientX: number, clientY: number) => void;
const SplashContext = createContext<Splash>(() => {});
export const useSplash = () => useContext(SplashContext);

/** the splash colours: the soap film's sky, pink, gold, mint and lavender, and white */
export const FILM = ['#4fb3ee', '#ff8fcf', '#ffc94d', '#5fd9a0', '#9d8bff', '#ffffff'];

/**
 * Splashes of soap-coloured droplets from React Bits' ClickSpark, drawn on a layer fixed over the
 * screen. Anything inside can ask for one with useSplash() (a bubble popping); with `everyClick`, any
 * click on the page sends one out too.
 */
export function SplashProvider({ enabled, everyClick = false, children }: { enabled: boolean; everyClick?: boolean; children: ReactNode }) {
  const spark = useRef<ClickSparkHandle>(null);
  const splash = useMemo<Splash>(() => (x, y) => spark.current?.spark(x, y), []);

  useEffect(() => {
    if (!enabled || !everyClick) return;
    const onDown = (event: PointerEvent) => {
      if (event.button === 0) splash(event.clientX, event.clientY);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [enabled, everyClick, splash]);

  return (
    <SplashContext.Provider value={splash}>
      {children}
      <ClickSpark
        ref={spark}
        disabled={!enabled}
        className="splash-layer"
        style={{ position: 'fixed', inset: 0, width: 'auto', height: 'auto', zIndex: 61, pointerEvents: 'none' }}
        shape="dot"
        sparkColor={FILM}
        sparkCount={12}
        sparkRadius={38}
        sparkWidth={2.6}
        sparkSize={8}
        duration={620}
        easing="ease-out"
        randomness={0.75}
        gravity={0.4}
        ring
      />
    </SplashContext.Provider>
  );
}

/* ---------------- a bubble bursting ---------------- */

/**
 * The film tearing, at (x, y) in `container` (which needs position: relative or absolute): a rainbow
 * ring flashes outward and droplets fly off the rim, falling as they go (Physics2DPlugin).
 */
export function burstAt(container: HTMLElement, x: number, y: number, r: number) {
  if (reduced()) return;
  const ring = document.createElement('span');
  ring.className = 'soap-ring';
  Object.assign(ring.style, { width: `${2 * r}px`, height: `${2 * r}px`, transform: `translate(${x - r}px, ${y - r}px)` });
  container.appendChild(ring);
  gsap.fromTo(ring, { scale: 0.92, opacity: 0.95 }, { scale: 1.4, opacity: 0, duration: 0.42, ease: 'power2.out', onComplete: () => ring.remove() });
  const count = Math.round(10 + r / 6);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.35;
    const drop = document.createElement('span');
    drop.className = 'soap-drop';
    const size = gsap.utils.random(2, 3 + r / 30);
    Object.assign(drop.style, {
      width: `${size}px`,
      height: `${size}px`,
      left: `${x + Math.cos(angle) * r * 0.92 - size / 2}px`,
      top: `${y + Math.sin(angle) * r * 0.92 - size / 2}px`,
      background: FILM[i % FILM.length],
    });
    container.appendChild(drop);
    gsap.to(drop, {
      duration: gsap.utils.random(0.35, 0.65),
      physics2D: { velocity: gsap.utils.random(40, 95) + r * 0.45, angle: (angle * 180) / Math.PI, gravity: 720 },
      opacity: 0,
      ease: 'power1.in',
      onComplete: () => drop.remove(),
    });
  }
}

/* ---------------- the bubbles ---------------- */

export interface Soap {
  /** radius in px on a wide screen (phones get about 60%) */
  r: number;
  /** where it starts, as fractions of the card */
  x: number;
  y: number;
}

type Body = {
  node: HTMLElement;
  pop: HTMLElement;
  body: HTMLElement;
  r: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  held: boolean;
  alive: boolean;
  seed: number;
  setX: (v: number) => void;
  setY: (v: number) => void;
};

const {
  buoyancy: BUOYANCY,
  keep: DRAG,
  wander: WANDER,
  pull: PULL,
  reach: PULL_REACH,
  blow: WIND,
  wind: WIND_REACH,
  scroll: SCROLL_PUSH,
  maxSpeed: MAX_SPEED,
  respawn: RESPAWN,
  scrollCap: SCROLL_CAP,
} = motion.soap;

/**
 * A card's bubbles. They float up and wander, drift toward the cursor, get pushed by fast pointer
 * movement and lag behind when the page scrolls; they nudge each other apart. Click one to pop it
 * (another wells up a moment later), or grab it and throw it. Put this inside the card.
 */
export function SoapField({ soaps, tone = 'light' }: { soaps: Soap[]; tone?: 'light' | 'deep' }) {
  const field = useRef<HTMLDivElement>(null);
  const splash = useSplash();
  const lenis = useLenis();

  useEffect(() => {
    const el = field.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    const still = reduced();
    const canDrag = fine() && !still;
    const narrow = window.innerWidth < 640;
    let W = el.clientWidth;
    let H = el.clientHeight;

    const nodes = Array.from(el.querySelectorAll<HTMLElement>('.soap'));
    const bubbles: Body[] = nodes.map((node, i) => {
      const spec = soaps[i];
      const r = spec.r * (narrow ? 0.62 : 1);
      node.style.width = node.style.height = `${2 * r}px`;
      const pop = node.firstElementChild as HTMLElement;
      return {
        node,
        pop,
        body: pop.firstElementChild as HTMLElement,
        r,
        x: spec.x * W,
        y: spec.y * H,
        vx: 0,
        vy: 0,
        held: false,
        alive: true,
        seed: Math.random() * 100,
        setX: gsap.quickSetter(node, 'x', 'px') as (v: number) => void,
        setY: gsap.quickSetter(node, 'y', 'px') as (v: number) => void,
      };
    });

    const place = (b: Body) => {
      b.setX(b.x - b.r);
      b.setY(b.y - b.r);
    };
    bubbles.forEach(place);
    // they well up after the page has settled
    gsap.fromTo(
      bubbles.map((b) => b.pop),
      { scale: 0.2, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: still ? 0 : 1.4, ease: 'elastic.out(1, 0.5)', stagger: { each: 0.12, from: 'random' }, delay: still ? 0 : 0.4 },
    );

    /* -- pointer -- */
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, inside: false, t: 0 };
    const onMove = (event: PointerEvent) => {
      const f = el.getBoundingClientRect();
      const x = event.clientX - f.left;
      const y = event.clientY - f.top;
      const now = performance.now();
      if (pointer.inside && pointer.t) {
        const frames = Math.max(1, (now - pointer.t) / 16.67);
        pointer.vx = gsap.utils.clamp(-40, 40, (x - pointer.x) / frames);
        pointer.vy = gsap.utils.clamp(-40, 40, (y - pointer.y) / frames);
      }
      Object.assign(pointer, { x, y, inside: true, t: now });
    };
    const onLeave = () => {
      pointer.inside = false;
      pointer.t = 0;
    };
    if (fine()) {
      host.addEventListener('pointermove', onMove);
      host.addEventListener('pointerleave', onLeave);
    }

    /* -- scrolling: Lenis' velocity -- */
    let scrollV = 0;
    const offScroll = lenis?.on('scroll', (instance: { velocity: number }) => {
      // capped: a long glide (a nav link, a jump) would otherwise sweep every bubble out of the card
      scrollV = gsap.utils.clamp(-SCROLL_CAP, SCROLL_CAP, instance.velocity);
    });

    /* -- popping -- */
    const respawn = (b: Body) =>
      gsap.delayedCall(gsap.utils.random(RESPAWN[0], RESPAWN[1]), () => {
        b.x = b.r + Math.random() * Math.max(1, W - 2 * b.r);
        b.y = H * (0.25 + Math.random() * 0.4);
        b.vx = 0;
        b.vy = -0.4;
        b.alive = true;
        place(b);
        gsap.fromTo(b.pop, { scale: 0.1, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: still ? 0.2 : 1.3, ease: 'elastic.out(1, 0.5)' });
      });
    const timers: gsap.core.Tween[] = [];
    const pop = (b: Body) => {
      if (!b.alive) return;
      b.alive = false;
      b.held = false;
      const f = el.getBoundingClientRect();
      if (!still) burstAt(el, b.x, b.y, b.r);
      splash(f.left + b.x, f.top + b.y);
      window.dispatchEvent(new CustomEvent('soap:pop'));
      gsap
        .timeline({ onComplete: () => void timers.push(respawn(b)) })
        .to(b.pop, { scale: 1.12, duration: still ? 0 : 0.06, ease: 'power1.out' })
        .to(b.pop, { scale: 1.55, autoAlpha: 0, duration: still ? 0.1 : 0.16, ease: 'power2.in' });
    };

    /* -- grabbing and throwing (mouse), tapping (touch) -- */
    const cleanups: (() => void)[] = [];
    bubbles.forEach((b) => {
      const stop = (event: Event) => event.stopPropagation();
      b.node.addEventListener('pointerdown', stop);
      b.node.addEventListener('click', stop);
      cleanups.push(() => {
        b.node.removeEventListener('pointerdown', stop);
        b.node.removeEventListener('click', stop);
      });
      if (canDrag) {
        InertiaPlugin.track(b.node, 'x,y');
        const [drag] = Draggable.create(b.node, {
          type: 'x,y',
          bounds: el,
          minimumMovement: 5,
          zIndexBoost: false,
          cursor: 'grab',
          activeCursor: 'grabbing',
          onPress() {
            b.held = true;
            this.update();
          },
          onDrag() {
            b.x = this.x + b.r;
            b.y = this.y + b.r;
          },
          onRelease() {
            b.held = false;
            b.vx = gsap.utils.clamp(-MAX_SPEED, MAX_SPEED, InertiaPlugin.getVelocity(b.node, 'x') / 60);
            b.vy = gsap.utils.clamp(-MAX_SPEED, MAX_SPEED, InertiaPlugin.getVelocity(b.node, 'y') / 60);
          },
          onClick() {
            pop(b);
          },
        });
        cleanups.push(() => {
          drag.kill();
          InertiaPlugin.untrack(b.node);
        });
      } else {
        let start = { x: 0, y: 0, t: 0 };
        const down = (event: PointerEvent) => {
          start = { x: event.clientX, y: event.clientY, t: performance.now() };
        };
        const up = (event: PointerEvent) => {
          if (performance.now() - start.t < 400 && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 12) pop(b);
        };
        b.node.addEventListener('pointerdown', down);
        b.node.addEventListener('pointerup', up);
        cleanups.push(() => {
          b.node.removeEventListener('pointerdown', down);
          b.node.removeEventListener('pointerup', up);
        });
      }
    });

    /* -- the physics, every frame -- */
    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
    });
    io.observe(host);

    const tick = (time: number, delta: number) => {
      if (!visible || still) return;
      const dt = Math.min(delta, 50) / 16.67;
      const drag = Math.pow(DRAG, dt);
      for (const b of bubbles) {
        if (!b.alive || b.held) continue;
        b.vy -= BUOYANCY * dt;
        b.vx += Math.sin(time * 0.7 + b.seed) * WANDER * dt;
        if (pointer.inside) {
          const dx = pointer.x - b.x;
          const dy = pointer.y - b.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < PULL_REACH && d > b.r * 0.5) {
            const f = (1 - d / PULL_REACH) * PULL * dt;
            b.vx += (dx / d) * f;
            b.vy += (dy / d) * f;
          }
          if (d < WIND_REACH + b.r) {
            const w = (1 - d / (WIND_REACH + b.r)) * WIND * dt;
            b.vx += pointer.vx * w;
            b.vy += pointer.vy * w;
          }
        }
        b.vy += scrollV * SCROLL_PUSH * dt;
        b.vx *= drag;
        b.vy *= drag;
        const speed = Math.hypot(b.vx, b.vy);
        if (speed > MAX_SPEED) {
          b.vx *= MAX_SPEED / speed;
          b.vy *= MAX_SPEED / speed;
        }
      }
      pointer.vx *= 0.85;
      pointer.vy *= 0.85;
      scrollV *= 0.9;

      // bubbles nudge each other apart and trade a little momentum
      for (let i = 0; i < bubbles.length; i++) {
        const a = bubbles[i];
        if (!a.alive) continue;
        for (let j = i + 1; j < bubbles.length; j++) {
          const b = bubbles[j];
          if (!b.alive) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const min = a.r + b.r;
          if (d >= min) continue;
          const nx = dx / d;
          const ny = dy / d;
          const overlap = (min - d) * 0.5;
          const am = a.held ? 0 : b.held ? 2 : 1;
          const bm = b.held ? 0 : a.held ? 2 : 1;
          a.x -= nx * overlap * am;
          a.y -= ny * overlap * am;
          b.x += nx * overlap * bm;
          b.y += ny * overlap * bm;
          const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rel < 0) {
            const impulse = rel * 0.55;
            if (!a.held) {
              a.vx += nx * impulse;
              a.vy += ny * impulse;
            }
            if (!b.held) {
              b.vx -= nx * impulse;
              b.vy -= ny * impulse;
            }
          }
        }
      }

      for (const b of bubbles) {
        if (!b.alive) continue;
        if (!b.held) {
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.x < b.r) {
            b.x = b.r;
            b.vx = Math.abs(b.vx) * 0.5;
          } else if (b.x > W - b.r) {
            b.x = W - b.r;
            b.vx = -Math.abs(b.vx) * 0.5;
          }
          // floated out of the top: comes back in from below
          if (b.y < -b.r * 1.1) {
            b.y = H + b.r * 1.1;
            b.x = b.r + Math.random() * Math.max(1, W - 2 * b.r);
            b.vx = 0;
            b.vy = 0;
          } else if (b.vy > 0 && b.y > H - b.r) {
            // pushed down (by scrolling, or thrown): it bounces off the bottom edge, as off the sides,
            // instead of sinking out of sight; one rising back in from below passes straight through
            b.y = Math.min(b.y, H + b.r);
            b.vy = -Math.abs(b.vy) * 0.5;
          }
          place(b);
        }
        // stretched a little along the way it moves, as soap does
        const speed = Math.hypot(b.vx, b.vy);
        const s = Math.min(0.14, speed * 0.02);
        const angle = Math.atan2(b.vy, b.vx);
        b.body.style.transform = s > 0.004 ? `rotate(${angle}rad) scale(${1 + s}, ${1 - s}) rotate(${-angle}rad)` : '';
      }
    };
    gsap.ticker.add(tick);

    const ro = new ResizeObserver(() => {
      const nw = el.clientWidth;
      const nh = el.clientHeight;
      if (!nw || !nh) return;
      bubbles.forEach((b) => {
        b.x *= nw / W;
        b.y *= nh / H;
        place(b);
      });
      W = nw;
      H = nh;
    });
    ro.observe(el);

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      ro.disconnect();
      offScroll?.();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      cleanups.forEach((fn) => fn());
      timers.forEach((t) => t.kill());
      bubbles.forEach((b) => gsap.killTweensOf(b.pop));
    };
  }, [soaps, splash, lenis]);

  return (
    <div ref={field} className={`soap-field soap-field--${tone}`} aria-hidden="true">
      {soaps.map((_, i) => (
        <span key={i} className="soap">
          <span className="soap-pop">
            <span className="soap-body">
              <span className="soap-film" style={{ '--film-speed': `${7 + (i % 4) * 2.5}s`, '--film-from': `${(i * 67) % 360}deg` } as React.CSSProperties} />
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}

/* ---------------- the cursor's own bubble ---------------- */

/**
 * A small soap bubble that trails the cursor across the whole page, swells over anything you can
 * click, and squashes when you press. Mouse only, and not with reduced motion.
 */
export function BubbleCursor() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !fine() || reduced()) return;
    gsap.set(el, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    const toX = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const toY = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    let shown = false;
    let over = false;
    const size = () => (over ? 1.9 : 1);
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      if (!shown) {
        shown = true;
        toX(event.clientX, event.clientX);
        toY(event.clientY, event.clientY);
        gsap.to(el, { autoAlpha: 1, duration: 0.3, overwrite: 'auto' });
      }
      toX(event.clientX);
      toY(event.clientY);
      const target = event.target instanceof Element ? event.target : null;
      const hit = Boolean(target?.closest('a, button, input, textarea, label, .soap'));
      if (hit !== over) {
        over = hit;
        gsap.to(el, { scale: size(), duration: 0.8, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
      }
    };
    const onDown = () => gsap.to(el, { scale: size() * 0.7, duration: 0.12, ease: 'power2.out', overwrite: 'auto' });
    const onUp = () => gsap.to(el, { scale: size(), duration: 0.9, ease: 'elastic.out(1.1, 0.4)', overwrite: 'auto' });
    const onLeave = () => {
      shown = false;
      gsap.to(el, { autoAlpha: 0, duration: 0.3, overwrite: 'auto' });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(el);
    };
  }, []);

  return (
    <span ref={ref} className="soap-cursor" aria-hidden="true">
      <span className="soap-film" />
    </span>
  );
}

/* ---------------- small gestures ---------------- */

/** the wiggle ease, made on first use (in the browser: CustomEase cannot register during the server render) */
let wiggleEase = '';
const soapWiggle = () => {
  if (!wiggleEase) {
    CustomWiggle.create('soapWiggle', { wiggles: 7, type: 'easeOut' });
    wiggleEase = 'soapWiggle';
  }
  return wiggleEase;
};

/** a jelly wobble, for a card the cursor has just reached */
export function jelly(el: Element) {
  if (reduced()) return;
  gsap.fromTo(el, { scaleX: 1.035, scaleY: 0.965 }, { scaleX: 1, scaleY: 1, duration: 1.3, ease: 'elastic.out(1.2, 0.28)', overwrite: 'auto' });
}

/** a little wiggle, for the photo */
export function wiggle(el: Element) {
  if (reduced()) return;
  gsap.to(el, { rotation: '+=4', duration: 1.1, ease: soapWiggle(), overwrite: 'auto' });
}

/** a few tiny bubbles blown up from a point inside `container` (which needs position: relative) */
export function blow(container: HTMLElement, x: number, y: number, count = 4) {
  if (reduced()) return;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'mini-soap';
    s.setAttribute('aria-hidden', 'true');
    const size = gsap.utils.random(7, 18);
    Object.assign(s.style, { width: `${size}px`, height: `${size}px`, left: `${x - size / 2}px`, top: `${y - size / 2}px` });
    container.appendChild(s);
    gsap.fromTo(s, { scale: 0.2 }, { scale: 1, duration: 0.5, ease: 'back.out(2.2)', delay: i * 0.07 });
    gsap.to(s, {
      duration: gsap.utils.random(1.5, 2.3),
      delay: i * 0.07,
      physics2D: { velocity: gsap.utils.random(60, 140), angle: gsap.utils.random(-125, -55), gravity: -45 },
      autoAlpha: 0,
      ease: 'none',
      onComplete: () => s.remove(),
    });
  }
}

/** how many bubbles have been popped on this visit, for the footer */
export function PopCount() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const add = () => setCount((n) => n + 1);
    window.addEventListener('soap:pop', add);
    return () => window.removeEventListener('soap:pop', add);
  }, []);
  if (!count) return null;
  return (
    <span className="pop-count" aria-live="polite">
      {count} {count === 1 ? 'bubble' : 'bubbles'} popped
    </span>
  );
}
