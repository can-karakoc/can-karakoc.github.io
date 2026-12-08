'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import GlassSurface from '@/components/bits/GlassSurface/GlassSurface';
import { useLenis } from '@/components/scroll/SmoothScroll';
import { useShell } from '@/components/shell/Shell';
import { sizeOf } from '@/lib/images';
import { motion } from '@/lib/motion';
import './liquid.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * The Liquid glass look. Its surfaces are React Bits' GlassSurface: in Chrome and Edge they bend
 * whatever sits behind them (an SVG displacement filter on the backdrop), elsewhere they fall back
 * to frosted glass. The lens droplets and the loupe work everywhere, because they magnify a copy of
 * the content instead of filtering the backdrop. GSAP moves all of it.
 */

const fine = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- the glass itself ---------------- */

/**
 * A layer of liquid glass filling its parent (which needs position: relative), drawn behind the
 * parent's content. `data-glint` lets the cursor light reach it.
 */
export function LiquidLayer({
  radius = 26,
  strength = 1,
  frost = 0,
  className = '',
}: {
  radius?: number;
  /** how far the edges bend what is behind them */
  strength?: number;
  /** 0 is clear glass; up to 1 blurs and tints what is behind, for text sitting on the glass */
  frost?: number;
  className?: string;
}) {
  const g = motion.glass;
  return (
    <span className={`liquid-layer ${className}`.trim()} style={{ borderRadius: radius }} data-glint aria-hidden="true">
      <GlassSurface
        width="100%"
        height="100%"
        borderRadius={radius}
        borderWidth={g.rim}
        brightness={g.brightness}
        opacity={g.opacity}
        blur={g.blur}
        displace={g.displace + frost * 6}
        backgroundOpacity={0.08 + frost * 0.34}
        saturation={g.saturation}
        distortionScale={g.distortion * strength}
        redOffset={g.split[0]}
        greenOffset={g.split[1]}
        blueOffset={g.split[2]}
        renderer="svg"
      />
    </span>
  );
}

/**
 * The cursor as a light source: every glass surface near the pointer gets the pointer's position
 * (--gx, --gy) and direction (--ga), which liquid.css turns into a soft glare and a brighter rim on
 * the side facing the cursor.
 */
export function useCursorLight(active: boolean) {
  useEffect(() => {
    if (!active || !fine()) return;
    let x = -9999;
    let y = -9999;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const h = window.innerHeight;
      document.querySelectorAll<HTMLElement>('[data-glint]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > h + 80 || !r.width) return;
        el.style.setProperty('--gx', `${(x - r.left).toFixed(1)}px`);
        el.style.setProperty('--gy', `${(y - r.top).toFixed(1)}px`);
        const angle = (Math.atan2(y - (r.top + r.height / 2), x - (r.left + r.width / 2)) * 180) / Math.PI + 90;
        el.style.setProperty('--ga', `${angle.toFixed(1)}deg`);
      });
    };
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onMove as unknown as EventListener, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onMove as unknown as EventListener);
    };
  }, [active]);
}

/* ---------------- the floating nav ---------------- */

/**
 * The header, lifted out of the greeting's card into a pill of liquid glass that stays at the top
 * while the page scrolls under it. Scrolling fast makes it ripple: Lenis' velocity drives the glass
 * filter's displacement and a slight squash.
 */
export function LiquidNav({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const { ready } = useShell();

  useEffect(() => {
    const pill = root.current?.firstElementChild;
    if (!pill || !ready) return;
    const tween = gsap.fromTo(pill, { yPercent: -160, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: reduced() ? 0 : 1.1, ease: 'expo.out', delay: 0.25 });
    return () => {
      tween.kill();
    };
  }, [ready]);

  // over the deep blue card, the glass and its labels turn dark-mode
  useEffect(() => {
    const el = root.current;
    const card = document.querySelector('.card--contact');
    if (!el || !card) return;
    const trigger = ScrollTrigger.create({
      trigger: card,
      start: 'top 64px',
      end: 'bottom 64px',
      onToggle: (self) => el.classList.toggle('is-dark', self.isActive),
    });
    return () => {
      trigger.kill();
      el.classList.remove('is-dark');
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    const pill = el?.firstElementChild as HTMLElement | null;
    if (!el || !pill || !lenis || reduced()) return;
    const offsets = motion.glass.split;
    const base = motion.glass.distortion;
    const state = { v: 0 };
    const apply = () => {
      const k = Math.min(Math.abs(state.v) / 28, 1);
      el.querySelectorAll('feDisplacementMap').forEach((map, i) => map.setAttribute('scale', String(base * (1 + 1.3 * k) + (offsets[i] ?? 0))));
      gsap.set(pill, { scaleX: 1 + 0.025 * k, scaleY: 1 - 0.06 * k });
    };
    const to = gsap.quickTo(state, 'v', { duration: 0.5, ease: 'power3.out', onUpdate: apply });
    const settle = gsap.delayedCall(0.12, () => to(0)).pause();
    const off = lenis.on('scroll', (instance: { velocity: number }) => {
      to(instance.velocity);
      settle.restart(true);
    });
    return () => {
      off();
      settle.kill();
      gsap.set(pill, { clearProps: 'scale' });
    };
  }, [lenis]);

  return (
    <div ref={root} className="liquid-nav">
      <div className="liquid-nav-pill">
        <LiquidLayer radius={30} frost={0.85} />
        {children}
      </div>
    </div>
  );
}

/* ---------------- lens droplets ---------------- */

export interface Drop {
  /** diameter in px on a wide screen (phones get about 60%) */
  size: number;
  /** where it drifts around, as fractions of the magnified element's box */
  x: number;
  y: number;
}

/**
 * Glass droplets drifting over a big piece of type (the greeting, "Contact me"), magnifying it. Each
 * droplet holds a copy of the type, scaled up around the droplet's centre, and the real type gets a
 * matching hole so only the magnified copy shows through. The largest droplet follows the cursor
 * along the line, like a magnifying glass. Put this inside the card, after the type.
 */
export function LensField({ target, drops, ready, zoom = 1.24 }: { target: string; drops: Drop[]; ready: boolean; zoom?: number }) {
  const field = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = field.current;
    const host = el?.parentElement;
    if (!el || !host || !ready) return;
    const source = host.querySelector<HTMLElement>(target);
    if (!source) return;
    const still = reduced();
    const small = window.innerWidth < 640;
    const list = small ? drops.slice(0, Math.max(1, Math.ceil(drops.length / 2))) : drops;

    type Lens = { drop: HTMLSpanElement; view: HTMLSpanElement; d: Drop; size: number; r: number; x: number; y: number; vx: number; vy: number; seed: number };
    const lenses: Lens[] = list.map((d, i) => {
      const drop = document.createElement('span');
      drop.className = 'lens';
      const view = document.createElement('span');
      view.className = 'lens-view';
      const glass = document.createElement('span');
      glass.className = 'lens-glass';
      glass.setAttribute('data-glint', '');
      drop.append(view, glass);
      el.appendChild(drop);
      return { drop, view, d, size: small ? d.size * 0.6 : d.size, r: 0, x: 0, y: 0, vx: 0, vy: 0, seed: i * 2.4 + Math.random() };
    });
    // the biggest one is the magnifying glass that follows the cursor
    const lead = lenses.reduce((a, b) => (b.size > a.size ? b : a));

    const box = { w: 0, h: 0, sx: 0, sy: 0, sw: 0, sh: 0 };
    const measure = () => {
      const f = el.getBoundingClientRect();
      const s = source.getBoundingClientRect();
      Object.assign(box, { w: f.width, h: f.height, sx: s.left - f.left, sy: s.top - f.top, sw: s.width, sh: s.height });
      const copy = source.cloneNode(true) as HTMLElement;
      copy.removeAttribute('id');
      copy.classList.add('lens-copy');
      Object.assign(copy.style, {
        position: 'absolute',
        left: `${box.sx}px`,
        top: `${box.sy}px`,
        width: `${box.sw}px`,
        margin: '0',
        fontSize: getComputedStyle(source).fontSize,
        maskImage: 'none',
        webkitMaskImage: 'none',
      });
      lenses.forEach((lens) => {
        lens.view.replaceChildren(copy.cloneNode(true));
        Object.assign(lens.view.style, { width: `${box.w}px`, height: `${box.h}px` });
      });
    };

    const home = (lens: Lens, t: number) => {
      const drift = still ? 0 : 1;
      return {
        x: box.sx + lens.d.x * box.sw + Math.sin(t * 0.21 + lens.seed) * box.sw * 0.07 * drift,
        y: box.sy + lens.d.y * box.sh + Math.cos(t * 0.17 + lens.seed * 1.3) * box.sh * 0.12 * drift,
      };
    };

    measure();
    lenses.forEach((lens) => Object.assign(lens, home(lens, 0)));

    const pointer = { x: 0, y: 0, inside: false };
    const onMove = (event: PointerEvent) => {
      const f = el.getBoundingClientRect();
      pointer.x = event.clientX - f.left;
      pointer.y = event.clientY - f.top;
      pointer.inside = true;
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    if (fine() && !still) {
      host.addEventListener('pointermove', onMove);
      host.addEventListener('pointerleave', onLeave);
    }

    const render = () => {
      const holes: string[] = [];
      lenses.forEach((lens) => {
        const r = lens.r;
        lens.drop.style.width = lens.drop.style.height = `${(2 * r).toFixed(1)}px`;
        lens.drop.style.transform = `translate3d(${(lens.x - r).toFixed(2)}px, ${(lens.y - r).toFixed(2)}px, 0)`;
        lens.view.style.transform = `translate3d(${(r - zoom * lens.x).toFixed(2)}px, ${(r - zoom * lens.y).toFixed(2)}px, 0) scale(${zoom})`;
        if (r > 0.5) holes.push(`radial-gradient(circle ${(r - 0.6).toFixed(1)}px at ${(lens.x - box.sx).toFixed(1)}px ${(lens.y - box.sy).toFixed(1)}px, transparent 99%, #000 100%)`);
      });
      const mask = holes.length ? holes.join(', ') : 'none';
      source.style.webkitMaskImage = mask;
      source.style.maskImage = mask;
    };
    source.style.setProperty('-webkit-mask-repeat', 'no-repeat');
    source.style.setProperty('mask-repeat', 'no-repeat');
    source.style.setProperty('-webkit-mask-composite', 'source-in');
    source.style.setProperty('mask-composite', 'intersect');

    // the droplets well up one after another
    const grow = gsap.to(lenses, {
      r: (i: number) => lenses[i].size / 2,
      duration: still ? 0 : 1.4,
      ease: 'elastic.out(1, 0.62)',
      stagger: 0.18,
      delay: still ? 0 : 0.2,
      onUpdate: render,
    });

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
    });
    io.observe(host);

    const tick = (time: number, delta: number) => {
      if (!visible || still) return;
      const dt = Math.min(delta, 50) / 16.67;
      const band = { top: box.sy + box.sh * 0.18, bottom: box.sy + box.sh * 0.82 };
      lenses.forEach((lens) => {
        let target = home(lens, time);
        let k = 0.01;
        if (lens === lead && pointer.inside) {
          target = { x: pointer.x, y: Math.min(Math.max(pointer.y, band.top), band.bottom) };
          k = 0.05;
        }
        lens.vx += (target.x - lens.x) * k * dt;
        lens.vy += (target.y - lens.y) * k * dt;
      });
      // droplets keep a little apart
      for (let i = 0; i < lenses.length; i++) {
        for (let j = i + 1; j < lenses.length; j++) {
          const a = lenses[i];
          const b = lenses[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 1;
          const min = a.r + b.r + 16;
          if (d < min) {
            const push = (min - d) * 0.06 * dt;
            a.vx -= (dx / d) * push;
            a.vy -= (dy / d) * push;
            b.vx += (dx / d) * push;
            b.vy += (dy / d) * push;
          }
        }
      }
      const damping = Math.pow(0.86, dt);
      lenses.forEach((lens) => {
        lens.vx *= damping;
        lens.vy *= damping;
        lens.x += lens.vx * dt;
        lens.y += lens.vy * dt;
      });
      render();
    };
    gsap.ticker.add(tick);

    const ro = new ResizeObserver(() => {
      measure();
      render();
    });
    ro.observe(host);
    document.fonts?.ready.then(() => {
      measure();
      render();
    });

    return () => {
      gsap.ticker.remove(tick);
      grow.kill();
      io.disconnect();
      ro.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      lenses.forEach((lens) => lens.drop.remove());
      ['-webkit-mask-image', 'mask-image', '-webkit-mask-repeat', 'mask-repeat', '-webkit-mask-composite', 'mask-composite'].forEach((p) => source.style.removeProperty(p));
    };
  }, [target, drops, ready, zoom]);

  return <div ref={field} className="lens-field" aria-hidden="true" />;
}

/* ---------------- the loupe over a screenshot ---------------- */

/**
 * A round lens that appears where the cursor enters a project's screenshot and follows it,
 * magnifying the picture. Put it inside the screenshot's wrapper, next to the image.
 */
export function Loupe({ src, size = motion.loupe.size, zoom = motion.loupe.zoom }: { src: string; size?: number; zoom?: number }) {
  const lens = useRef<HTMLSpanElement>(null);
  const pic = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = lens.current;
    const img = pic.current;
    const wrap = el?.parentElement;
    const base = wrap?.querySelector<HTMLImageElement>('img:not(.loupe-img)');
    if (!el || !img || !wrap || !base || !fine()) return;
    const quick = reduced() ? 0 : 0.35;
    const p = { x: 0, y: 0 };
    const setX = gsap.quickSetter(el, 'x', 'px') as (v: number) => void;
    const setY = gsap.quickSetter(el, 'y', 'px') as (v: number) => void;
    const render = () => {
      setX(p.x - size / 2);
      setY(p.y - size / 2);
      img.style.transform = `translate3d(${(size / 2 - p.x * zoom).toFixed(1)}px, ${(size / 2 - p.y * zoom).toFixed(1)}px, 0)`;
    };
    const toX = gsap.quickTo(p, 'x', { duration: quick, ease: 'power3.out', onUpdate: render });
    const toY = gsap.quickTo(p, 'y', { duration: quick, ease: 'power3.out', onUpdate: render });
    gsap.set(el, { autoAlpha: 0, scale: 0.4 });

    const fit = () => {
      const nw = base.naturalWidth || 1600;
      const nh = base.naturalHeight || 1000;
      const scale = Math.max(wrap.clientWidth / nw, wrap.clientHeight / nh);
      img.style.width = `${nw * scale * zoom}px`;
      img.style.height = `${nh * scale * zoom}px`;
    };
    const local = (event: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      return { x: event.clientX - r.left, y: event.clientY - r.top };
    };
    const onEnter = (event: PointerEvent) => {
      fit();
      const at = local(event);
      p.x = at.x;
      p.y = at.y;
      toX(at.x, at.x);
      toY(at.y, at.y);
      render();
      gsap.to(el, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'back.out(1.8)', overwrite: 'auto' });
    };
    const onMove = (event: PointerEvent) => {
      const at = local(event);
      toX(at.x);
      toY(at.y);
    };
    const onLeave = () => gsap.to(el, { autoAlpha: 0, scale: 0.4, duration: 0.3, ease: 'power2.in', overwrite: 'auto' });
    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);
    return () => {
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(el);
    };
  }, [size, zoom]);

  return (
    <span ref={lens} className="loupe" style={{ width: size, height: size }} aria-hidden="true">
      <Image ref={pic} className="loupe-img" src={src} alt="" {...sizeOf(src)} sizes={`${Math.round(560 * zoom)}px`} draggable={false} />
      <span className="loupe-glass" data-glint />
    </span>
  );
}

/* ---------------- the sliding highlight in the list ---------------- */

/**
 * A pill of liquid glass behind the list of projects that glides to whichever row the cursor (or
 * keyboard focus) is on. Put it in a positioned wrapper, before the list.
 */
export function RowGlass() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pill = ref.current;
    const wrap = pill?.parentElement;
    const list = wrap?.querySelector('ol, ul');
    if (!pill || !wrap || !list) return;
    let shown = false;
    gsap.set(pill, { autoAlpha: 0 });
    const goTo = (row: Element) => {
      const w = wrap.getBoundingClientRect();
      const r = row.getBoundingClientRect();
      const y = r.top - w.top;
      if (!shown) {
        gsap.set(pill, { y, height: r.height });
        gsap.to(pill, { autoAlpha: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
      } else {
        gsap.to(pill, { y, height: r.height, autoAlpha: 1, duration: reduced() ? 0 : 0.65, ease: 'expo.out', overwrite: 'auto' });
      }
      shown = true;
    };
    const hide = () => {
      shown = false;
      gsap.to(pill, { autoAlpha: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
    };
    const onOver = (event: Event) => {
      const row = (event.target as Element).closest('.row');
      if (row) goTo(row);
    };
    const onOut = (event: FocusEvent) => {
      if (!list.contains(event.relatedTarget as Node)) hide();
    };
    list.addEventListener('pointerover', onOver);
    list.addEventListener('pointerleave', hide);
    list.addEventListener('focusin', onOver);
    list.addEventListener('focusout', onOut as EventListener);
    return () => {
      list.removeEventListener('pointerover', onOver);
      list.removeEventListener('pointerleave', hide);
      list.removeEventListener('focusin', onOver);
      list.removeEventListener('focusout', onOut as EventListener);
      gsap.killTweensOf(pill);
    };
  }, []);

  return (
    <div ref={ref} className="row-glass" aria-hidden="true">
      <LiquidLayer radius={22} strength={0.8} />
    </div>
  );
}
