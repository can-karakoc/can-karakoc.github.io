'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Grainient from '@/components/bits/Grainient/Grainient';
import { AURORA } from '@/lib/palettes';
import { motion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Glossy bubbles from the current site: each rises, wobbles and pops on a loop, and drifts at its
 * own speed as the card scrolls (a parallax, like the current site's lagging bubbles). The small
 * ones only appear on wider screens.
 */
const BUBBLES = [
  { size: 128, top: '22%', left: '80%', blur: 12, delay: 0, duration: 12, factor: 0.32 },
  { size: 96, top: '48%', left: '7%', blur: 10, delay: 2, duration: 11, factor: 0.38 },
  { size: 72, top: '16%', left: '46%', blur: 8, delay: 1.5, duration: 10, factor: 0.42, wide: true },
  { size: 160, top: '40%', left: '66%', blur: 14, delay: 3, duration: 14, factor: 0.28 },
  { size: 56, top: '64%', left: '86%', blur: 7, delay: 4, duration: 9, factor: 0.46, wide: true },
  { size: 104, top: '72%', left: '26%', blur: 11, delay: 1, duration: 12.5, factor: 0.35, wide: true },
  { size: 48, top: '30%', left: '30%', blur: 6, delay: 2.6, duration: 9.5, factor: 0.48, wide: true },
];

export function Bubbles({ tone = 'light' }: { tone?: 'light' | 'deep' }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference) and (min-width: 768px)', () => {
      el.querySelectorAll<HTMLElement>('[data-factor]').forEach((bubble) => {
        gsap.to(bubble, {
          y: () => -Number(bubble.dataset.factor) * el.offsetHeight * 0.6,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className={`bubbles bubbles--${tone}`} aria-hidden="true">
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className={`bubble${b.wide ? ' bubble--wide' : ''}`}
          data-factor={b.factor}
          style={{ top: b.top, left: b.left, width: b.size, height: b.size }}
        >
          <span
            className="bubble-rise"
            style={{ animationDuration: `${b.duration}s`, animationDelay: `${b.delay}s` }}
          >
            <span className="bubble-glass" style={{ '--bubble-blur': `${b.blur}px`, animationDelay: `${b.delay * 0.5}s` } as React.CSSProperties} />
          </span>
        </span>
      ))}
    </div>
  );
}

const PHONE = '(max-width: 639px)';

/** whether the screen is phone-sized (false while rendering on the server; the gradient only draws in the browser) */
function usePhone() {
  return useSyncExternalStore(
    (change) => {
      const query = window.matchMedia(PHONE);
      query.addEventListener('change', change);
      return () => query.removeEventListener('change', change);
    },
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
}

/**
 * The background behind the greeting: the current site's aurora (soft cyan, green, cobalt and teal
 * glows drifting over white and pale sky), rebuilt with React Bits' Grainient so it moves smoothly and
 * stirs under the cursor, with the white glow at the top, the faint blue grid and (in the Aero look)
 * the bubbles. On a phone its colours come as soft patches spread evenly over the card (see
 * motion.auroraPhone). The other looks bring their own: glass droplets, or soap bubbles you can pop.
 */
export function Aurora({ bubbles = true }: { bubbles?: boolean }) {
  const phone = usePhone();
  return (
    <div className="aurora" aria-hidden="true">
      <Grainient colors={AURORA} {...motion.aurora} {...(phone ? motion.auroraPhone : null)} clickSwirl={false} className="aurora-gradient" />
      <div className="aurora-glow" />
      <div className="aero-grid aurora-grid" />
      {bubbles && <Bubbles />}
    </div>
  );
}
