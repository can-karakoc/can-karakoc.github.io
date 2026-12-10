'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Noise from '@/components/bits/Noise/Noise';
import { SoapField, SplashProvider, type Soap } from '@/components/bubbles/Bubbles';
import { Aurora } from '@/components/home/Aurora';
import { ContactCard } from '@/components/home/ContactCard';
import { SiteHeader } from '@/components/home/Hero';
import { BrowserFrame } from '@/components/home/Work';
import { LiquidNav, useCursorLight } from '@/components/liquid/Liquid';
import { glassy, LookProvider, soapy, useLook } from '@/components/look/Look';
import { MaskWords, Rise } from '@/components/motion/Reveal';
import { useLookAt } from '@/components/motion/useLookAt';
import { useTilt } from '@/components/motion/useTilt';
import { Shell, useShell } from '@/components/shell/Shell';
import { ArrowIcon, GoArrow, PillButton } from '@/components/ui/ui';
import { ProjectArt } from '@/components/work/ProjectArt';
import { allWork, type WorkItem } from '@/lib/content';
import { sizeOf } from '@/lib/images';
import { motion } from '@/lib/motion';
import { projects, type Project } from '@/lib/projectsData';
import '@/components/home/home.css';
import './project.css';

gsap.registerPlugin(ScrollTrigger);

/** a few bubbles drifting through the project's opening card (Bubbles, and Glass + bubbles) */
const SOAPS: Soap[] = [
  { r: 62, x: 0.84, y: 0.3 },
  { r: 38, x: 0.62, y: 0.16 },
  { r: 26, x: 0.92, y: 0.66 },
  { r: 46, x: 0.7, y: 0.56 },
];

/** what the project's link is, by where it goes */
function linkLabel(href: string) {
  if (/github\.com/.test(href)) return 'View the code';
  if (/youtu\.?be/.test(href)) return 'Watch the demo';
  return 'Visit the live site';
}

/**
 * A project's own page, after the current site's: what it is, the screenshots, what I did and with
 * which tools, and the way on to the next project, closing on the contact card. It wears the home
 * page's look (the floating glass header, the aurora, the bubbles) and its motion: the title lifts
 * out of its mask, the main picture turns to face the cursor, the screenshots tip up into place as
 * they scroll in (GSAP ScrollTrigger), and the next project's card leans toward the cursor.
 */
export function ProjectPage({ id }: { id: string }) {
  return (
    <LookProvider>
      <Shell>
        <Body id={id} />
      </Shell>
    </LookProvider>
  );
}

function Body({ id }: { id: string }) {
  const look = useLook();
  const glass = glassy(look);
  useCursorLight(glass);
  const at = projects.findIndex((p) => p.id === id);
  const project = projects[at];
  const item = allWork.find((w) => w.id === id) as WorkItem;
  const next = projects[(at + 1) % projects.length];
  const prev = projects[(at - 1 + projects.length) % projects.length];

  return (
    <>
      <SplashProvider enabled={soapy(look)} everyClick={look === 'bubbles'}>
        <main className="frame">
          <Opening project={project} item={item} />
          <Story project={project} item={item} />
          <Onward prev={prev} next={next} />
          <ContactCard />
        </main>
      </SplashProvider>
      {glass && (
        <LiquidNav>
          <SiteHeader />
        </LiquidNav>
      )}
      <Noise fixed {...motion.grain} zIndex={30} />
    </>
  );
}

/**
 * The opening card: back to the work, the kind and year, the name and what it is, with the project's
 * main picture beside them (on a phone, between the way back and the name), and the facts below,
 * all centred in the card under the nav.
 */
function Opening({ project, item }: { project: Project; item: WorkItem }) {
  const { ready } = useShell();
  const look = useLook();
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => setLanded(true), 1200);
    return () => clearTimeout(t);
  }, [ready]);
  const d = project.details;

  return (
    <section className="card project-hero" id="top" aria-labelledby="project-title">
      <Aurora bubbles={look === 'aero'} />
      <SiteHeader />
      <div className="project-hero-inner">
        <div className="project-words">
          <Rise gate={ready} y={16} className="project-back-slot">
            <Link className="project-back" href="/#work">
              <ArrowIcon className="icon project-back-arrow" />
              All work
            </Link>
          </Rise>
          <Rise gate={ready} delay={120} y={16}>
            <p className="project-kind">
              {item.kind} · {item.year}
            </p>
          </Rise>
          <h1 id="project-title" className="project-title">
            <MaskWords text={project.title} play={ready} stagger={110} duration={1000} delay={150} />
          </h1>
          <Rise gate={ready} delay={420} y={20}>
            <p className="project-lead">{project.description}</p>
          </Rise>
        </div>
        <Rise gate={ready} delay={300} y={36} className="project-cover-slot">
          <Cover project={project} item={item} />
        </Rise>
        <Rise gate={ready} delay={560} y={20} className="project-bar">
          <dl className="project-facts">
            {d?.role && (
              <div>
                <dt>Role</dt>
                <dd>{d.role}</dd>
              </div>
            )}
            {project.timeline && (
              <div>
                <dt>When</dt>
                <dd>{project.timeline}</dd>
              </div>
            )}
          </dl>
          {item.href ? (
            <PillButton variant="solid" href={item.href} target="_blank" rel="noopener noreferrer">
              {linkLabel(item.href)}
            </PillButton>
          ) : (
            <span className="project-private">Private client work</span>
          )}
        </Rise>
      </div>
      {soapy(look) && landed && <SoapField soaps={SOAPS} />}
    </section>
  );
}

/** the cover's width: beside the words on a computer (44% of the screen, as measured), the card's width on a phone */
const COVER_SIZES = '(min-width: 960px) 44vw, 90vw';

/** the other screenshots' width, in the right-hand column on a computer (46% of the screen) */
const SHOT_SIZES = '(min-width: 960px) 46vw, 88vw';

/** how far below the top of the screen the words stand while the screenshots scroll past (rem), clear of the floating nav */
const PIN = 6.5;

/**
 * The project's main picture, in the opening card: its screenshot in a browser frame, or its
 * drawing. On a computer it leans back toward the words, like a screen on a desk, and with a mouse
 * it turns to face the cursor wherever the cursor is on the screen (useLookAt, motion.cover).
 */
function Cover({ project, item }: { project: Project; item: WorkItem }) {
  const look = useLookAt<HTMLDivElement>(motion.cover);
  return (
    <div className="project-cover">
      <div ref={look} className={`shot-frame project-cover-frame${project.screenshot ? '' : ' shot-frame--art'}`}>
        {project.screenshot ? (
          <BrowserFrame item={item} src={project.screenshot} alt={`${project.title}, the main screen`} preload sizes={COVER_SIZES} />
        ) : (
          <ProjectArt kind={project.mockup ?? 'paper'} id={`cover-${project.id}`} title={`${project.title}, an illustration`} />
        )}
      </div>
    </div>
  );
}

/**
 * What I did and what it was built with, beside the project's other screenshots. On a computer the
 * words hold still on the left while the screenshots scroll past on the right: under the nav when
 * they all fit on the screen, or else once their end has come into view (so every line is read);
 * each screenshot tips up from a slight lean as it comes into view. Without more screenshots, the
 * tools stand beside the list.
 */
function Story({ project, item }: { project: Project; item: WorkItem }) {
  const root = useRef<HTMLElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const d = project.details;
  const highlights = d?.highlights ?? [];
  const tech = d?.tech ?? [];
  const shots = (d?.images ?? []).map((img) => (typeof img === 'string' ? { src: img, description: '' } : img));
  const hasShots = shots.length > 0;

  // where the words hold still: under the floating nav if they fit above the screen's foot, or else
  // with their end just above it
  useEffect(() => {
    const el = words.current;
    if (!el || !hasShots) return;
    const check = () => {
      const top = PIN * parseFloat(getComputedStyle(document.documentElement).fontSize);
      const foot = window.innerHeight - 24 - el.offsetHeight;
      el.style.setProperty('--pin-top', `${Math.round(Math.min(top, foot))}px`);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    window.addEventListener('resize', check);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', check);
    };
  }, [hasShots]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      el.querySelectorAll<HTMLElement>('.shot-frame').forEach((frame) => {
        gsap.fromTo(
          frame,
          { rotationX: 14, yPercent: 6, scale: 0.94, transformPerspective: 1400, transformOrigin: '50% 100%' },
          {
            rotationX: 0,
            yPercent: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: frame, start: 'top bottom', end: 'top 45%', scrub: 0.6 },
          },
        );
      });
    });
    return () => mm.revert();
  }, []);

  if (!highlights.length && !tech.length && !hasShots) return null;
  return (
    <section ref={root} className={`card project-story${hasShots ? ' has-shots' : ''}`} aria-labelledby="story-title">
      <div className="card-inner story-grid">
        <div ref={words} className="story-words">
          <h2 id="story-title" className="details-title">
            What I did
          </h2>
          {highlights.length > 0 && (
            <ol className="highlights">
              {highlights.map((h, i) => (
                <li key={h}>
                  <Rise delay={i * 70} y={18} className="highlight">
                    <span className="highlight-n">{String(i + 1).padStart(2, '0')}</span>
                    <span>{h}</span>
                  </Rise>
                </li>
              ))}
            </ol>
          )}
          {tech.length > 0 && (
            <div className="story-tech">
              <h3>Built with</h3>
              <ul className="chips">
                {tech.map((t, i) => (
                  <li key={t}>
                    <Rise delay={i * 45} y={10} scale={0.9}>
                      <span className="chip">{t}</span>
                    </Rise>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {hasShots && (
          <ol className="shots story-shots" aria-label="Screenshots">
            {shots.map((shot, i) => (
              <li key={shot.src} className="shot">
                <div className="shot-frame">
                  <BrowserFrame item={item} src={shot.src} alt={shot.description || `${project.title}, view ${i + 1}`} sizes={SHOT_SIZES} />
                </div>
                {shot.description && (
                  <p className="shot-caption">
                    <span className="shot-index">{String(i + 1).padStart(2, '0')}</span>
                    {shot.description}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/** the cover of another project: its screenshot (sized for the card it is in), or its drawing */
function Thumb({ project, big }: { project: Project; big: boolean }) {
  return (
    <span className="next-thumb">
      {project.screenshot ? (
        <Image src={project.screenshot} alt="" {...sizeOf(project.screenshot)} sizes={big ? '(min-width: 900px) 56vw, 84vw' : '(min-width: 900px) 34vw, 84vw'} />
      ) : (
        <ProjectArt kind={project.mockup ?? 'paper'} id={`thumb-${project.id}`} />
      )}
    </span>
  );
}

function OnwardCard({ project, label, big = false }: { project: Project; label: string; big?: boolean }) {
  const tilt = useTilt<HTMLAnchorElement>({ tilt: big ? 5 : 6, follow: 8 });
  const item = allWork.find((w) => w.id === project.id) as WorkItem;
  return (
    <Link ref={tilt} className={`next-card${big ? ' next-card--big' : ''}`} href={`/projects/${project.id}`}>
      <Thumb project={project} big={big} />
      <span className="next-text">
        <span className="next-label">{label}</span>
        <span className="next-title">{project.title}</span>
        <span className="next-kind">
          {item.kind} · {item.year}
        </span>
      </span>
      <GoArrow className="next-go" />
      <span className="feature-light" aria-hidden="true" />
    </Link>
  );
}

/** on to the next project (and back to the one before) */
function Onward({ prev, next }: { prev: Project; next: Project }) {
  return (
    <section className="card project-next" aria-label="More projects">
      <div className="card-inner next-grid">
        <Rise y={30}>
          <OnwardCard project={prev} label="Previous project" />
        </Rise>
        <Rise y={30} delay={100}>
          <OnwardCard project={next} label="Next project" big />
        </Rise>
      </div>
    </section>
  );
}
