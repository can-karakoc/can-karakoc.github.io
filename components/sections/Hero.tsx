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
      // Calculate drift relative to sun position (70% down)
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight * 0.7;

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
      className="relative -mt-[80px] overflow-hidden flex items-center"
      style={{ height: '100vh' }}
    >
      {/* Cursor-leaning sun (lower half of viewport, centered) */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: '50%',
          top: '70%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <motion.div
          style={{
            x: sunX,
            y: sunY,
          }}
        >
        {/* Sun glow - larger with multiple hues */}
        <div
          className="relative"
          style={{
            width: 600,
            height: 600,
          }}
        >
          {/* White/bright center core */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at center, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.6) 8%, transparent 25%)',
              filter: 'blur(20px)',
            }}
          />

          {/* Orange/yellow mid layer */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at center, var(--color-sun) 0%, var(--color-amber) 15%, rgba(232, 134, 46, 0.6) 35%, transparent 60%)',
              filter: 'blur(40px)',
              opacity: 0.8,
            }}
          />

          {/* Pink/green outer edges */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at center, transparent 30%, rgba(232, 165, 187, 0.3) 45%, rgba(126, 160, 106, 0.2) 60%, transparent 75%)',
              filter: 'blur(60px)',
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
                rgba(255, 216, 107, 0.2) 10deg,
                transparent 20deg,
                rgba(255, 216, 107, 0.2) 30deg,
                transparent 40deg,
                rgba(255, 216, 107, 0.2) 50deg,
                transparent 60deg,
                rgba(255, 216, 107, 0.2) 70deg,
                transparent 80deg
              )`,
              maskImage: 'radial-gradient(circle at center, transparent 30%, black 50%, transparent 75%)',
              WebkitMaskImage: 'radial-gradient(circle at center, transparent 30%, black 50%, transparent 75%)',
            }}
          />
        </div>
        </motion.div>
      </div>

      {/* Content - positioned in upper half, well above sun */}
      <div className="max-w-[1160px] mx-auto px-6 w-full relative z-10 flex items-center" style={{ height: '55vh' }}>
        <div className="text-center w-full">
          {/* Name - Large Display */}
          <motion.h1
            className="font-extrabold mb-8"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(48px, 8vw, 96px)',
              letterSpacing: '-0.04em',
              color: 'var(--color-ink)',
              lineHeight: 1.05,
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.25, 0.1, 0.25, 1] }}
          >
            Can Karakoç
          </motion.h1>

          {/* Positioning Line */}
          <motion.p
            className="font-medium leading-[1.4] mb-8 max-w-[800px] mx-auto"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 'clamp(20px, 2.5vw, 32px)',
              letterSpacing: '-0.015em',
              color: 'var(--color-ink-soft)',
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
          >
            Engineer and designer building where technology, design, and biology meet.
          </motion.p>

          {/* Three-Pillar Triad */}
          <motion.div
            className="flex items-center justify-center gap-3 flex-wrap"
            style={{ fontFamily: 'var(--font-body)' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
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
