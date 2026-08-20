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
}

const projects: Project[] = [
  {
    id: 'protein-explorer',
    title: 'Protein Interaction Explorer',
    year: '2026',
    metric: '~400 structures analyzed',
    stack: ['Next.js', 'Three.js', 'Mol*'],
    href: '/projects/protein-explorer',
    color: '#63C6B4', // teal-bright
  },
  {
    id: 'gtm-engine',
    title: 'GTM Engine',
    year: '2026',
    metric: '42,213 operators processed',
    stack: ['TypeScript', 'Temporal.io'],
    href: '/projects/gtm-engine',
    color: '#FFD86B', // sun
  },
  {
    id: 'embedding-search',
    title: 'Embedding Similarity',
    year: '2024',
    metric: '1,000+ proteins cached',
    stack: ['FastAPI', 'ESM-2', 'FAISS'],
    href: '/projects/embedding-search',
    color: '#7FA06A', // sage
  },
  {
    id: 'energy-emissions',
    title: 'Energy & Emissions',
    year: '2024',
    metric: '8 features, 50 states',
    stack: ['Python', 'Statsmodels'],
    href: '/projects/energy-emissions',
    color: '#E3B24A', // mustard
  },
  {
    id: 'lentivirus-search',
    title: 'Lentivirus Browser',
    year: '2024',
    metric: 'HIV-1/2 + SIV genomes',
    stack: ['JBrowse 2', 'BioPython'],
    href: '/projects/lentivirus-search',
    color: '#3E9E8F', // teal
  },
  {
    id: 'world-game',
    title: 'World Game',
    year: '2023',
    metric: 'Procedural generation',
    stack: ['Java', 'A* pathfinding'],
    href: '/projects/world-game-design',
    color: '#E8862E', // amber
  },
];

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => router.push(project.href)}
      className="group cursor-pointer"
    >
      <div
        className="relative p-5 h-full flex flex-col justify-between transition-transform duration-200 active:scale-[0.98]"
        style={{
          background: '#FFFFFF',
          border: '3px solid #000000',
          boxShadow: '6px 6px 0 0 #000000',
        }}
      >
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
              borderBottom: `2px solid ${project.color}`,
            }}
          >
            <div
              className="text-[13px] font-bold"
              style={{
                fontFamily: 'var(--font-plex)',
                color: project.color,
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
        <div
          className="self-end transition-transform duration-200 group-hover:translate-x-1"
          style={{
            width: '28px',
            height: '28px',
            background: project.color,
            border: '2px solid #000000',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M1 7H13M13 7L7 1M13 7L7 13" stroke="#000000" strokeWidth="2" strokeLinecap="square" />
          </svg>
        </div>
      </div>
    </motion.div>
  );
}

export function Projects() {
  return (
    <section id="work" className="relative py-24 scroll-mt-28">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section Header */}
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="font-bold mb-12"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '16px',
            letterSpacing: '-0.01em',
            color: '#000000',
          }}
        >
          Featured Projects
        </motion.h2>

        {/* Uniform Grid of Squares */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
