'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Lenis, { type VirtualScrollData } from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);

/** the site's Lenis instance (null until it has started) */
export const useLenis = () => useContext(LenisContext);

/**
 * Something that sees each wheel and touch event before Lenis does. Returning false keeps the event
 * from Lenis (and the filter then decides whether the page may scroll natively: preventDefault).
 */
export type ScrollFilter = (data: VirtualScrollData) => boolean;

const filters = new Set<ScrollFilter>();

/** while the calling component is on the page, `filter` sees every wheel and touch event first */
export function useScrollFilter(filter: ScrollFilter | null) {
  useEffect(() => {
    if (!filter) return;
    filters.add(filter);
    return () => {
      filters.delete(filter);
    };
  }, [filter]);
}

/**
 * One Lenis instance for the whole site, driven by GSAP's ticker and telling ScrollTrigger every
 * time it moves, so the scroll, every scroll-linked animation and the backgrounds advance on the
 * same frame. Lenis honours prefers-reduced-motion by itself (no smoothing, instant jumps) and
 * keeps running, so everything that listens to it behaves the same either way.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const instance = new Lenis({
      autoRaf: false,
      duration: 1.1,
      anchors: { offset: -16 },
      virtualScroll: (data) => [...filters].every((filter) => filter(data)),
    });
    const off = instance.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(instance);
    return () => {
      off();
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  // every page starts at the top (or at the section its address names, as when a project's page
  // links back to the home page's work), with its scroll triggers measured afresh
  useEffect(() => {
    if (!lenis) return;
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const target = hash ? document.getElementById(hash) : null;
    lenis.scrollTo(0, { immediate: true, force: true });
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (target) lenis.scrollTo(target, { immediate: true, force: true });
    });
    return () => cancelAnimationFrame(id);
  }, [pathname, lenis]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
