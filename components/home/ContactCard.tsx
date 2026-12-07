'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Magnet from '@/components/bits/Magnet/Magnet';
import { VantaLayer } from '@/components/backgrounds/VantaLayer';
import { PopCount, SoapField, type Soap } from '@/components/bubbles/Bubbles';
import { LensField, LiquidLayer, type Drop } from '@/components/liquid/Liquid';
import { glassy, soapy, useLook } from '@/components/look/Look';
import { MaskLines, Rise, useInView } from '@/components/motion/Reveal';
import { useShell } from '@/components/shell/Shell';
import { PillButton, Wordmark } from '@/components/ui/ui';
import { contact, intro, wordmark } from '@/lib/content';
import { DEEP } from '@/lib/palettes';
import { Bubbles } from './Aurora';
import { CardGradient } from './CardGradient';

/** two droplets over "Contact me" (Liquid glass) */
const CTA_DROPS: Drop[] = [
  { size: 170, x: 0.62, y: 0.3 },
  { size: 96, x: 0.3, y: 0.72 },
];

/** the bubbles in the deep blue (Glass + bubbles, Bubbles) */
const CTA_SOAPS: Soap[] = [
  { r: 64, x: 0.72, y: 0.3 },
  { r: 34, x: 0.5, y: 0.55 },
  { r: 46, x: 0.18, y: 0.7 },
  { r: 24, x: 0.88, y: 0.62 },
  { r: 30, x: 0.36, y: 0.2 },
];

/** Vanta's waves in the orb's deep blue, for Liquid glass: a slow, glossy surface under the glass */
const WAVES = { color: 0x0b2f86, shininess: 60, waveHeight: 18, waveSpeed: 0.6, zoom: 0.75 };

/**
 * The last card, in the orb's deep blue: a big "Contact me", the pop-up's button, and the footer, all
 * within one screen's height. With bubbles it has bubbles to pop and a count of the ones you have; the
 * glass interface makes the button glass. Liquid glass on its own sets the card on Vanta's waves, with
 * droplets over the words.
 */
export function ContactCard() {
  const { openContact } = useShell();
  const look = useLook();
  const [ctaRef, ctaSeen] = useInView<HTMLDivElement>({ threshold: 0.4 });
  // on a project's page the section links lead back to the home page
  const base = usePathname() === '/' ? '' : '/';
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    if (!ctaSeen) return;
    const t = window.setTimeout(() => setLanded(true), 1300);
    return () => clearTimeout(t);
  }, [ctaSeen]);

  const button = (
    <PillButton
      variant="light"
      onClick={openContact}
      className={glassy(look) ? 'is-liquid' : ''}
      layer={glassy(look) ? <LiquidLayer radius={999} /> : undefined}
    >
      Write to me
    </PillButton>
  );

  return (
    <footer className="card card--contact" id="contact">
      {look === 'liquid' ? <VantaLayer fx="waves" options={WAVES} soft /> : <CardGradient from={DEEP} preset="deep" />}
      <div className="aero-grid card-grid card-grid--deep" aria-hidden="true" />
      {look === 'aero' && <Bubbles tone="deep" />}
      <div className="card-inner">
        <div className="cta-band">
          <div ref={ctaRef}>
            <p className="cta-big">
              <MaskLines lines={['Contact me']} duration={950} />
            </p>
          </div>
          <Rise delay={150} y={20}>
            {look === 'aero' ? (
              button
            ) : (
              <Magnet padding={70} magnetStrength={3} maxOffset={18} scale={1.04}>
                {button}
              </Magnet>
            )}
          </Rise>
        </div>

        <div className="foot-cols">
          <div className="foot-brand">
            <Wordmark>{wordmark}</Wordmark>
            <p className="foot-blurb">{intro}</p>
            <address className="foot-address">
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </address>
          </div>
          <nav className="foot-col foot-col--page" aria-label="On this page">
            <p className="foot-head">This page</p>
            <ul>
              <li>
                <a href={`${base}#work`}>Work</a>
              </li>
              <li>
                <a href={`${base}#about`}>About</a>
              </li>
              <li>
                <a href="#top">Back to the top</a>
              </li>
            </ul>
          </nav>
          <nav className="foot-col foot-col--elsewhere" aria-label="Elsewhere">
            <p className="foot-head">Elsewhere</p>
            <ul>
              {contact.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={contact.resume} download>
                  Résumé (PDF)
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="foot-bottom">
          <p>
            © 2026 Can Karakoç {soapy(look) && <PopCount />}
          </p>
          <p>Built with Next.js, GSAP, Lenis and React Bits.</p>
        </div>
      </div>
      {look === 'liquid' && <LensField target=".cta-big" drops={CTA_DROPS} ready={landed} />}
      {soapy(look) && <SoapField soaps={CTA_SOAPS} tone="deep" />}
    </footer>
  );
}
