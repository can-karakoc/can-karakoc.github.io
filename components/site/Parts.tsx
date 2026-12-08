'use client';

import { useEffect, useState } from 'react';
import SplitText from '@/components/bits/SplitText/SplitText';
import ScrollReveal from '@/components/bits/ScrollReveal/ScrollReveal';
import ScrollFloat from '@/components/bits/ScrollFloat/ScrollFloat';
import TiltedCard from '@/components/bits/TiltedCard/TiltedCard';
import AccordionGallery from '@/components/bits/AccordionGallery/AccordionGallery';
import LogoLoop from '@/components/bits/LogoLoop/LogoLoop';
import { about, contact, featured, greeting, intro, more, palette, type WorkItem } from '@/lib/content';
import { resized } from '@/lib/images';
import { motion } from '@/lib/motion';
import './site.css';

/* ---------------- nav ---------------- */

/** the links, top right; once the page moves under them they gain the same glass as the dock */
export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const read = () => setScrolled(window.scrollY > 24);
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);

  return (
    <nav className="nav" aria-label="Site" data-scrolled={scrolled || undefined}>
      <a href="#work">Work</a>
      <a href="#about">About</a>
      <a href="#contact">Contact</a>
    </nav>
  );
}

/* ---------------- hero ---------------- */

/** "Hello, I'm Can", rising in letter by letter, then one line and the way down */
export function Hero({ children }: { children?: React.ReactNode }) {
  return (
    <header className="hero" id="top">
      {children}
      <div className="wrap hero-copy">
        <SplitText text={greeting} tag="h1" className="greeting" textAlign="left" {...motion.greeting} />
        <p className="intro">{intro}</p>
        <a className="cta" href="#work">
          See the work ↓
        </a>
      </div>
    </header>
  );
}

/* ---------------- section titles ---------------- */

/** a plain title, or one that floats up letter by letter as it scrolls in */
export function SectionTitle({ children, float = false }: { children: string; float?: boolean }) {
  if (!float) return <h2 className="section-title">{children}</h2>;
  return (
    <ScrollFloat containerClassName="section-title" {...motion.title}>
      {children}
    </ScrollFloat>
  );
}

/* ---------------- work ---------------- */

function Meta({ item }: { item: WorkItem }) {
  return (
    <span className="work-meta">
      {item.kind} · {item.year}
    </span>
  );
}

/** the three projects with screenshots, as cards that tilt toward the cursor */
export function WorkGrid() {
  return (
    <ul className="work-grid">
      {featured.map((item) => {
        const body = (
          <>
            <TiltedCard
              imageSrc={resized(item.image!, 400)}
              altText={`${item.title}, a screenshot`}
              captionText={item.title}
              containerHeight="240px"
              containerWidth="100%"
              imageHeight="240px"
              imageWidth="100%"
              showTooltip={false}
              flipOnClick={false}
              gyroscope={false}
              {...motion.card}
            />
            <span className="work-caption">
              <span className="work-name">{item.title}</span>
              <Meta item={item} />
            </span>
          </>
        );
        return (
          <li key={item.id}>
            {item.href ? (
              <a className="work-card" href={item.href} target="_blank" rel="noopener noreferrer">
                {body}
              </a>
            ) : (
              <div className="work-card">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** the three projects as panels that open as you move across them (prototype B) */
export function WorkAccordion() {
  return (
    <AccordionGallery
      items={featured.map((item) => ({ image: resized(item.image!, 600), label: item.title, link: item.href, alt: `${item.title}, a screenshot` }))}
      defaultIndex={0}
      height={420}
      radius={14}
      gap={10}
      grayscale={false}
      accentColor={palette.peri}
      overlayColor={palette.navy}
      textColor={palette.white}
      tilt={4}
    />
  );
}

/** the other four, as a quiet list */
export function MoreWork() {
  return (
    <ul className="more">
      {more.map((item) => (
        <li key={item.id}>
          {item.href ? (
            <a href={item.href} target="_blank" rel="noopener noreferrer">
              <span className="work-name">{item.title}</span>
              <Meta item={item} />
            </a>
          ) : (
            <div>
              <span className="work-name">{item.title}</span>
              <Meta item={item} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ---------------- about ---------------- */

export function About({ float = false }: { float?: boolean }) {
  return (
    <>
      <SectionTitle float={float}>About</SectionTitle>
      <div className="about-grid">
        <ScrollReveal tag="p" containerClassName="about-text" {...motion.reveal}>
          {about.text}
        </ScrollReveal>
        <dl className="facts">
          {about.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="tools">
        <LogoLoop
          logos={about.tools.map((t) => ({ node: <span>{t}</span>, title: t }))}
          {...motion.loop}
          fadeOut
          pauseOnHover
          ariaLabel="Tools I use"
        />
      </div>
    </>
  );
}

/* ---------------- contact ---------------- */

export function Contact({ children }: { children?: React.ReactNode }) {
  return (
    <footer className="contact" id="contact">
      {children}
      <div className="wrap section-inner">
        <a className="contact-big" href={`mailto:${contact.email}`}>
          Contact me
        </a>
        <div className="contact-links">
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          {contact.links.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
