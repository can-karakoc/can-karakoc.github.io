import type { Metadata } from 'next';
import Link from 'next/link';
import { PROTOTYPES } from '@/components/lab/prototypes';
import '@/components/site/site.css';
import '@/components/backgrounds/backgrounds.css';
import '@/components/lab/lab.css';

export const metadata: Metadata = { title: 'Redesign lab', robots: { index: false } };

/** the home page's looks: the one it wears, and the three it grew from */
const LOOK_NOTES = [
  { id: 'mix', name: 'Glass + bubbles', note: 'The site’s look. The Liquid glass interface (a floating glass nav, glass cards, a loupe over the screenshots) with soap bubbles to pop and throw.' },
  { id: 'aero', name: 'Aero', note: 'The current site’s look on Baseline’s layout: the aurora, glossy bubbles rising on a loop, white glass, the orb.' },
  { id: 'liquid', name: 'Liquid glass', note: 'Glass that bends what sits behind it: droplets that magnify the big type, the loupe, a glass highlight sliding down the list, Vanta’s waves behind Contact me.' },
  { id: 'bubbles', name: 'Bubbles', note: 'Soap bubbles everywhere: pop, drag and throw them, a bubble that trails the cursor, a splash on every click, jelly cards.' },
];

/** what each prototype is, in a line */
const NOTES: Record<string, string> = {
  a: 'One grainy gradient behind the whole page. Its colours drift from periwinkle to teal to green as you move through the sections. The calmest and the lightest.',
  b: 'A different moving background for each section, fading from one to the next: the gradient, dithered waves, a soft sheen, an aurora. The work opens as an accordion.',
  c: 'A Vanta.js effect behind the greeting (fog, clouds or halo), then a still page below it. The most striking first screen, and the heaviest by far.',
};

/**
 * The lab: the home page's looks (each opens the home page with ?look=, which brings up a switch to
 * flip between them), and the three first prototypes the redesign was chosen from. Kept for
 * reference until the redesign ships.
 */
export default function LabIndex() {
  return (
    <div className="theme-night page quiet index">
      <main className="wrap index-inner">
        <p className="index-kicker">Redesign lab</p>
        <h1 className="index-title">The looks</h1>
        <p className="intro">
          The{' '}
          <Link href="/" className="u-line">
            home page
          </Link>{' '}
          wears Glass + bubbles, on Baseline&rsquo;s layout. Each look below opens it with a switch at the bottom, to flip between them; the tokens
          and parts are on the{' '}
          <Link href="/system" className="u-line">
            design system page
          </Link>
          .
        </p>
        <ol className="index-list">
          {LOOK_NOTES.map((look, i) => (
            <li key={look.id}>
              <a href={`/?look=${look.id}`} className="index-item">
                <span className="index-letter" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="index-text">
                  <span className="index-name">{look.name}</span>
                  <span className="index-note">{look.note}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>

        <h2 className="index-title index-title--small">Three ways in</h2>
        <p className="intro">The first round of prototypes, where the libraries were tried out.</p>
        <ol className="index-list">
          {PROTOTYPES.map((p) => (
            <li key={p.id}>
              <Link href={`/lab/${p.id}`} className="index-item">
                <span className="index-letter" aria-hidden="true">
                  {p.id.toUpperCase()}
                </span>
                <span className="index-text">
                  <span className="index-name">{p.name}</span>
                  <span className="index-note">{NOTES[p.id]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <h2 className="index-title index-title--small">Open questions</h2>
        <p className="intro">Live options for parts of the home page that are still being decided.</p>
        <ol className="index-list">
          <li>
            <Link href="/lab/about" className="index-item">
              <span className="index-letter" aria-hidden="true">
                Aa
              </span>
              <span className="index-text">
                <span className="index-name">The About paragraph</span>
                <span className="index-note">
                  Four directions for 3D, interactive type with GSAP: a flip board, magnetic letters, a decode, and a fold with a wave.
                </span>
              </span>
            </Link>
          </li>
        </ol>
      </main>
    </div>
  );
}
