'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const pillars = ['Technology', 'Design', 'Biology'];

export function Hero() {
  const [currentPillar, setCurrentPillar] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPillar((prev) => (prev + 1) % pillars.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="hero-section"
      className="relative w-full flex items-center overflow-hidden"
      style={{
        minHeight: '50vh',
      }}
    >
      {/* Butter yellow base */}
      <div
        className="absolute inset-0"
        style={{
          background: '#FFE87C',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse 80% 70% at 50% 20%, rgba(255, 250, 235, 0.8) 0%, rgba(255, 244, 194, 0.5) 35%, rgba(255, 238, 170, 0.2) 60%, transparent 85%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, transparent 40%, rgba(255, 230, 140, 0.15) 100%)',
        }}
      />
      {/* Grid with radial opacity - transparent center, solid edges */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(212, 184, 76, 0.12) 1px, transparent 1px),
            linear-gradient(90deg, rgba(212, 184, 76, 0.12) 1px, transparent 1px)
          `,
          backgroundSize: '46px 46px',
          WebkitMaskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, transparent 0%, rgba(0, 0, 0, 0.3) 40%, rgba(0, 0, 0, 1) 80%)',
          maskImage: 'radial-gradient(ellipse 60% 60% at 50% 50%, transparent 0%, rgba(0, 0, 0, 0.3) 40%, rgba(0, 0, 0, 1) 80%)',
        }}
      />
      <div
        className="absolute inset-0 animate-grain"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.5' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundSize: '256px 256px',
          opacity: 0.3,
          mixBlendMode: 'multiply',
        }}
      />

      {/* Content */}
      <div className="max-w-[1160px] mx-auto w-full px-12 sm:px-14 relative z-10 py-16">
        <div className="space-y-6">
          {/* Name */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1
              className="font-black leading-[1.1]"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(48px, 6vw, 64px)',
                letterSpacing: '-0.03em',
                color: '#000000',
              }}
            >
              Hello! I'm Can
            </h1>
          </motion.div>

          {/* Description with rotating pillar box */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-[900px]"
          >
            <div
              className="font-medium leading-[1.6] flex flex-wrap items-center gap-3"
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'clamp(18px, 2vw, 24px)',
                letterSpacing: '-0.01em',
                color: '#000000',
              }}
            >
              <span>Engineer and designer building where</span>

              {/* Rotating pillar box */}
              <span
                className="inline-flex items-center justify-start px-3 py-1 relative"
                style={{
                  background: '#000000',
                  border: '3px solid #000000',
                  minWidth: '160px',
                  verticalAlign: 'middle',
                  overflow: 'hidden',
                }}
              >
                <span
                  className="inline-flex"
                  style={{
                    fontFamily: 'var(--font-plex)',
                    fontSize: 'clamp(14px, 1.8vw, 18px)',
                    fontWeight: 700,
                    letterSpacing: '0.02em',
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                  }}
                >
                  <AnimatePresence mode="popLayout">
                    {pillars[currentPillar].split('').map((letter, index) => (
                      <motion.span
                        key={`${currentPillar}-${index}`}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        transition={{
                          duration: 0.25,
                          delay: index * 0.04,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        style={{ display: 'inline-block', minWidth: letter === ' ' ? '0.3em' : undefined }}
                      >
                        {letter}
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </span>
              </span>

              <span>meet.</span>
            </div>

          </motion.div>
        </div>
      </div>
    </section>
  );
}
