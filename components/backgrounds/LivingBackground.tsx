'use client';

import { useEffect, useMemo, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Grainient from '@/components/bits/Grainient/Grainient';
import Noise from '@/components/bits/Noise/Noise';
import { mixPalettes } from '@/lib/color';
import { motion } from '@/lib/motion';
import './backgrounds.css';

gsap.registerPlugin(ScrollTrigger);

export interface Chapter {
  /** the id of the section this palette belongs to */
  id: string;
  colors: string[];
}

/** how finely a palette change is stepped (40 steps per change keeps it smooth and the colour cache small) */
const STEPS = 40;

/**
 * Prototype A: one grainy gradient (React Bits Grainient) fixed behind the whole page. As each section
 * comes up the screen, the gradient's colours fade from the last section's palette into its own, so
 * the page changes mood without anything ever cutting. A light film grain (React Bits Noise) sits
 * over everything.
 */
export function LivingBackground({ chapters }: { chapters: Chapter[] }) {
  /** where we are along the chapters: 0 is the first palette, 1.5 is halfway from the second to the third */
  const [at, setAt] = useState(0);

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    const update = () => {
      const position = triggers.reduce((sum, trigger) => sum + trigger.progress, 0);
      setAt(Math.round(position * STEPS) / STEPS);
    };
    chapters.slice(1).forEach((chapter) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: `#${chapter.id}`,
          ...motion.chapter,
          onUpdate: update,
          onRefresh: update,
        }),
      );
    });
    update();
    return () => triggers.forEach((trigger) => trigger.kill());
  }, [chapters]);

  const colors = useMemo(() => {
    if (chapters.length < 2) return chapters[0]?.colors ?? [];
    const i = Math.min(Math.floor(at), chapters.length - 2);
    return mixPalettes(chapters[i].colors, chapters[i + 1].colors, at - i);
  }, [at, chapters]);

  return (
    <>
      <div className="bg-fixed" aria-hidden="true">
        <Grainient colors={colors} {...motion.gradient} clickSwirl={false} />
        <div className="bg-scrim" />
      </div>
      <Noise fixed {...motion.grain} zIndex={30} />
    </>
  );
}
