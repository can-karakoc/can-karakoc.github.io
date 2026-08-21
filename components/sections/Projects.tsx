'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

interface Project {
  id: string;
  title: string;
  year: string;
  metric?: string; // Real data point
  stack: string[];
  href: string;
  color: string; // Accent color
  image?: string; // Thumbnail image
}

const projects: Project[] = [
  {
    id: 'protein-explorer',
    title: 'Protein Interaction Explorer',
    year: '2026',
    metric: '~400 structures analyzed',
    stack: ['Next.js', 'Three.js', 'Mol*'],
    href: '/projects/protein-explorer',
    color: '#5FB8A8', // soft teal (cooler)
    image: '/protein-interaction-explorer.png',
  },
  {
    id: 'gtm-engine',
    title: 'GTM Engine',
    year: '2026',
    metric: '42,213 operators processed',
    stack: ['TypeScript', 'Temporal.io'],
    href: '/projects/gtm-engine',
    color: '#FFD86B', // butter yellow (warm)
    image: '/gtm-overview.png',
  },
  {
    id: 'embedding-search',
    title: 'Embedding Similarity',
    year: '2024',
    metric: '1,000+ proteins cached',
    stack: ['FastAPI', 'ESM-2', 'FAISS'],
    href: '/projects/embedding-search',
    color: '#E8A85A', // warm amber
    image: '/embedding-search.png',
  },
  {
    id: 'energy-emissions',
    title: 'Energy & Emissions',
    year: '2024',
    metric: '8 features, 50 states',
    stack: ['Python', 'Statsmodels'],
    href: '/projects/energy-emissions',
    color: '#5FB8A8', // soft teal (cooler)
    image: '/energy-emissions.png',
  },
  {
    id: 'lentivirus-search',
    title: 'Lentivirus Browser',
    year: '2024',
    metric: 'HIV-1/2 + SIV genomes',
    stack: ['JBrowse 2', 'BioPython'],
    href: '/projects/lentivirus-search',
    color: '#FFD86B', // butter yellow (warm)
    image: '/lentivirus-search.png',
  },
  {
    id: 'world-game',
    title: 'World Game',
    year: '2023',
    metric: 'Procedural generation',
    stack: ['Java', 'A* pathfinding'],
    href: '/projects/world-game-design',
    color: '#E8A85A', // warm amber
    image: '/world-game.png',
  },
];

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const router = useRouter();

  // Create darker shade for metric text (reduce lightness by ~30%)
  const getDarkerShade = (color: string): string => {
    const colorMap: Record<string, string> = {
      '#5FB8A8': '#3A8A7A', // soft teal → darker teal
      '#FFD86B': '#D4B84C', // butter yellow → dark gold
      '#E8A85A': '#B8823A', // warm amber → dark amber
    };
    return colorMap[color] || color;
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => router.push(project.href)}
      className="cursor-pointer"
      style={{ position: 'relative' }}
    >
      <motion.div
        className="relative p-5 h-full flex flex-col justify-between border-[3px] border-black overflow-hidden"
        style={{
          boxShadow: '10px 10px 0 0 #000000',
        }}
        whileHover={{
          x: 8,
          y: 8,
          boxShadow: '2px 2px 0 0 #000000',
        }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
      >
        {/* Solid color background */}
        <div
          className="absolute inset-0"
          style={{
            background: project.color,
            zIndex: 0,
          }}
        />

        {/* Content wrapper with z-index */}
        <div className="relative z-10 h-full flex flex-col justify-between">
        {/* Year badge */}
        <div
          className="inline-block px-2 py-1 self-start mb-3"
          style={{
            background: '#000000',
            color: '#FFFFFF',
            fontFamily: 'var(--font-plex)',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.05em',
          }}
        >
          {project.year}
        </div>

        {/* Title */}
        <h3
          className="font-black text-[22px] leading-[1.1] mb-2"
          style={{
            fontFamily: 'var(--font-display)',
            color: '#000000',
            letterSpacing: '-0.02em',
          }}
        >
          {project.title}
        </h3>

        {/* Metric - if exists */}
        {project.metric && (
          <div
            className="mb-4 pb-3"
            style={{
              borderBottom: `2px solid #000000`,
            }}
          >
            <div
              className="text-[13px] font-bold"
              style={{
                fontFamily: 'var(--font-plex)',
                color: getDarkerShade(project.color),
              }}
            >
              {project.metric}
            </div>
          </div>
        )}

        {/* Stack */}
        <div className="space-y-1 mb-4">
          {project.stack.slice(0, 2).map((tech) => (
            <div
              key={tech}
              className="text-[11px] font-bold"
              style={{
                fontFamily: 'var(--font-plex)',
                color: '#000000',
              }}
            >
              → {tech}
            </div>
          ))}
        </div>

        {/* Arrow indicator */}
        <motion.div
          className="self-end"
          whileHover={{ rotate: -45 }}
          transition={{ duration: 0.2 }}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: '#000000',
            border: '2px solid #000000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1 7H13M13 7L7 1M13 7L7 13" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="square" />
          </svg>
        </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Projects() {
  return (
    <section
      id="work"
      className="relative pt-20 pb-24 scroll-mt-28"
      style={{
        background: '#FEFDEB',
      }}
    >
      <div className="max-w-[1160px] mx-auto px-12 sm:px-14">
        {/* Section Header */}
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="font-bold mb-8"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '18px',
            letterSpacing: '-0.01em',
            color: '#000000',
          }}
        >
          Featured Projects
        </motion.h2>

        {/* Uniform Grid of Squares */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
