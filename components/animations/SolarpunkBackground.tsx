'use client';

import React from 'react';

export function SolarpunkBackground() {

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

        {/* Soft grid overlay - fades out around sun */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(44, 53, 42, 0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(44, 53, 42, 0.04) 1px, transparent 1px)
            `,
            backgroundSize: '46px 46px',
            maskImage: 'radial-gradient(ellipse 600px 500px at 50% 70%, transparent 0%, black 50%, black 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 600px 500px at 50% 70%, transparent 0%, black 50%, black 100%)',
          }}
        />

        {/* Animated paper grain texture */}
        <div
          className="absolute inset-0 animate-grain"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.5' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            backgroundSize: '256px 256px',
            opacity: 0.3,
            mixBlendMode: 'multiply',
          }}
        />

      </div>
    </>
  );
}
