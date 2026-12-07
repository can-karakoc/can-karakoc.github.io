'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Grainient from '@/components/bits/Grainient/Grainient';
import { mixPalettes } from '@/lib/color';
import { motion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger);

/**
 * The living gradient, inside one card. Its canvas is screen-sized and sticks while the card scrolls
 * past (so a tall card never means a huge canvas), and with `to` its palette drifts from `from` to
 * `to` as you move through the card. It only draws while the card is on screen.
 */
export function CardGradient({
  from,
  to,
  dim = false,
  preset = 'gradient',
}: {
  from: string[];
  to?: string[];
  dim?: boolean;
  preset?: 'gradient' | 'deep';
}) {
  const root = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);

  useEffect(() => {
    if (!to || !root.current) return;
    const trigger = ScrollTrigger.create({
      trigger: root.current,
      start: 'top 60%',
      end: 'bottom 60%',
      onUpdate: (self) => setT(Math.round(self.progress * 30) / 30),
      onRefresh: (self) => setT(Math.round(self.progress * 30) / 30),
    });
    return () => trigger.kill();
  }, [to]);

  const colors = useMemo(() => (to ? mixPalettes(from, to, t) : from), [from, to, t]);

  return (
    <div ref={root} className={`card-bg${dim ? ' card-bg--dim' : ''}`} aria-hidden="true">
      <div className="card-bg-sticky">
        <Grainient colors={colors} {...motion[preset]} dpr={1} clickSwirl={false} />
      </div>
      <div className="card-bg-shade" />
    </div>
  );
}
