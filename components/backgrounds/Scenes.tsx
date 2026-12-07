'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './backgrounds.css';

gsap.registerPlugin(ScrollTrigger);

export interface Scene {
  /** the id of the section this scene plays behind */
  id: string;
  /** the background itself, mounted the first time its section comes within a screen of view */
  render: () => ReactNode;
}

/**
 * Prototype B: a different moving background for each section. The scenes are stacked, fixed layers;
 * as a section comes up the screen its scene fades in over the last one. A scene is only built when
 * its section is a screen away, and it is hidden (so it stops drawing) once the next scene fully
 * covers it, which keeps at most two of them running at a time.
 */
export function Scenes({ scenes }: { scenes: Scene[] }) {
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const built = useRef<boolean[]>(scenes.map((_, i) => i === 0));
  const repaint = useRef<() => void>(() => {});
  const [, rebuild] = useState(0);

  // a scene that was just built starts hidden, so paint it to where the scroll is
  useEffect(() => repaint.current());

  useEffect(() => {
    const enter: ScrollTrigger[] = [];
    const near: ScrollTrigger[] = [];

    const paint = () => {
      const shown = scenes.map((_, i) => (i === 0 ? 1 : (enter[i - 1]?.progress ?? 0)));
      let grew = false;
      shown.forEach((opacity, i) => {
        const el = layers.current[i];
        const coming = i === 0 || (near[i - 1]?.progress ?? 0) > 0;
        const covered = i + 1 < scenes.length && shown[i + 1] >= 1;
        if (coming && !built.current[i]) {
          built.current[i] = true;
          grew = true;
        }
        if (!el) return;
        el.style.opacity = String(opacity);
        el.style.display = coming && !covered ? '' : 'none';
      });
      if (grew) rebuild((n) => n + 1);
    };

    repaint.current = paint;
    scenes.slice(1).forEach((scene) => {
      const trigger = `#${scene.id}`;
      near.push(ScrollTrigger.create({ trigger, start: 'top bottom+=100%', end: 'top bottom', onUpdate: paint, onRefresh: paint }));
      enter.push(ScrollTrigger.create({ trigger, start: 'top bottom', end: 'top 35%', onUpdate: paint, onRefresh: paint }));
    });
    paint();

    return () => {
      repaint.current = () => {};
      enter.forEach((t) => t.kill());
      near.forEach((t) => t.kill());
    };
  }, [scenes]);

  return (
    <div className="bg-fixed" aria-hidden="true">
      {scenes.map((scene, i) => (
        <div
          key={scene.id}
          className="scene"
          data-scene={scene.id}
          ref={(el) => {
            layers.current[i] = el;
          }}
          style={i === 0 ? undefined : { opacity: 0, display: 'none' }}
        >
          {built.current[i] && scene.render()}
        </div>
      ))}
      <div className="bg-scrim bg-scrim--scenes" />
    </div>
  );
}
