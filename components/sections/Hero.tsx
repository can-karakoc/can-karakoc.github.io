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
      const rect = document.getElementById('hero-section')?.getBoundingClientRect();
      if (!rect) return;

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height * 0.6; // 60% down

      // Calculate drift (max 28px in any direction)
      const deltaX = (e.clientX - centerX) / rect.width;
      const deltaY = (e.clientY - centerY) / rect.height;

      mouseX.set(Math.max(-28, Math.min(28, deltaX * 56)));
      mouseY.set(Math.max(-28, Math.min(28, deltaY * 56)));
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
      <motion.div
        className="absolute pointer-events-none"
        style={{
          left: '50%',
          top: '60%',
          x: sunX,
          y: sunY,
          translateX: '-50%',
          translateY: '-50%',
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

      {/* Content */}
      <div className="max-w-[1160px] mx-auto px-6 w-full relative z-10">
        <div className="text-center">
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
            className="font-extrabold mb-6"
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
