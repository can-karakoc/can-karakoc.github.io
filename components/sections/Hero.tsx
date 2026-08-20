'use client';

import React from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const roles = ['Engineer', 'Designer', 'Builder'];
const pillars = ['Technology', 'Design', 'Biology'];

export function Hero() {
  const [currentRole, setCurrentRole] = React.useState(0);
  const [currentPillar, setCurrentPillar] = React.useState(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth cursor following (2D)
  const sunX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const sunY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentRole((prev) => (prev + 1) % roles.length);
      setCurrentPillar((prev) => (prev + 1) % pillars.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  React.useEffect(() => {
    let rafId: number | undefined;

    const handleMouseMove = (e: MouseEvent) => {
      if (rafId) return;

      rafId = requestAnimationFrame(() => {
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        const deltaX = (e.clientX - centerX) / window.innerWidth;
        const deltaY = (e.clientY - centerY) / window.innerHeight;

        mouseX.set(Math.max(-80, Math.min(80, deltaX * 160)));
        mouseY.set(Math.max(-15, Math.min(15, deltaY * 30)));
        rafId = undefined;
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [mouseX, mouseY]);

  return (
    <section
      id="hero-section"
      className="relative w-full overflow-hidden"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, var(--color-cream) 0%, var(--color-cream-2) 100%)',
      }}
    >
      {/* Animated Sun - cursor following, smaller and positioned lower */}
      <motion.div
        className="absolute pointer-events-none"
        style={{
          left: '50%',
          top: '65%',
          x: sunX,
          y: sunY,
          translateX: '-50%',
          translateY: '-50%',
          willChange: 'transform',
        }}
      >
        <div
          className="relative"
          style={{
            width: '350px',
            height: '350px',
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

          {/* Pink outer edges */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at center, transparent 30%, rgba(232, 165, 187, 0.4) 50%, rgba(232, 165, 187, 0.3) 65%, transparent 75%)',
              filter: 'blur(60px)',
              opacity: 0.7,
            }}
          />

          {/* Pulsing wave animation */}
          <motion.div
            className="absolute inset-0"
            animate={{
              scale: [1, 1.25, 1],
              opacity: [0.6, 0.15, 0.6],
            }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              background: 'radial-gradient(circle at center, rgba(255, 216, 107, 0.4) 0%, rgba(232, 134, 46, 0.3) 40%, transparent 65%)',
              filter: 'blur(40px)',
            }}
          />

          {/* Subtle border edge */}
          <motion.div
            className="absolute inset-0"
            animate={{
              scale: [1, 1.08, 1],
              opacity: [0.5, 0.3, 0.5],
            }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              background: 'radial-gradient(circle at center, transparent 45%, rgba(232, 134, 46, 0.25) 48%, transparent 52%)',
              filter: 'blur(8px)',
            }}
          />
        </div>
      </motion.div>

      {/* Content */}
      <div className="max-w-[1000px] mx-auto w-full px-6 relative z-10 flex items-start pt-[12vh] min-h-screen">
        <div className="space-y-6">
          {/* Context - at top */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontFamily: 'var(--font-plex)',
              fontSize: '14px',
              fontWeight: 600,
              color: '#000000',
            }}
          >
            UC Berkeley · Full-Stack · Product
          </motion.div>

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
                fontSize: 'clamp(48px, 6vw, 72px)',
                letterSpacing: '-0.02em',
                color: '#000000',
              }}
            >
              Hello, I'm Can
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
                fontSize: 'clamp(20px, 2.5vw, 28px)',
                letterSpacing: '-0.01em',
                color: '#000000',
              }}
            >
              <span>Engineer and designer building where</span>

              {/* Rotating pillar box */}
              <span
                className="inline-flex items-center justify-start px-3 py-1"
                style={{
                  background: '#000000',
                  border: '3px solid #000000',
                  minWidth: '160px',
                  verticalAlign: 'middle',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-plex)',
                    fontSize: 'clamp(14px, 1.8vw, 18px)',
                    fontWeight: 700,
                    letterSpacing: '0.02em',
                    color: '#FFFFFF',
                    textTransform: 'uppercase',
                  }}
                >
                  {pillars[currentPillar]}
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
