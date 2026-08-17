'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { MyceliumProps, BranchData } from './types';

// Parse SVG data - in production, load from the actual SVG file
const branches: BranchData[] = [
  // Depth 0 - Primary trunks
  { id: 'left-d0-0', d: 'M -10,180 31,190 74,197 116,202 159,204 201,208 244,214 285,223 328,229 370,233 413,234 456,233', side: 'left', depth: 0, strokeWidth: 1.35, strokeOpacity: 0.95, delay: 0, duration: 1.5 },
  { id: 'left-d0-7', d: 'M -10,450 33,447 77,446 120,441 163,439 206,440 250,440 293,436 336,435 379,435 423,438 466,437 509,437', side: 'left', depth: 0, strokeWidth: 1.35, strokeOpacity: 0.95, delay: 0.1, duration: 1.5 },
  { id: 'left-d0-14', d: 'M -10,720 33,707 76,695 118,679 161,665 205,654 249,646 294,640 338,630 382,621 427,616', side: 'left', depth: 0, strokeWidth: 1.35, strokeOpacity: 0.95, delay: 0.05, duration: 1.5 },

  { id: 'right-d0-21', d: 'M 1610,180 1568,171 1527,159 1485,150 1444,139 1404,125 1363,114 1322,102 1281,90 1239,82 1196,77 1154,70', side: 'right', depth: 0, strokeWidth: 1.35, strokeOpacity: 0.95, delay: 0, duration: 1.5 },
  { id: 'right-d0-28', d: 'M 1610,450 1567,447 1523,449 1480,452 1437,458 1394,460 1351,458 1308,454 1264,450 1221,450 1178,446 1135,441 1092,435', side: 'right', depth: 0, strokeWidth: 1.35, strokeOpacity: 0.95, delay: 0.1, duration: 1.5 },
  { id: 'right-d0-35', d: 'M 1610,720 1567,733 1525,749 1482,762 1440,778 1398,795 1357,814 1315,830 1272,844 1230,858 1187,865', side: 'right', depth: 0, strokeWidth: 1.35, strokeOpacity: 0.95, delay: 0.05, duration: 1.5 },

  // Depth 1 - Secondary branches
  { id: 'left-d1-1', d: 'M 413,234 448,203 483,171 517,139 550,106 585,75', side: 'left', depth: 1, strokeWidth: 1.05, strokeOpacity: 0.79, delay: 0.6, duration: 1.2 },
  { id: 'left-d1-4', d: 'M 285,223 304,200 321,176 337,151 351,126 363,99', side: 'left', depth: 1, strokeWidth: 1.05, strokeOpacity: 0.79, delay: 0.7, duration: 1.2 },
  { id: 'left-d1-8', d: 'M 379,435 412,414 443,392 474,370 507,350 540,330', side: 'left', depth: 1, strokeWidth: 1.05, strokeOpacity: 0.79, delay: 0.8, duration: 1.2 },
  { id: 'left-d1-11', d: 'M 423,438 452,467 483,493 516,517 549,542 580,569', side: 'left', depth: 1, strokeWidth: 1.05, strokeOpacity: 0.79, delay: 0.9, duration: 1.2 },

  { id: 'right-d1-22', d: 'M 1404,125 1366,142 1328,155 1290,171 1254,191 1219,211', side: 'right', depth: 1, strokeWidth: 1.05, strokeOpacity: 0.79, delay: 0.6, duration: 1.2 },
  { id: 'right-d1-25', d: 'M 1485,150 1456,158 1427,166 1398,171 1368,176 1339,180', side: 'right', depth: 1, strokeWidth: 1.05, strokeOpacity: 0.79, delay: 0.7, duration: 1.2 },
  { id: 'right-d1-29', d: 'M 1178,446 1138,471 1100,499 1059,524 1020,551 979,575', side: 'right', depth: 1, strokeWidth: 1.05, strokeOpacity: 0.79, delay: 0.8, duration: 1.2 },
  { id: 'right-d1-32', d: 'M 1221,450 1201,421 1183,392 1162,365 1139,339 1116,314', side: 'right', depth: 1, strokeWidth: 1.05, strokeOpacity: 0.79, delay: 0.9, duration: 1.2 },
];

export function Mycelium({
  variant = 'svg',
  color = 'var(--color-sage)',
  opacity = 0.8,
  className = '',
  triggerOnScroll = false,
}: MyceliumProps) {
  const [hasStarted, setHasStarted] = React.useState(!triggerOnScroll);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!triggerOnScroll) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasStarted) {
            setHasStarted(true);
          }
        });
      },
      { threshold: 0.2 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [triggerOnScroll, hasStarted]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none ${className}`}
      style={{ opacity }}
    >
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        style={{ color }}
      >
        <g
          stroke="currentColor"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {branches.map((branch) => (
            <motion.path
              key={branch.id}
              d={branch.d}
              strokeWidth={branch.strokeWidth}
              strokeOpacity={branch.strokeOpacity}
              initial={{
                pathLength: 0,
                opacity: 0,
              }}
              animate={hasStarted ? {
                pathLength: 1,
                opacity: branch.strokeOpacity,
              } : {}}
              transition={{
                pathLength: {
                  duration: branch.duration,
                  delay: branch.delay,
                  ease: 'easeInOut',
                },
                opacity: {
                  duration: 0.3,
                  delay: branch.delay,
                },
              }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
