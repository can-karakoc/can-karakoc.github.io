'use client';

import Noise from '@/components/bits/Noise/Noise';
import { BubbleCursor, SplashProvider } from '@/components/bubbles/Bubbles';
import { LiquidNav, useCursorLight } from '@/components/liquid/Liquid';
import { glassy, LookProvider, LookSwitcher, soapy, useLook } from '@/components/look/Look';
import { Shell } from '@/components/shell/Shell';
import { motion } from '@/lib/motion';
import { About } from './About';
import { ContactCard } from './ContactCard';
import { Hero, SiteHeader } from './Hero';
import { Work } from './Work';
import './home.css';

/**
 * The home page, after Baseline: every section is a rounded card on a framed page, in the current
 * site's light, glossy colours. It wears Glass + bubbles: the header floats as a pill of liquid glass,
 * the cards are glass, and soap bubbles drift through the greeting, the about card and the contact
 * card, to be popped or thrown. The looks it grew from (Aero, Liquid glass, Bubbles) open from the
 * lab with ?look=, and then a switch at the bottom flips between them.
 */
export function Home() {
  return (
    <LookProvider>
      <Shell>
        <Page />
      </Shell>
    </LookProvider>
  );
}

function Page() {
  const look = useLook();
  const glass = glassy(look);
  useCursorLight(glass);
  return (
    <>
      <SplashProvider enabled={soapy(look)} everyClick={look === 'bubbles'}>
        <main className="frame">
          <Hero />
          <Work />
          <About />
          <ContactCard />
        </main>
      </SplashProvider>
      {glass && (
        <LiquidNav>
          <SiteHeader />
        </LiquidNav>
      )}
      {look === 'bubbles' && <BubbleCursor />}
      <LookSwitcher />
      <Noise fixed {...motion.grain} zIndex={30} />
    </>
  );
}
