'use client';

import React from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export function Hero() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth cursor following with max drift of ~28px
  const sunX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const sunY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Calculate drift relative to viewport center
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight * 0.6;

      // Calculate drift (max 70px in any direction for more apparent movement)
      const deltaX = (e.clientX - centerX) / window.innerWidth;
      const deltaY = (e.clientY - centerY) / window.innerHeight;

      mouseX.set(Math.max(-70, Math.min(70, deltaX * 140)));
      mouseY.set(Math.max(-70, Math.min(70, deltaY * 140)));
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <section
      id="hero-section"
      className="relative -mt-[80px] overflow-hidden min-h-screen flex items-center"
    >
      {/* Cursor-leaning sun (below center, ~60% down) */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: '50%',
          top: '60%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <motion.div
          style={{
            x: sunX,
            y: sunY,
          }}
        >
        {/* Sun glow */}
        <div
          className="relative"
          style={{
            width: 400,
            height: 400,
          }}
        >
          {/* Main sun radial gradient */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at center, var(--color-sun) 0%, var(--color-amber) 20%, transparent 70%)',
              filter: 'blur(40px)',
              opacity: 0.6,
            }}
          />

          {/* Rotating sun rays */}
          <motion.div
            className="absolute inset-0"
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            style={{
              background: `conic-gradient(
                from 0deg,
                transparent 0deg,
                rgba(255, 216, 107, 0.15) 10deg,
                transparent 20deg,
                rgba(255, 216, 107, 0.15) 30deg,
                transparent 40deg,
                rgba(255, 216, 107, 0.15) 50deg,
                transparent 60deg,
                rgba(255, 216, 107, 0.15) 70deg,
                transparent 80deg
              )`,
              maskImage: 'radial-gradient(circle at center, transparent 30%, black 60%, transparent 85%)',
              WebkitMaskImage: 'radial-gradient(circle at center, transparent 30%, black 60%, transparent 85%)',
            }}
          />
        </div>
        </motion.div>
      </div>

      {/* Content - arranged to avoid sun */}
      <div className="max-w-[1160px] mx-auto px-6 w-full relative z-10 flex flex-col" style={{ minHeight: '100vh' }}>
        {/* Top section - above sun */}
        <div className="text-center pt-32 flex-shrink-0">
          {/* Eyebrow */}
          <motion.p
            className="font-medium mb-4 tracking-wide uppercase text-sm"
            style={{
              color: 'var(--color-ink-mute)',
              letterSpacing: '0.1em',
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
          >
            Portfolio
          </motion.p>

          {/* Name - Large Display */}
          <motion.h1
            className="font-extrabold"
            style={{
              fontSize: 'clamp(48px, 8vw, 96px)',
              letterSpacing: '-0.04em',
              color: 'var(--color-ink)',
              lineHeight: 1.05,
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
          >
            Can Karakoç
          </motion.h1>
        </div>

        {/* Spacer for sun */}
        <div className="flex-grow" />

        {/* Bottom section - below sun */}
        <div className="text-center pb-20 flex-shrink-0">
          {/* Positioning Line */}
          <motion.p
            className="font-medium leading-[1.4] mb-8 max-w-[800px] mx-auto"
            style={{
              fontSize: 'clamp(20px, 2.5vw, 32px)',
              letterSpacing: '-0.015em',
              color: 'var(--color-ink-soft)',
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
          >
            Engineer and designer building where technology, design, and biology meet.
          </motion.p>

          {/* Three-Pillar Triad */}
          <motion.div
            className="flex items-center justify-center gap-3 flex-wrap"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <span
              className="font-semibold text-lg"
              style={{ color: 'var(--color-teal)' }}
            >
              Technology
            </span>
            <span style={{ color: 'var(--color-ink-mute)' }}>·</span>
            <span
              className="font-semibold text-lg"
              style={{ color: 'var(--color-mustard)' }}
            >
              Design
            </span>
            <span style={{ color: 'var(--color-ink-mute)' }}>·</span>
            <span
              className="font-semibold text-lg"
              style={{ color: 'var(--color-sage)' }}
            >
              Biology
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
