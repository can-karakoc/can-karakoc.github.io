'use client';

import { useEffect, useRef } from 'react';
import './vanta-layer.css';

/**
 * A Vanta.js effect filling a card, as a screen-sized layer that sticks while the card scrolls past
 * (so a tall card never means a huge canvas). It loads three.js and the effect only when the card
 * comes near the screen, and Vanta itself skips frames while the card is off screen. With reduced
 * motion, or without WebGL, the card's own background shows instead. `soft` blurs the effect into
 * drifting light (Vanta's waves are faceted; softened, they read as light moving through water).
 */
const LOADERS = {
  waves: () => import('vanta/dist/vanta.waves.min'),
} as const;

export type VantaLayerFx = keyof typeof LOADERS;

/** the effect's options, or a function that works them out from the layer when the effect starts */
export type VantaOptions = Record<string, unknown> | ((host: HTMLElement) => Record<string, unknown>);

export type VantaEffect = {
  destroy: () => void;
  renderer?: { dispose?: () => void; forceContextLoss?: () => void } | null;
  scene?: { children: { material?: { fragmentShader?: string; needsUpdate?: boolean } }[] };
};
type Effect = VantaEffect;
type Make = (options: Record<string, unknown>) => Effect;

export function VantaLayer({
  fx,
  options,
  prepare,
  soft = false,
  fade = false,
}: {
  fx: VantaLayerFx;
  options: VantaOptions;
  /** a last adjustment to the effect once it exists (a shader tweak, say) */
  prepare?: (effect: VantaEffect) => void;
  /** blur the effect into drifting light */
  soft?: boolean;
  /** fade the effect out downwards, at --fade-at (set on the layer) */
  fade?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const settings = useRef(options);
  settings.current = options;
  const adjust = useRef(prepare);
  adjust.current = prepare;

  useEffect(() => {
    const el = host.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let effect: Effect | null = null;
    let cancelled = false;

    const start = async () => {
      const [THREE, mod] = await Promise.all([import('three'), LOADERS[fx]()]);
      if (cancelled) return;
      const exported = mod.default as Make | { default: Make };
      const make = typeof exported === 'function' ? exported : exported.default;
      effect = make({
        el,
        THREE,
        mouseControls: true,
        touchControls: false,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        scale: 1,
        scaleMobile: 1,
        ...(typeof settings.current === 'function' ? settings.current(el) : settings.current),
      });
      adjust.current?.(effect);
      root.current?.setAttribute('data-ready', '');
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        start().catch(() => {
          /* no WebGL: the card's own background stays */
        });
      },
      { rootMargin: '600px 0px' },
    );
    io.observe(el);

    return () => {
      cancelled = true;
      io.disconnect();
      if (!effect) return;
      const renderer = effect.renderer;
      effect.destroy();
      renderer?.dispose?.();
      renderer?.forceContextLoss?.();
    };
  }, [fx]);

  return (
    <div ref={root} className={`vanta-layer${soft ? ' vanta-layer--soft' : ''}${fade ? ' vanta-layer--fade' : ''}`} aria-hidden="true">
      <div className="vanta-layer-sticky">
        <div ref={host} className="vanta-layer-host" />
      </div>
      <div className="vanta-layer-shade" />
    </div>
  );
}
