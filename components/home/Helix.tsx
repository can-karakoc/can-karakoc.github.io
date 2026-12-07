'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import gsap from 'gsap';
import { burstAt } from '@/components/bubbles/Bubbles';
import { motion } from '@/lib/motion';

/** strand A's bases, read from the top (ATG first: the start codon); strand B pairs with them */
const SEQUENCE = 'ATGGCTACGTTAGC'.split('');
const PAIR: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
/** each base's colour, from the soap film's palette */
const BASE: Record<string, string> = { A: '#5fd9a0', T: '#ff8fcf', G: '#ffc94d', C: '#a99bff' };

const N = SEQUENCE.length;
/** how many times the strands wind round over the helix's length */
const TURNS = 1.2;
/** how far round strand B sits from strand A: a little under half a turn, for DNA's two grooves */
const GROOVE = Math.PI * 0.78;
/** the helix lies across the panel at this angle from upright */
const SLANT = (-24 * Math.PI) / 180;
const DEG = Math.PI / 180;

const { spin: SPIN, drag: DRAG, keep: KEEP, lean: LEAN, regrow: REGROW } = motion.helix;

type Bead = {
  el: HTMLSpanElement;
  strand: number;
  i: number;
  /** grown (1) or popped (0) */
  k: number;
  /** swells a little under the cursor */
  h: number;
  alive: boolean;
  /** where it was last drawn: centre, depth and radius on screen, in px */
  x: number;
  y: number;
  z: number;
  r: number;
};

/**
 * The one 3D object on About: a double helix of glass beads, joined by base pairs in the soap
 * film's colours. It turns slowly while it is on screen and leans toward the cursor; drag across it
 * to spin it (a flick keeps it spinning for a moment). Tap a bead and it pops like the bubbles, then
 * grows back (with bubbles: in the other looks it just bounces). The beads are drawn in perspective
 * on GSAP's ticker, the far ones smaller and fainter. `spinBy` turns it further (the About story
 * turns it as the page scrolls). With reduced motion it holds still unless dragged.
 */
export function Helix({ pops, spinBy }: { pops: boolean; spinBy?: MutableRefObject<number> }) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = stage.current;
    const svg = root?.querySelector('svg');
    if (!root || !svg) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const beads: Bead[] = [...root.querySelectorAll<HTMLSpanElement>('.helix-bead')].map((el) => ({
      el,
      strand: Number(el.dataset.strand),
      i: Number(el.dataset.i),
      k: still ? 1 : 0,
      h: 1,
      alive: true,
      x: 0,
      y: 0,
      z: 0,
      r: 0,
    }));
    const pairOf = (i: number) => [beads[i], beads[N + i]];
    const rungs = [...root.querySelectorAll<SVGGElement>('.helix-rung')].map((g) => ({
      g,
      lines: [...g.querySelectorAll('line')],
    }));

    // the helix's size follows the panel's
    let w = 0;
    let h = 0;
    let len = 0;
    let rad = 0;
    let bead = 0;
    let lens = 0;
    const size = () => {
      w = root.clientWidth;
      h = root.clientHeight;
      len = Math.min(h * 0.9, w * 1.08);
      rad = len * 0.17;
      bead = len * 0.048;
      lens = len * 1.7;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      beads.forEach((b) => {
        b.el.style.width = `${2 * bead}px`;
        b.el.style.height = `${2 * bead}px`;
      });
    };

    let spin = 0.6;
    let fling = 0;
    let tiltX = 0;
    let tiltY = 0;
    let aimX = 0;
    let aimY = 0;
    let dragging = false;

    /** a base pair is drawn while both its beads are there */
    const both = (a: Bead, b: Bead) => a.k > 0.05 && b.k > 0.05;

    const draw = (dt: number) => {
      if (!still && !dragging) spin += SPIN * dt;
      spin += fling;
      fling *= Math.pow(KEEP, dt * 60);
      const ease = Math.min(1, dt * 4.5);
      tiltX += (aimX - tiltX) * ease;
      tiltY += (aimY - tiltY) * ease;
      // not laid out yet (or hidden): nothing to draw until the panel has a size
      if (!lens) return;
      const cs = Math.cos(SLANT);
      const sn = Math.sin(SLANT);
      const cx = Math.cos(tiltX);
      const sx = Math.sin(tiltX);
      const cy = Math.cos(tiltY);
      const sy = Math.sin(tiltY);

      for (const b of beads) {
        const t = b.i / (N - 1);
        const phi = t * TURNS * Math.PI * 2 + spin + (spinBy?.current || 0) + b.strand * GROOVE;
        // round the axis, then slanted across the panel, then leaning toward the cursor
        const x0 = rad * Math.cos(phi);
        const y0 = (t - 0.5) * len;
        const z0 = rad * Math.sin(phi);
        const x1 = x0 * cs - y0 * sn;
        const y1 = x0 * sn + y0 * cs;
        const y2 = y1 * cx - z0 * sx;
        const z2 = y1 * sx + z0 * cx;
        const x3 = x1 * cy + z2 * sy;
        const z3 = -x1 * sy + z2 * cy;
        const s = lens / (lens - z3);
        b.x = w / 2 + x3 * s;
        b.y = h / 2 + y2 * s;
        b.z = z3;
        const scale = s * b.k * b.h;
        b.r = bead * scale;
        const near = gsap.utils.clamp(0, 1, (z3 / rad + 1) / 2);
        b.el.style.transform = `translate3d(${(b.x - bead).toFixed(1)}px, ${(b.y - bead).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        b.el.style.zIndex = String(200 + Math.round(z3));
        b.el.style.opacity = (0.58 + 0.42 * near).toFixed(3);
      }

      rungs.forEach(({ g, lines }, i) => {
        const [a, b] = pairOf(i);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const ux = dx / d;
        const uy = dy / d;
        const x1 = a.x + ux * a.r * 0.82;
        const y1 = a.y + uy * a.r * 0.82;
        const x2 = b.x - ux * b.r * 0.82;
        const y2 = b.y - uy * b.r * 0.82;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const ends = [
          [x1, y1, mx, my],
          [mx, my, x2, y2],
          [x1, y1 - bead * 0.08, x2, y2 - bead * 0.08],
        ];
        lines.forEach((line, n) => {
          const [p, q, r, s] = ends[n];
          line.setAttribute('x1', p.toFixed(1));
          line.setAttribute('y1', q.toFixed(1));
          line.setAttribute('x2', r.toFixed(1));
          line.setAttribute('y2', s.toFixed(1));
        });
        g.style.strokeWidth = `${(both(a, b) ? bead * 0.4 : 0).toFixed(1)}px`;
        g.style.opacity = Math.min(a.k, b.k, 1).toFixed(3);
      });
    };

    // on GSAP's ticker, only while the helix is on screen
    let last = 0;
    const tick = (time: number) => {
      const dt = last ? Math.min(0.05, time - last) : 0;
      last = time;
      draw(dt);
    };
    let running = false;
    let grown = still;
    const start = () => {
      if (running) return;
      running = true;
      last = 0;
      gsap.ticker.add(tick);
      if (!grown) {
        grown = true;
        // the beads grow in pair by pair, top to bottom
        const order = [...beads].sort((p, q) => p.i - q.i || p.strand - q.strand);
        gsap.to(order, { k: 1, duration: 0.7, ease: 'back.out(1.8)', stagger: 0.035 });
      }
    };
    const stop = () => {
      running = false;
      gsap.ticker.remove(tick);
    };
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0.2 });
    io.observe(root);
    const ro = new ResizeObserver(() => {
      size();
      draw(0);
    });
    ro.observe(root);
    size();
    draw(0);

    // leaning toward the cursor
    const aim = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || still || dragging) return;
      const r = root.getBoundingClientRect();
      aimY = ((event.clientX - r.left) / r.width - 0.5) * 2 * LEAN * DEG;
      aimX = ((event.clientY - r.top) / r.height - 0.5) * 1.4 * LEAN * DEG;
    };
    const rest = () => {
      if (dragging) return;
      aimX = 0;
      aimY = 0;
    };

    // a tap pops a bead (or bounces it); a drag spins the helix
    const pop = (b: Bead) => {
      if (!b.alive) return;
      if (!pops) {
        gsap.fromTo(b, { k: 1.28 }, { k: 1, duration: 0.9, ease: 'elastic.out(1.1, 0.4)', overwrite: true });
        return;
      }
      b.alive = false;
      burstAt(root, b.x, b.y, b.r);
      window.dispatchEvent(new Event('soap:pop'));
      gsap.to(b, { k: 0, duration: still ? 0 : 0.12, ease: 'power2.in', overwrite: true });
      gsap.to(b, {
        k: 1,
        delay: REGROW,
        duration: still ? 0 : 0.9,
        ease: 'elastic.out(1, 0.55)',
        onStart: () => {
          b.alive = true;
        },
      });
    };
    let lastX = 0;
    let moved = 0;
    let pressed: Bead | undefined;
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      dragging = true;
      lastX = event.clientX;
      moved = 0;
      const el = (event.target as Element).closest('.helix-bead');
      pressed = el ? beads.find((b) => b.el === el) : undefined;
      root.classList.add('is-dragging');
      try {
        root.setPointerCapture(event.pointerId);
      } catch {
        // the pointer had already gone
      }
      if (!running) draw(0);
    };
    const move = (event: PointerEvent) => {
      if (!dragging) return aim(event);
      const dx = event.clientX - lastX;
      lastX = event.clientX;
      moved += Math.abs(dx);
      spin += dx * DRAG;
      fling = still ? 0 : dx * DRAG * 0.9;
      if (!running) draw(0);
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      root.classList.remove('is-dragging');
      if (moved < 6 && pressed) pop(pressed);
      pressed = undefined;
    };
    const cancel = () => {
      dragging = false;
      fling = 0;
      pressed = undefined;
      root.classList.remove('is-dragging');
    };

    // the bead under the cursor swells, and its base pair lights up
    const hover = (event: PointerEvent, on: boolean) => {
      if (event.pointerType !== 'mouse') return;
      const el = (event.target as Element).closest('.helix-bead');
      const b = el && beads.find((x) => x.el === el);
      if (!b) return;
      gsap.to(b, { h: on ? 1.16 : 1, duration: 0.35, ease: 'power3.out' });
      rungs[b.i]?.g.classList.toggle('is-lit', on);
    };
    const over = (event: PointerEvent) => hover(event, true);
    const out = (event: PointerEvent) => hover(event, false);

    root.addEventListener('pointerdown', down);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', cancel);
    root.addEventListener('pointerleave', rest);
    root.addEventListener('pointerover', over);
    root.addEventListener('pointerout', out);
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', up);
      root.removeEventListener('pointercancel', cancel);
      root.removeEventListener('pointerleave', rest);
      root.removeEventListener('pointerover', over);
      root.removeEventListener('pointerout', out);
      gsap.killTweensOf(beads);
    };
  }, [pops]);

  return (
    <div ref={stage} className={`helix${pops ? ' helix--pops' : ''}`} aria-hidden="true">
      <svg className="helix-rungs" preserveAspectRatio="none">
        {SEQUENCE.map((base, i) => (
          <g key={i} className="helix-rung">
            <line className="helix-rung-half" stroke={BASE[base]} />
            <line className="helix-rung-half" stroke={BASE[PAIR[base]]} />
            <line className="helix-rung-gloss" />
          </g>
        ))}
      </svg>
      {[0, 1].map((strand) =>
        SEQUENCE.map((_, i) => (
          <span key={`${strand}-${i}`} className={`helix-bead helix-bead--${strand ? 'b' : 'a'}`} data-strand={strand} data-i={i} />
        )),
      )}
    </div>
  );
}
