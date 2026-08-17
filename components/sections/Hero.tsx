'use client';

import React from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export function Hero() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth cursor following
  const sunX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const sunY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Calculate drift relative to viewport center (X-axis only)
      const centerX = window.innerWidth / 2;

      const deltaX = (e.clientX - centerX) / window.innerWidth;

      mouseX.set(Math.max(-70, Math.min(70, deltaX * 140)));
      mouseY.set(0); // Lock Y-axis movement
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <section
      id="hero-section"
      className="relative flex flex-col"
      style={{ minHeight: '100vh', paddingTop: '80px', marginBottom: '200px', overflowX: 'hidden', overflowY: 'visible' }}
    >
      {/* ROW 1: Content (grows to fill space above sun) */}
      <div className="flex-1 flex items-center justify-center min-h-0">
        <div className="max-w-[1160px] mx-auto px-6 w-full relative z-10">
          <div className="text-center">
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
      </div>

      {/* ROW 2: Sun (flexible height, allows overflow) */}
      <div className="relative flex items-start justify-center" style={{ minHeight: '300px', flexShrink: 0, overflow: 'visible' }}>
        <motion.div
          className="pointer-events-none"
          style={{
            x: sunX,
            y: sunY,
          }}
        >
          {/* Sun glow - wider, circular only */}
          <div
            className="relative"
            style={{
              width: 'min(800px, 90vw)',
              height: 'min(800px, 90vw)',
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

            {/* Pink/green outer edges - vibrant green */}
            <div
              className="absolute inset-0"
              style={{
                background: 'radial-gradient(circle at center, transparent 25%, rgba(232, 165, 187, 0.5) 40%, rgba(126, 160, 106, 0.65) 55%, rgba(94, 130, 72, 0.5) 70%, transparent 80%)',
                filter: 'blur(70px)',
                opacity: 0.9,
              }}
            />

            {/* Pulsing wave animation */}
            <motion.div
              className="absolute inset-0"
              animate={{
                scale: [1, 1.15, 1],
                opacity: [0.4, 0.2, 0.4],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                background: 'radial-gradient(circle at center, rgba(255, 216, 107, 0.3) 0%, rgba(232, 134, 46, 0.2) 40%, transparent 65%)',
                filter: 'blur(30px)',
              }}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
