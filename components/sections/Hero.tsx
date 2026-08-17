'use client';

import React from 'react';
import { motion } from 'framer-motion';

export function Hero() {
  return (
    <section
      id="top"
      className="relative -mt-[80px] overflow-hidden min-h-screen flex items-center"
    >
      {/* Content */}
      <div className="max-w-[1160px] mx-auto px-6 w-full">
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
