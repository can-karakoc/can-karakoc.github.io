'use client';

import type { ReactNode } from 'react';
import { About, Contact, Hero, MoreWork, Nav, SectionTitle, WorkAccordion, WorkGrid } from '@/components/site/Parts';
import { LiveDock } from '@/components/site/LiveDock';
import { LabBar } from '@/components/lab/LabBar';
import type { PrototypeId } from '@/components/lab/prototypes';
import '@/components/backgrounds/backgrounds.css';

/**
 * The page all three prototypes share: the same words in the same order, so the only thing that
 * changes between A, B and C is how the background and the motion behave.
 */
export function Page({
  id,
  background,
  heroBackground,
  accordion = false,
  float = false,
  className = '',
}: {
  id: PrototypeId;
  /** a fixed layer behind everything (A and B) */
  background?: ReactNode;
  /** something that fills the greeting only (C) */
  heroBackground?: ReactNode;
  /** show the featured work as an accordion instead of tilting cards */
  accordion?: boolean;
  /** float the section titles in letter by letter */
  float?: boolean;
  className?: string;
}) {
  return (
    <div className="theme-night">
      {background}
      <Nav />
      <div className={`page ${className}`.trim()}>
        <main>
          <Hero>{heroBackground}</Hero>
          <section id="work" className="section">
            <div className="wrap section-inner">
              <SectionTitle float={float}>Selected work</SectionTitle>
              {accordion ? <WorkAccordion /> : <WorkGrid />}
              <MoreWork />
            </div>
          </section>
          <section id="about" className="section">
            <div className="wrap section-inner">
              <About float={float} />
            </div>
          </section>
        </main>
        <Contact />
      </div>
      <LiveDock />
      <LabBar current={id} />
    </div>
  );
}
