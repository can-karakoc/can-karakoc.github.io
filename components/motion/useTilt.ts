'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * A card that leans toward the cursor and drifts a little after it, lifting slightly while the
 * cursor is on it (GSAP quickTo, so it follows smoothly and settles back when the cursor leaves).
 * The cursor's place is also set as --tx and --ty, for a soft light on the card. It listens on the
 * card's parent, which holds still, so the moving card never slips out from under the cursor. Only
 * for a mouse; with reduced motion the card stays put.
 */
export function useTilt<T extends HTMLElement>({ tilt = 6, follow = 8, lift = 1.02 }: { tilt?: number; follow?: number; lift?: number } = {}) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    const frame = el?.parentElement;
    if (!el || !frame) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.set(el, { transformPerspective: 1100, transformOrigin: '50% 50%' });
    const opts = { duration: 0.75, ease: 'power3.out' };
    const rx = gsap.quickTo(el, 'rotationX', opts);
    const ry = gsap.quickTo(el, 'rotationY', opts);
    const x = gsap.quickTo(el, 'x', opts);
    const y = gsap.quickTo(el, 'y', opts);

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const r = frame.getBoundingClientRect();
      const px = gsap.utils.clamp(-0.5, 0.5, (event.clientX - r.left) / r.width - 0.5);
      const py = gsap.utils.clamp(-0.5, 0.5, (event.clientY - r.top) / r.height - 0.5);
      ry(px * tilt * 2);
      rx(-py * tilt * 2);
      x(px * follow * 2);
      y(py * follow * 2);
      el.style.setProperty('--tx', `${(px + 0.5) * 100}%`);
      el.style.setProperty('--ty', `${(py + 0.5) * 100}%`);
    };
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      el.classList.add('is-tilting');
      gsap.to(el, { scale: lift, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
    };
    const leave = () => {
      el.classList.remove('is-tilting');
      rx(0);
      ry(0);
      x(0);
      y(0);
      gsap.to(el, { scale: 1, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
    };

    frame.addEventListener('pointerenter', enter);
    frame.addEventListener('pointermove', move);
    frame.addEventListener('pointerleave', leave);
    return () => {
      frame.removeEventListener('pointerenter', enter);
      frame.removeEventListener('pointermove', move);
      frame.removeEventListener('pointerleave', leave);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: 'transform' });
    };
  }, [tilt, follow, lift]);

  return ref;
}
