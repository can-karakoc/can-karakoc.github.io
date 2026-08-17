'use client';

import React from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export function SolarpunkBackground() {
  const [scrollPulses, setScrollPulses] = React.useState<Array<{ id: number; x: number; y: number }>>([]);
  const pulseIdRef = React.useRef(0);

  // Track scroll to trigger pulses
  React.useEffect(() => {
    let lastScrollY = window.scrollY;
    let timeout: NodeJS.Timeout;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = Math.abs(currentScrollY - lastScrollY);

      // Only trigger pulse if scroll delta is significant enough
      if (scrollDelta > 30) {
        // Get viewport center
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        const newPulse = {
          id: pulseIdRef.current++,
          x: centerX,
          y: centerY,
        };

        setScrollPulses(prev => [...prev, newPulse]);

        // Remove pulse after animation completes
        setTimeout(() => {
          setScrollPulses(prev => prev.filter(p => p.id !== newPulse.id));
        }, 1200);

        lastScrollY = currentScrollY;
      }

      clearTimeout(timeout);
      timeout = setTimeout(() => {
        lastScrollY = currentScrollY;
      }, 100);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <>
      {/* Fixed background layer */}
      <div
        aria-hidden="true"
        className="fixed inset-0 overflow-clip pointer-events-none z-0"
      >
        {/* Base cream surface */}
        <div
          className="absolute inset-0"
          style={{
            background: 'var(--color-cream)',
          }}
        />

        {/* Soft grid overlay - matching current scale */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(74, 87, 69, 0.09) 1px, transparent 1px),
              linear-gradient(90deg, rgba(74, 87, 69, 0.09) 1px, transparent 1px)
            `,
            backgroundSize: '46px 46px',
          }}
        />

        {/* Paper grain texture */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.5' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            opacity: 0.3,
            mixBlendMode: 'multiply',
          }}
        />

        {/* Scroll pulses */}
        {scrollPulses.map(pulse => (
          <motion.div
            key={pulse.id}
            className="absolute rounded-full pointer-events-none"
            style={{
              left: pulse.x,
              top: pulse.y,
              width: 40,
              height: 40,
              x: '-50%',
              y: '-50%',
              border: '2px solid rgba(62, 158, 143, 0.4)',
            }}
            initial={{ scale: 0, opacity: 0.6 }}
            animate={{ scale: 20, opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        ))}
      </div>
    </>
  );
}
