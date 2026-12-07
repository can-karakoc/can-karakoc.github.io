'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from '@/lib/motion';
import type { VantaFx } from './vantaFx';
import './backgrounds.css';

gsap.registerPlugin(ScrollTrigger);

/** each effect in the palette: navy underneath, periwinkle and teal for the light */
const OPTIONS: Record<VantaFx, Record<string, unknown>> = {
  fog: {
    baseColor: 0x040d1e,
    lowlightColor: 0x0b3f44,
    midtoneColor: 0x1f2d78,
    highlightColor: 0x6f7ee0,
    blurFactor: 0.72,
    speed: 0.6,
    zoom: 0.7,
    scale: 2,
    scaleMobile: 3,
  },
  clouds2: {
    backgroundColor: 0x040d1e,
    skyColor: 0x0f1d48,
    cloudColor: 0x16296a,
    lightColor: 0x5562c0,
    speed: 0.5,
    texturePath: '/vanta/noise.png',
    scale: 2,
    scaleMobile: 3,
  },
  halo: {
    backgroundColor: 0x040d1e,
    baseColor: 0x1a6e8a,
    amplitudeFactor: 0.8,
    size: 0.95,
    xOffset: 0.3,
    yOffset: 0.14,
    scale: 1,
    scaleMobile: 2,
  },
};

const LOADERS: Record<VantaFx, () => Promise<{ default: unknown }>> = {
  fog: () => import('vanta/dist/vanta.fog.min'),
  clouds2: () => import('vanta/dist/vanta.clouds2.min'),
  halo: () => import('vanta/dist/vanta.halo.min'),
};

type Effect = {
  destroy: () => void;
  renderer?: { dispose?: () => void; forceContextLoss?: () => void; getPixelRatio?: () => number } | null;
  uniforms?: { iResolution?: { value: { set: (x: number, y: number) => void } } };
  width?: number;
  height?: number;
  onUpdate?: () => void;
};
type Make = (options: Record<string, unknown>) => Effect;

/**
 * A Vanta.js effect behind the greeting (three.js r134, which Vanta was built for), loaded only on
 * the pages that use it, after the page has shown. Scrolling down drifts it away and fades it out.
 * With reduced motion (or no WebGL) it is a still gradient in the same colours.
 *
 * `blend` is for the home page, where the living gradient runs beneath: the fog dissolves into it at
 * the bottom of the greeting instead of fading to navy, and the gradient is the still fallback.
 */
export function VantaHero({ fx, options, blend = false }: { fx: VantaFx; options?: Record<string, unknown>; blend?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const extra = useRef(options);
  extra.current = options;

  useEffect(() => {
    const el = host.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let effect: Effect | null = null;
    let cancelled = false;
    root.current?.removeAttribute('data-ready');

    (async () => {
      const [THREE, mod] = await Promise.all([import('three'), LOADERS[fx]()]);
      if (cancelled) return;
      // the Vanta bundles are UMD: depending on interop the factory sits at .default or .default.default
      const exported = mod.default as Make | { default: Make };
      const make = typeof exported === 'function' ? exported : exported.default;
      effect = make({
        el,
        THREE,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        ...OPTIONS[fx],
        ...extra.current,
      });
      // Fog and Clouds measure the screen in CSS pixels but draw in device pixels, so on a retina
      // screen their picture slips (the clouds sink to the bottom). Before each frame, give them
      // the canvas's real size. (Halo already allows for the pixel ratio.)
      if (fx !== 'halo') {
        const e = effect;
        e.onUpdate = () => {
          const ratio = e.renderer?.getPixelRatio?.() ?? 1;
          e.uniforms?.iResolution?.value.set((e.width ?? 0) * ratio, (e.height ?? 0) * ratio);
        };
      }
      root.current?.setAttribute('data-ready', '');
    })().catch(() => {
      /* no WebGL: the still gradient underneath stays */
    });

    return () => {
      cancelled = true;
      if (!effect) return;
      const renderer = effect.renderer;
      effect.destroy();
      renderer?.dispose?.();
      renderer?.forceContextLoss?.();
    };
  }, [fx]);

  // as the greeting scrolls away, the effect drifts down a little and fades
  useEffect(() => {
    const el = root.current;
    if (!el?.parentElement) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to(el, {
        ...motion.fog.leave,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top top', end: 'bottom top', scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root} className={`vanta-hero vanta-hero--${fx}${blend ? ' vanta-hero--blend' : ''}`} aria-hidden="true">
      <div ref={host} className="vanta-host" />
      <div className="vanta-scrim" />
    </div>
  );
}
