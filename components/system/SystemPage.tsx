'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import Counter from '@/components/bits/Counter/Counter';
import Grainient from '@/components/bits/Grainient/Grainient';
import ScrollReveal from '@/components/bits/ScrollReveal/ScrollReveal';
import SplitText from '@/components/bits/SplitText/SplitText';
import TiltedCard from '@/components/bits/TiltedCard/TiltedCard';
import { FILM, SoapField, SplashProvider, type Soap } from '@/components/bubbles/Bubbles';
import { LiquidLayer, Loupe, useCursorLight } from '@/components/liquid/Liquid';
import { MoreWork, SectionTitle } from '@/components/site/Parts';
import { LiveDock } from '@/components/site/LiveDock';
import { kernPunctuation, MaskLines, MaskWords, Rise } from '@/components/motion/Reveal';
import { ArrowButton, ArrowIcon, CloseButton, Dots, Eyebrow, PillButton, Wordmark } from '@/components/ui/ui';
import { luminance } from '@/lib/color';
import { resized, sizeOf } from '@/lib/images';
import { about, contact, featured, greeting, intro } from '@/lib/content';
import { motion } from '@/lib/motion';
import { AURORA, DEEP } from '@/lib/palettes';
import '@/components/backgrounds/backgrounds.css';
import '@/components/home/home.css';
import './system.css';

/** the contrast between two colours */
const contrast = (a: string, b = '#FFFFFF') => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const SWATCHES = [
  { name: 'White', token: '--white', hex: '#FFFFFF', role: 'Cards, and the top of the aurora.' },
  { name: 'Sky 50', token: '--sky-50', hex: '#F5F9FC', role: 'Pale surfaces: the work and about cards.' },
  { name: 'Frame', token: '--frame', hex: '#E6EEF7', role: 'The page around the cards.' },
  { name: 'Sky', token: '--sky', hex: '#7FD0F5', role: 'The orb’s light, bubbles, decoration only.' },
  { name: 'Azure', token: '--azure', hex: '#2B8FE0', role: 'The orb’s middle: fills and large text.' },
  { name: 'Royal', token: '--royal', hex: '#1746B8', role: 'The orb’s deep blue: the contact card.' },
  { name: 'Cobalt deep', token: '--cobalt-deep', hex: '#364C84', role: 'Tints for lines and shadows.' },
  { name: 'Aqua', token: '--aqua', hex: '#9DD5DC', role: 'Aurora.' },
  { name: 'Green', token: '--green', hex: '#6FAF85', role: 'Aurora, and the live dot.' },
  { name: 'Lavender', token: '--lavender', hex: '#A89FD9', role: 'Aurora.' },
  { name: 'Charcoal', token: '--charcoal', hex: '#494949', role: 'Text: soft, never black.' },
];

/** the soap film's colours, for the bubbles and their splashes: decoration only, never text */
const FILM_NAMES = ['Sky', 'Pink', 'Gold', 'Mint', 'Lavender', 'White'];

const ROLES = [
  { token: '--ink', value: 'charcoal #494949', note: 'text, 9:1 on white' },
  { token: '--ink-soft', value: '#596171', note: 'secondary text, 6:1 on white' },
  { token: '--accent', value: '#1A63C2', note: 'labels, links, focus: 5.8:1 on white' },
  { token: '--accent-bright', value: 'azure #2B8FE0', note: 'large text, underlines and fills only' },
  { token: '--line', value: 'cobalt deep at 14%', note: 'rules and dividers' },
  { token: '--ghost', value: '#D9E3EF', note: 'the huge faint words in About' },
  { token: '--glass', value: 'white at 50% + blur, white edge', note: 'frosted cards, buttons, the menu' },
  { token: '--orb', value: 'radial: #EAF6FF → #7FD0F5 → #2B8FE0 → #1746B8', note: 'the logo, dots, the hover arrow' },
  { token: '--frame', value: '#E6EEF7', note: 'the page around the cards' },
];

const BACKDROPS = [
  { name: 'Aurora · the greeting', colors: AURORA, preset: 'aurora' as const, text: '#494949' },
  { name: 'Deep · contact', colors: DEEP, preset: 'deep' as const, text: '#FFFFFF' },
];

const TYPE = [
  { token: '--weight-display', name: 'Greeting', spec: 'Plus Jakarta Sans 800 · sized to fill the card · leading 0.9 · tracking −4.5% · comma and apostrophe pulled in', cls: 'hero-title sys-greeting', sample: greeting },
  { token: '--text-intro', name: 'Line', spec: 'Plus Jakarta Sans 700 · 22–34px · soft ink, with the rotating word in blue', cls: 'hero-line', sample: 'I craft interactive digital experiences that are purposeful.' },
  { token: '--text-display', name: 'Display', spec: 'Plus Jakarta Sans 800 · 56–136px · leading 0.92 · tracking −4.5%', cls: 'cta-big sys-flush sys-on-light', sample: 'Contact me' },
  { token: '--text-title', name: 'Title', spec: 'Plus Jakarta Sans 800 · 36–64px · leading 1 · tracking −3%', cls: 'section-title sys-flush sys-title-800', sample: 'Things I’ve built' },
  { token: '--weight-display', name: 'List name', spec: 'Plus Jakarta Sans 800 · 22–29px · leading 1.1', cls: 'row-name', sample: 'Embedding Similarity Search' },
  { token: '--text-lead', name: 'Lead', spec: 'Plus Jakarta Sans 500 · 22–30px · leading 1.4', cls: 'about-text', sample: 'Now I build tools where machine learning meets biology.' },
  { token: '--text-heading', name: 'Heading', spec: 'Plus Jakarta Sans 800 · 20px', cls: 'feature-title', sample: featured[0]?.title ?? 'Protein Interaction Explorer' },
  { token: '--text-body', name: 'Body', spec: 'Plus Jakarta Sans 400 · 17px · leading 1.55', cls: 'sys-body', sample: 'Reading text sits at 17px with generous leading, never narrower than it needs to be.' },
  { token: '--text-label', name: 'Label', spec: 'IBM Plex Mono 500 · 10–11px · uppercase · tracking 20% · accent', cls: 'feature-label', sample: 'Full-stack · 2026' },
];

const SPACE = [
  { token: '--inset', value: '8–12px', note: 'the frame around and between the cards' },
  { token: '--tap', value: '44px', note: 'the smallest thing you can tap' },
  { token: '--card-x', value: '24–40px', note: 'a card’s side padding' },
  { token: '--space-grid', value: '36px', note: 'between cards' },
  { token: '--space-block', value: '32–56px', note: 'a title to what follows' },
  { token: '--gutter', value: '20–64px', note: 'the page’s side margins' },
  { token: '--space-section', value: '96–200px', note: 'between sections' },
];

const TIMING = [
  { token: '--dur-fast', value: '0.2s', note: 'hover colours' },
  { token: '--dur', value: '0.35s', note: 'buttons changing colour' },
  { token: '--dur-slow', value: '1.2s', note: 'slow fades' },
  { token: '--ease', value: 'cubic-bezier(0.2, 0.7, 0.2, 1)', note: 'colour and opacity changes' },
  { token: '--ease-expo', value: 'cubic-bezier(0.16, 1, 0.3, 1)', note: 'text lifting out of its mask' },
  { token: '--ease-spring', value: 'cubic-bezier(0.22, 1, 0.36, 1)', note: 'blocks rising into place, slides, the menu' },
  { token: '--ease-pop', value: 'cubic-bezier(0.34, 1.56, 0.64, 1)', note: 'hover nudges: arrows, the close X' },
  { token: '--ease-curtain', value: 'cubic-bezier(0.65, 0, 0.35, 1)', note: 'the intro curtain and its line' },
];

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section id={id} className="sys-section" aria-labelledby={`${id}-title`}>
      <div className="sys-section-head">
        <h2 id={`${id}-title`} className="sys-h2">
          {title}
        </h2>
        {lead && <p className="sys-lead">{lead}</p>}
      </div>
      {children}
    </section>
  );
}

/** the two backgrounds, in a frame: the aurora behind the greeting, and the deep blue of the contact card */
function GradientPreview() {
  const [active, setActive] = useState(0);
  const chips = BACKDROPS.map((b) => b.name);
  const backdrop = BACKDROPS[active];
  return (
    <div className="sys-gradient">
      <div className={`sys-gradient-frame${active > 0 ? ' sys-gradient-frame--deep' : ''}`}>
        <Grainient key={backdrop.preset} colors={backdrop.colors} {...motion[backdrop.preset]} clickSwirl={false} />
        <p className="sys-gradient-sample" style={{ color: backdrop.text }}>
          {active === 0 ? kernPunctuation(greeting) : 'Contact me'}
        </p>
      </div>
      <div className="sys-chips" role="group" aria-label="Background">
        {chips.map((name, i) => (
          <button key={name} type="button" className="sys-chip" aria-pressed={active === i} onClick={() => setActive(i)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- glass and bubbles ---------------- */

/**
 * Liquid glass over big type, so the bending shows. Clear glass carries no text (its rim bends the
 * letters behind it); where text sits on glass, the glass is frosted so the text stays readable: the
 * nav at the strongest frost, the cards at a lighter one.
 */
function GlassDemo() {
  useCursorLight(true);
  return (
    <div className="sys-glass-stage">
      <p className="sys-glass-behind" aria-hidden="true">
        glass
      </p>
      <div className="sys-glass-lens is-liquid" aria-hidden="true">
        <LiquidLayer radius={56} strength={1.2} />
      </div>
      <div className="sys-glass-pill is-liquid">
        <LiquidLayer radius={32} frost={0.85} />
        <Wordmark>can</Wordmark>
      </div>
      <div className="sys-glass-card is-liquid">
        <LiquidLayer radius={26} frost={0.35} />
        <p className="slide-kind">Frosted · cards</p>
        <p className="slide-title">Some frost, where text sits on glass</p>
      </div>
      <ul className="sys-glass-key">
        <li>
          <strong>Clear</strong> · no text on it; the rim bends what is behind
        </li>
        <li>
          <strong>Nav</strong> · frost 0.85, over anything
        </li>
        <li>
          <strong>Cards</strong> · frost 0.35, on the calm parts of the page
        </li>
      </ul>
    </div>
  );
}

const DEMO_SOAPS: Soap[] = [
  { r: 58, x: 0.28, y: 0.62 },
  { r: 36, x: 0.62, y: 0.4 },
  { r: 26, x: 0.82, y: 0.72 },
  { r: 44, x: 0.5, y: 0.86 },
  { r: 20, x: 0.12, y: 0.3 },
];

/** a few soap bubbles in a frame, to pop and throw */
function SoapDemo() {
  return (
    <SplashProvider enabled>
      <div className="sys-soap-stage">
        <SoapField soaps={DEMO_SOAPS} />
        <p className="sys-note sys-soap-hint">Click a bubble to pop it, or grab one and throw it.</p>
      </div>
    </SplashProvider>
  );
}

/** the loupe over a project's screenshot */
function LoupeDemo() {
  const sample = featured[0];
  if (!sample?.image) return null;
  return (
    <div className="browser-slot sys-loupe">
      <div className="browser">
        <div className="browser-bar">
          <span className="tl tl-r" />
          <span className="tl tl-y" />
          <span className="tl tl-g" />
          <span className="browser-url">protein-io.vercel.app</span>
        </div>
        <div className="shot-wrap">
          <Image className="browser-shot" src={sample.image} alt={`${sample.title}, a screenshot`} {...sizeOf(sample.image)} sizes="(min-width: 640px) 560px, 92vw" draggable={false} />
          <Loupe src={sample.image} />
        </div>
      </div>
    </div>
  );
}

/** the greeting's entrance, replayable */
function GreetingDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="sys-demo">
      <div className="sys-demo-stage">
        <SplitText key={run} text={greeting} tag="p" className="hero-title sys-demo-greeting" textAlign="left" {...motion.greeting} />
      </div>
      <button type="button" className="sys-chip" onClick={() => setRun((n) => n + 1)}>
        Replay
      </button>
    </div>
  );
}

/** the clock's rolling digits */
function DigitsDemo() {
  const [value, setValue] = useState(16);
  return (
    <div className="sys-demo">
      <div className="sys-demo-stage sys-digits">
        <Counter value={value} {...motion.digits} fontSize={72} minDigits={2} />
      </div>
      <div className="sys-chips">
        <button type="button" className="sys-chip" onClick={() => setValue((v) => Math.max(0, v - 1))} aria-label="One less">
          −1
        </button>
        <button type="button" className="sys-chip" onClick={() => setValue((v) => v + 1)} aria-label="One more">
          +1
        </button>
        <button type="button" className="sys-chip" onClick={() => setValue((v) => v + 17)} aria-label="Seventeen more">
          +17
        </button>
      </div>
    </div>
  );
}

/** words and lines lifting out of their masks, replayable */
function MaskDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="sys-demo">
      <div className="sys-demo-stage sys-mask-demo">
        <p className="hero-line">
          <MaskWords key={`w${run}`} text="Hello, I’m Can" play replayKey={run} stagger={140} duration={1100} />
        </p>
        <p className="modal-title">
          <MaskLines key={`l${run}`} lines={['Say', 'hello']} play stagger={90} duration={800} />
        </p>
      </div>
      <button type="button" className="sys-chip" onClick={() => setRun((n) => n + 1)}>
        Replay
      </button>
    </div>
  );
}

/** the controls, all live */
function ControlsDemo() {
  const [dot, setDot] = useState(0);
  return (
    <div className="sys-controls">
      <div className="sys-control-row">
        <Eyebrow>Selected work</Eyebrow>
        <Wordmark>Can</Wordmark>
      </div>
      <div className="sys-control-row">
        <PillButton variant="light">Write to me</PillButton>
        <PillButton variant="solid">Continue</PillButton>
        <PillButton variant="outline">Outline</PillButton>
      </div>
      <div className="sys-control-row sys-glass-row">
        <PillButton variant="light" className="is-liquid" layer={<LiquidLayer radius={999} />}>
          Write to me
        </PillButton>
        <ArrowButton back label="Previous (glass)" onClick={() => setDot((d) => (d + 2) % 3)} className="is-liquid" layer={<LiquidLayer radius={999} />} />
        <ArrowButton label="Next (glass)" onClick={() => setDot((d) => (d + 1) % 3)} className="is-liquid" layer={<LiquidLayer radius={999} />} />
        <span className="sys-note">glass buttons, over the aurora</span>
      </div>
      <div className="sys-control-row">
        <ArrowButton back label="Previous" onClick={() => setDot((d) => (d + 2) % 3)} />
        <Dots count={3} index={dot} onSelect={setDot} label="Example dots" />
        <ArrowButton variant="solid" label="Next" onClick={() => setDot((d) => (d + 1) % 3)} />
        <CloseButton onClick={() => {}} label="Close (example)" />
      </div>
      <a className="row sys-row" href="#parts">
        <span className="row-index">01</span>
        <span className="row-main">
          <span className="row-name">A numbered row</span>
          <span className="row-summary">Hairlines above and below; the arrow slides forward when you hover.</span>
        </span>
        <span className="row-meta">Kind · year</span>
        <span className="row-arrow" aria-hidden="true">
          <ArrowIcon />
        </span>
      </a>
    </div>
  );
}

const PRESETS: { name: keyof typeof motion; what: string }[] = [
  { name: 'greeting', what: 'the greeting, on load' },
  { name: 'title', what: 'section titles, as they scroll in' },
  { name: 'reveal', what: 'the about paragraph, as it scrolls in' },
  { name: 'card', what: 'project cards, under the pointer' },
  { name: 'cover', what: 'a project’s main picture, turning to face the cursor' },
  { name: 'chapter', what: 'when a section’s palette takes over' },
  { name: 'aurora', what: 'the aurora behind the greeting' },
  { name: 'auroraPhone', what: 'the aurora on a phone: its colours as soft patches spread evenly' },
  { name: 'stretch', what: 'the greeting’s letters under the cursor, in a bell curve' },
  { name: 'deep', what: 'the deep blue behind the contact card' },
  { name: 'rotate', what: 'the greeting line’s rotating word' },
  { name: 'grain', what: 'the film grain' },
  { name: 'glass', what: 'liquid glass: the nav, cards and buttons' },
  { name: 'loupe', what: 'the loupe over a screenshot' },
  { name: 'soap', what: 'soap bubbles: how they float, follow and pop' },
];

const show = (value: unknown) =>
  JSON.stringify(value)
    .replace(/"([a-zA-Z]+)":/g, '$1: ')
    .replace(/,/g, ', ')
    .replace(/[{}]/g, '');

export function SystemPage() {
  const sample = featured[0];
  return (
    <div className="page system">
      <nav className="nav" aria-label="Site" data-scrolled>
        <Link href="/">Home</Link>
        <Link href="/lab">Lab</Link>
      </nav>

      <header className="wrap sys-head">
        <p className="sys-kicker">Design system · v0.3</p>
        <h1 className="sys-title">Glass and bubbles</h1>
        <p className="intro sys-intro">
          The tokens, type, motion and parts the portfolio is built from: the current site&rsquo;s light, glossy blues, with an
          interface of liquid glass and soap bubbles to play with. Everything here is live: it uses the same CSS variables
          (app/globals.css) and motion presets (lib/motion.ts) as the pages.
        </p>
        <nav className="sys-toc" aria-label="On this page">
          {['principles', 'colour', 'type', 'space', 'surfaces', 'motion', 'backgrounds', 'controls', 'parts'].map((id) => (
            <a key={id} href={`#${id}`}>
              {id[0].toUpperCase() + id.slice(1)}
            </a>
          ))}
        </nav>
      </header>

      <main className="wrap">
        <Section id="principles" title="Principles">
          <ol className="sys-principles">
            <li>
              <strong>Calm before clever.</strong> One moving background at a time, slow enough to read over. Text arrives
              once and then stays still.
            </li>
            <li>
              <strong>Words always win.</strong> Every colour that can sit behind text keeps it at 4.5:1 or better (charcoal on
              the aurora, white on the deep blue), so reading never depends on where the gradient drifts.
            </li>
            <li>
              <strong>Blue means you can act.</strong> The orb’s blues mark links, labels, focus and the current state. Light sky
              blue is decoration only; text gets the deeper accent.
            </li>
            <li>
              <strong>Everything in frames.</strong> Each section is a rounded card on a pale page, with a thin margin around it,
              after Baseline, in the current site’s colours: the aurora, the orb, the faint grid.
            </li>
            <li>
              <strong>Glass for the interface, bubbles for play.</strong> What you use floats as glass (the nav, the cards, the
              buttons) and bends what passes behind it. The bubbles are the one purely playful thing: pop them, throw them, or
              ignore them; nothing depends on them.
            </li>
          </ol>
        </Section>

        <Section id="colour" title="Colour" lead="The current site’s palette: white and pale sky, the orb’s blues, and aqua, green and lavender for the aurora. Charcoal for text, never black.">
          <ul className="sys-swatches">
            {SWATCHES.map((s) => (
              <li key={s.token}>
                <span className="sys-swatch" style={{ background: s.hex }} />
                <span className="sys-swatch-name">{s.name}</span>
                <code>
                  {s.hex} · var({s.token})
                </code>
                <span className="sys-note">{s.role}</span>
              </li>
            ))}
          </ul>

          <h3 className="sys-h3">Roles</h3>
          <ul className="sys-rows">
            {ROLES.map((r) => (
              <li key={r.token}>
                <code>{r.token}</code>
                <span>{r.value}</span>
                <span className="sys-note">{r.note}</span>
              </li>
            ))}
          </ul>

          <h3 className="sys-h3">Soap film</h3>
          <p className="sys-note sys-para">
            The bubbles’ rainbow rim and the droplets when one pops. Decoration only: never text, never a state.
          </p>
          <ul className="sys-film">
            {FILM.map((hex, i) => (
              <li key={hex}>
                <span className="sys-film-dot" style={{ background: hex }} />
                <code>
                  {FILM_NAMES[i]} {hex}
                </code>
              </li>
            ))}
          </ul>

          <h3 className="sys-h3">Backgrounds</h3>
          <p className="sys-note sys-para">
            The two moving backgrounds, with each stop’s contrast against the text that sits on it (charcoal on the aurora, white
            on the deep blue). Nothing goes below 4.5:1.
          </p>
          <ul className="sys-chapters">
            {BACKDROPS.map((b) => (
              <li key={b.name}>
                <span className="sys-chapter-name">{b.name}</span>
                <span className="sys-chapter-bar" style={{ background: `linear-gradient(90deg, ${b.colors.join(', ')})` }} />
                <span className="sys-chapter-stops">
                  {b.colors.map((hex) => (
                    <code key={hex}>
                      {hex} {contrast(hex, b.text).toFixed(1)}
                    </code>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="type" title="Type" lead="The current site’s pair: Plus Jakarta Sans for everything, extra-bold for the greeting and titles, and IBM Plex Mono for the small uppercase labels. Sizes scale with the screen between the two numbers.">
          <ul className="sys-type">
            {TYPE.map((t) => (
              <li key={t.name}>
                <div className="sys-type-meta">
                  <span className="sys-swatch-name">{t.name}</span>
                  <code>var({t.token})</code>
                  <span className="sys-note">{t.spec}</span>
                </div>
                <p className={t.cls}>{t.cls.startsWith('hero-title') ? kernPunctuation(t.sample) : t.sample}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="space" title="Space and shape">
          <ul className="sys-space">
            {SPACE.map((s) => (
              <li key={s.token}>
                <code>{s.token}</code>
                <span className="sys-bar" style={{ width: `var(${s.token})` }} />
                <span>{s.value}</span>
                <span className="sys-note">{s.note}</span>
              </li>
            ))}
          </ul>
          <div className="sys-shapes">
            <div className="sys-shape" style={{ borderRadius: 'var(--radius-tile)' }}>
              <code>--radius-tile · 12px</code>
            </div>
            <div className="sys-shape" style={{ borderRadius: 'var(--radius-card)' }}>
              <code>--radius-card · 24px</code>
            </div>
            <div className="sys-shape" style={{ borderRadius: 'var(--radius-frame)' }}>
              <code>--radius-frame · 32px</code>
            </div>
            <div className="sys-shape sys-shape--pill">
              <code>--radius-pill</code>
            </div>
          </div>
        </Section>

        <Section
          id="surfaces"
          title="Surfaces"
          lead="Liquid glass for what floats over the page, cards for the work, and a line. The glass is React Bits’ GlassSurface: in Chrome and Edge its rim bends what is behind it; Safari and Firefox get the same part as frosted glass."
        >
          <GlassDemo />
          <div className="sys-surfaces">
            <div className="sys-surface-demo sys-on-gradient">
              <p className="dock-pill">
                <span className="dock-dot" aria-hidden="true" />
                <span>London</span>
                <span className="dock-muted">glass</span>
              </p>
              <code>--glass, --glass-blur</code>
            </div>
            <div className="sys-surface-demo">
              {sample?.image && (
                <TiltedCard
                  imageSrc={resized(sample.image, 400)}
                  altText={`${sample.title}, a screenshot`}
                  captionText={sample.title}
                  containerHeight="200px"
                  containerWidth="100%"
                  imageHeight="200px"
                  imageWidth="100%"
                  showTooltip={false}
                  flipOnClick={false}
                  gyroscope={false}
                  {...motion.card}
                />
              )}
              <code>card · --radius-card</code>
            </div>
            <div className="sys-surface-demo">
              <div className="sys-photo-glass">
                <article className="glass sys-glass-card">
                  <p className="slide-kind">Frosted card</p>
                  <p className="slide-title">Where glass can’t bend</p>
                </article>
              </div>
              <code>--glass, --glass-line (the fallback)</code>
            </div>
            <div className="sys-surface-demo">
              <hr className="sys-line" />
              <code>--line</code>
            </div>
          </div>
        </Section>

        <Section
          id="motion"
          title="Motion"
          lead="Text arrives once, the background drifts, and anything under the pointer moves a little: the glass catches the cursor’s light, the bubbles drift toward it. GSAP runs all of it, on the same clock as Lenis’ scroll. With reduced motion, all of it is simply there."
        >
          <div className="sys-motion">
            <div>
              <h3 className="sys-h3">Bubbles you can pop</h3>
              <SoapDemo />
            </div>
            <div>
              <h3 className="sys-h3">A loupe over the work</h3>
              <LoupeDemo />
            </div>
            <div>
              <h3 className="sys-h3">The greeting</h3>
              <GreetingDemo />
            </div>
            <div>
              <h3 className="sys-h3">Titles float in as you scroll</h3>
              <SectionTitle float>Selected work</SectionTitle>
            </div>
            <div>
              <h3 className="sys-h3">Paragraphs come out of a blur</h3>
              <ScrollReveal tag="p" containerClassName="about-text" {...motion.reveal}>
                {about.text}
              </ScrollReveal>
            </div>
            <div>
              <h3 className="sys-h3">Digits roll over</h3>
              <DigitsDemo />
            </div>
            <div>
              <h3 className="sys-h3">Text lifts out of a mask</h3>
              <MaskDemo />
            </div>
            <div>
              <h3 className="sys-h3">Blocks rise into place, once</h3>
              <div className="sys-rise-row">
                {[0, 1, 2].map((i) => (
                  <Rise key={i} delay={i * 120} y={40} className="glass sys-rise-card">
                    <span className="sys-note">delay {i * 120}ms</span>
                  </Rise>
                ))}
              </div>
            </div>
          </div>

          <h3 className="sys-h3">The intro curtain</h3>
          <p className="sys-para">
            The page opens behind frosted glass. The orb rises behind it, blurred, breaks through the surface with a ripple and
            settles beside the name; then it swells into a soap bubble and pops, and the glass clears as the greeting plays in.
            A repeat visit in the same session skips it; with reduced motion it shows only for a moment, and nothing moves.
          </p>

          <h3 className="sys-h3">Presets (lib/motion.ts)</h3>
          <ul className="sys-rows sys-rows--code">
            {PRESETS.map((p) => (
              <li key={p.name}>
                <code>motion.{p.name}</code>
                <span className="sys-note">{p.what}</span>
                <code className="sys-values">{show(motion[p.name])}</code>
              </li>
            ))}
          </ul>

          <h3 className="sys-h3">Timing in CSS</h3>
          <ul className="sys-rows">
            {TIMING.map((t) => (
              <li key={t.token}>
                <code>{t.token}</code>
                <span>{t.value}</span>
                <span className="sys-note">{t.note}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="backgrounds"
          title="Backgrounds"
          lead="The current site’s aurora behind the greeting, rebuilt with React Bits’ Grainient so it drifts and stirs under the cursor, and the orb’s deep blue drifting behind the contact card."
        >
          <GradientPreview />
          <p className="sys-note sys-para">
            On the home page the aurora carries the faint grid and soap bubbles that drift toward the cursor and pop with a
            splash. <Link href="/" className="u-line">See it behind the greeting.</Link> The other looks the site grew from are in
            the <Link href="/lab" className="u-line">lab</Link>.
          </p>
        </Section>

        <Section id="controls" title="Controls" lead="The small parts every card uses. Hover nudges only happen where there is a mouse and room for it.">
          <ControlsDemo />
        </Section>

        <Section id="parts" title="Parts">
          <div className="sys-parts">
            <div>
              <h3 className="sys-h3">The rest of the work</h3>
              <MoreWork />
            </div>
            <div>
              <h3 className="sys-h3">Contact links</h3>
              <div className="contact-links">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
                {contact.links.map((l) => (
                  <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h3 className="sys-h3">The live dock</h3>
              <p className="sys-note">
                London’s time and temperature, and what is playing, in the lower right of every page (including this one).
              </p>
            </div>
          </div>
        </Section>
      </main>
      <LiveDock />
    </div>
  );
}
