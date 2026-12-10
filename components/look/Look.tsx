'use client';

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './look.css';

gsap.registerPlugin(Flip, ScrollTrigger);

/**
 * The home page's look. The site wears Glass + bubbles (the Liquid glass interface with soap bubbles
 * you can pop); the three looks it grew out of (Aero, Liquid glass, Bubbles) stay reachable from the
 * lab, through the address (?look=liquid). Only then does the switch appear, to flip between them.
 */
export type Look = 'mix' | 'aero' | 'liquid' | 'bubbles';

export const DEFAULT_LOOK: Look = 'mix';

export const LOOKS: { id: Look; label: string; short: string; hint: string }[] = [
  { id: 'mix', label: 'Glass + bubbles', short: 'Mix', hint: 'The site’s look: liquid glass, with bubbles to pop' },
  { id: 'aero', label: 'Aero', short: 'Aero', hint: 'The current site’s look on the new layout' },
  { id: 'liquid', label: 'Liquid glass', short: 'Glass', hint: 'Glass that bends what sits behind it' },
  { id: 'bubbles', label: 'Bubbles', short: 'Bubbles', hint: 'Pop, drag and throw the bubbles' },
];

export const isLook = (value: unknown): value is Look => value === 'mix' || value === 'aero' || value === 'liquid' || value === 'bubbles';

/** the looks with the liquid glass interface: the floating nav, glass cards, the loupe */
export const glassy = (look: Look) => look === 'liquid' || look === 'mix';

/** the looks with soap bubbles you can pop */
export const soapy = (look: Look) => look === 'bubbles' || look === 'mix';

interface LookApi {
  look: Look;
  /** true when the page was opened with ?look=, from the lab: the switch shows */
  lab: boolean;
  setLook: (look: Look) => void;
}

const LookContext = createContext<LookApi>({ look: DEFAULT_LOOK, lab: false, setLook: () => {} });

export const useLook = () => useContext(LookContext).look;

export function LookProvider({ children }: { children: ReactNode }) {
  const [look, setState] = useState<Look>(DEFAULT_LOOK);
  const [lab, setLab] = useState(false);

  // read the address once on load, before the first paint, so the default look never flashes
  useLayoutEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('look');
    if (!isLook(fromUrl)) return;
    setLab(true);
    if (fromUrl !== DEFAULT_LOOK) setState(fromUrl);
  }, []);

  const setLook = useCallback((next: Look) => {
    setState(next);
    const url = new URL(window.location.href);
    url.searchParams.set('look', next);
    window.history.replaceState(window.history.state, '', url);
  }, []);

  // the look is also an attribute on <html> for the CSS (the layout's inline script sets it before
  // the first paint); scroll positions are measured afresh
  useLayoutEffect(() => {
    document.documentElement.dataset.look = look;
  }, [look]);

  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [look]);

  // leaving the page clears it, as a layout effect: going from one page to another, React runs the
  // leaving page's layout cleanups before the arriving page's layout effects, so the arriving page's
  // look stands (a passive cleanup would run after it and wipe it, and the in-card header would show
  // under the floating one)
  useLayoutEffect(
    () => () => {
      delete document.documentElement.dataset.look;
    },
    [],
  );

  const api = useMemo(() => ({ look, lab, setLook }), [look, lab, setLook]);
  return <LookContext.Provider value={api}>{children}</LookContext.Provider>;
}

/**
 * The switch at the bottom of the page, only when a look was asked for in the address: four
 * choices, with a pill that glides to the current one (GSAP Flip carries it across).
 */
export function LookSwitcher() {
  const { look, lab, setLook } = useContext(LookContext);
  const root = useRef<HTMLDivElement>(null);
  const pending = useRef<Flip.FlipState | null>(null);

  const choose = (next: Look) => {
    if (next === look) return;
    const thumb = root.current?.querySelector('.look-thumb');
    pending.current = thumb ? Flip.getState(thumb) : null;
    setLook(next);
  };

  useLayoutEffect(() => {
    if (!pending.current) return;
    Flip.from(pending.current, { targets: root.current?.querySelector('.look-thumb'), duration: 0.6, ease: 'expo.out' });
    pending.current = null;
  }, [look]);

  if (!lab) return null;
  return (
    <div ref={root} className="look-switch" role="group" aria-label="Choose a look">
      <span className="look-label" aria-hidden="true">
        Look
      </span>
      {LOOKS.map((item) => (
        <button
          key={item.id}
          type="button"
          className="look-btn"
          aria-pressed={look === item.id}
          aria-label={item.label}
          title={item.hint}
          onClick={() => choose(item.id)}
        >
          {look === item.id && <span className="look-thumb" data-flip-id="look-thumb" aria-hidden="true" />}
          <span className="look-text look-text--long" aria-hidden="true">
            {item.label}
          </span>
          <span className="look-text look-text--short" aria-hidden="true">
            {item.short}
          </span>
        </button>
      ))}
    </div>
  );
}
