'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/** where it turns: a computer with a mouse, wide enough for the picture to stand beside the words, with motion allowed */
const WHERE = '(min-width: 960px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

const VARS = ['--look-x', '--look-y', '--look-dx', '--look-dy'];

/**
 * A picture that turns to face the cursor wherever the cursor is on the screen, as if it were looking
 * at it: over the words to its left it turns toward them, right in front of it it faces you squarely,
 * above or below it tips back or forward, and it drifts a few px toward it. It turns up to `turn`
 * degrees left or right and `nod` up or down (reached at a cursor half a screen away), easing after
 * the cursor over about `follow` seconds (GSAP quickTo), and when the cursor leaves the page it settles
 * back to `rest` ([x, y] degrees). Scrolling counts too, since the picture moves under a still cursor.
 *
 * It only writes --look-x and --look-y (degrees) and --look-dx and --look-dy (px) on the element, for
 * its CSS transform, which holds the resting lean as their fallbacks: so a phone, a touch screen and
 * reduced motion simply keep that lean. The place is measured on the element's parent, which holds
 * still while the picture turns.
 */
export function useLookAt<T extends HTMLElement>({
  turn,
  nod,
  drift,
  follow,
  rest,
}: {
  turn: number;
  nod: number;
  drift: number;
  follow: number;
  rest: readonly [number, number];
}) {
  const ref = useRef<T>(null);
  const [restX, restY] = rest;

  useEffect(() => {
    const el = ref.current;
    const anchor = el?.parentElement;
    if (!el || !anchor) return;
    const mm = gsap.matchMedia();

    mm.add(WHERE, () => {
      let live = true;
      const pose = { x: restX, y: restY, dx: 0, dy: 0 };
      const paint = () => {
        if (!live) return;
        el.style.setProperty('--look-x', `${pose.x.toFixed(2)}deg`);
        el.style.setProperty('--look-y', `${pose.y.toFixed(2)}deg`);
        el.style.setProperty('--look-dx', `${pose.dx.toFixed(1)}px`);
        el.style.setProperty('--look-dy', `${pose.dy.toFixed(1)}px`);
      };
      const opts = { duration: follow, ease: 'power3.out', onUpdate: paint };
      const toX = gsap.quickTo(pose, 'x', opts);
      const toY = gsap.quickTo(pose, 'y', opts);
      const toDx = gsap.quickTo(pose, 'dx', opts);
      const toDy = gsap.quickTo(pose, 'dy', opts);

      let cursor: { x: number; y: number } | null = null;
      const aim = () => {
        if (!cursor) return;
        const r = anchor.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const nx = gsap.utils.clamp(-1, 1, (cursor.x - (r.left + r.width / 2)) / (window.innerWidth / 2));
        const ny = gsap.utils.clamp(-1, 1, (cursor.y - (r.top + r.height / 2)) / (window.innerHeight / 2));
        toX(-ny * nod);
        toY(nx * turn);
        toDx(nx * drift);
        toDy(ny * drift);
      };
      const move = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        cursor = { x: event.clientX, y: event.clientY };
        aim();
      };
      // the cursor has left the page (out of the window, not just onto another element)
      const away = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse' || event.relatedTarget) return;
        cursor = null;
        toX(restX);
        toY(restY);
        toDx(0);
        toDy(0);
      };

      window.addEventListener('pointermove', move, { passive: true });
      window.addEventListener('scroll', aim, { passive: true });
      document.addEventListener('pointerout', away);
      return () => {
        live = false;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('scroll', aim);
        document.removeEventListener('pointerout', away);
        gsap.killTweensOf(pose);
        for (const name of VARS) el.style.removeProperty(name);
      };
    });

    return () => mm.revert();
  }, [turn, nod, drift, follow, restX, restY]);

  return ref;
}
