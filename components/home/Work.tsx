'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { Rise } from '@/components/motion/Reveal';
import { useTilt } from '@/components/motion/useTilt';
import { SectionTitle } from '@/components/site/Parts';
import { GoArrow } from '@/components/ui/ui';
import { ProjectArt } from '@/components/work/ProjectArt';
import { featured, more, type WorkItem } from '@/lib/content';
import { sizeOf } from '@/lib/images';

/** the address shown in a browser frame: the project's host, or "private" for client work */
export const hostOf = (item: { href?: string }) => {
  if (!item.href) return 'private';
  try {
    return new URL(item.href).host.replace(/^www\./, '');
  } catch {
    return 'private';
  }
};

/**
 * How wide a main project's screenshot is drawn (it covers its frame, so a little wider than the
 * frame where the frame is short): a third of the screen on laptops, about 320px on tablets, and
 * most of the screen on phones.
 */
const CARD_SIZES = '(min-width: 1024px) 31vw, (min-width: 768px) 320px, 84vw';

/**
 * The current site's browser frame: three dots, an address, the screenshot. The screenshot comes
 * through next/image, at the width it shows on this screen (`sizes`) rather than in full; `preload`
 * fetches it first, for one that opens a page.
 */
export function BrowserFrame({
  item,
  src,
  alt,
  eager = false,
  preload = false,
  sizes = CARD_SIZES,
}: {
  item: { href?: string };
  src: string;
  alt: string;
  eager?: boolean;
  preload?: boolean;
  sizes?: string;
}) {
  return (
    <div className="browser">
      <div className="browser-bar">
        <span className="tl tl-r" />
        <span className="tl tl-y" />
        <span className="tl tl-g" />
        <span className="browser-url">{hostOf(item)}</span>
      </div>
      <Image
        className="browser-shot"
        src={src}
        alt={alt}
        {...sizeOf(src)}
        sizes={sizes}
        {...(preload ? { preload: true } : { loading: eager ? ('eager' as const) : ('lazy' as const) })}
        draggable={false}
      />
    </div>
  );
}

/**
 * A main project: its kind and year, the screenshot in a browser frame, and its name. On a desktop
 * the card leans toward the cursor and drifts a little after it, with a soft light where the cursor
 * is; it opens the project's page.
 */
function FeatureCard({ item }: { item: WorkItem }) {
  const tilt = useTilt<HTMLAnchorElement>();
  return (
    <Link ref={tilt} className="feature" href={item.page}>
      <span className="feature-meta">
        {item.kind} · {item.year}
      </span>
      <span className="browser-slot">
        <BrowserFrame item={item} src={item.image ?? ''} alt={`${item.title}, a screenshot`} />
      </span>
      <span className="feature-foot">
        <span className="feature-title">{item.title}</span>
        <GoArrow className="feature-go" />
      </span>
      <span className="feature-light" aria-hidden="true" />
    </Link>
  );
}

/** one project as a numbered row */
function Row({ item, index }: { item: WorkItem; index: number }) {
  return (
    <Link className="row" href={item.page} data-row={index}>
      <span className="row-index">{String(index + 1).padStart(2, '0')}</span>
      <span className="row-main">
        <span className="row-name">{item.title}</span>
        <span className="row-summary">{item.summary}</span>
      </span>
      <span className="row-meta">
        <span>{item.kind}</span>
        <span className="row-year">{item.year}</span>
      </span>
      <GoArrow className="row-arrow" />
    </Link>
  );
}

/** how far the hover cover keeps from the cursor */
const GAP = 28;

/**
 * The rest of the work as a numbered list. Pointing at a row brings up its cover over the list, just
 * beside the cursor; it trails the cursor (GSAP quickTo, leaning with the cursor's speed) and swaps
 * as the cursor moves between rows, while the row's name steps forward and its go mark fills.
 */
function WorkList() {
  const wrap = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const preview = card.current;
    if (!el || !preview) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const arts = Array.from(preview.querySelectorAll<HTMLElement>('.row-art'));
    gsap.set(preview, { yPercent: -50, autoAlpha: 0, scale: 0.7, transformOrigin: '0% 50%' });
    const qx = gsap.quickTo(preview, 'x', { duration: still ? 0 : 0.6, ease: 'power3.out' });
    const qy = gsap.quickTo(preview, 'y', { duration: still ? 0 : 0.6, ease: 'power3.out' });
    const qr = gsap.quickTo(preview, 'rotation', { duration: 0.9, ease: 'power3.out' });
    let shown = -1;
    let lastX = 0;
    let placed = false;

    const show = (index: number) => {
      if (index === shown) return;
      arts.forEach((art, i) => gsap.to(art, { autoAlpha: i === index ? 1 : 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' }));
      if (shown < 0) gsap.to(preview, { autoAlpha: 1, scale: 1, duration: still ? 0 : 0.5, ease: 'back.out(1.6)', overwrite: 'auto' });
      shown = index;
    };
    const hide = () => {
      shown = -1;
      placed = false;
      qr(0);
      gsap.to(preview, { autoAlpha: 0, scale: 0.7, duration: still ? 0 : 0.35, ease: 'power2.in', overwrite: 'auto' });
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const row = (event.target as Element).closest<HTMLElement>('[data-row]');
      if (!row) return hide();
      const r = el.getBoundingClientRect();
      const cx = event.clientX - r.left;
      const y = event.clientY - r.top;
      // just to the right of the cursor, or to its left when the row runs out of room
      const w = preview.offsetWidth;
      const x = cx + GAP + w > r.width ? cx - GAP - w : cx + GAP;
      if (!placed) {
        // the first time in, it appears by the cursor rather than flying in from the corner
        gsap.set(preview, { x, y });
        placed = true;
      }
      qx(x);
      qy(y);
      if (!still) qr(gsap.utils.clamp(-6, 6, (event.clientX - lastX) * 0.5));
      lastX = event.clientX;
      show(Number(row.dataset.row));
    };

    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', hide);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', hide);
      gsap.killTweensOf([preview, ...arts]);
    };
  }, []);

  return (
    <div ref={wrap} className="rows-wrap">
      <div ref={card} className="row-preview" aria-hidden="true">
        {more.map((item) => (
          <span key={item.id} className="row-art">
            {item.image ? (
              <Image src={item.image} alt="" {...sizeOf(item.image)} sizes="23rem" />
            ) : (
              <ProjectArt kind={item.art ?? 'paper'} id={`row-${item.id}`} />
            )}
          </span>
        ))}
      </div>
      <ol className="rows" aria-label="More projects">
        {more.map((item, i) => (
          <li key={item.id}>
            <Rise delay={i * 90} y={26}>
              <Row item={item} index={i} />
            </Rise>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The work card: the three main projects side by side, then the rest as a numbered list. Every project opens its own page. */
export function Work() {
  return (
    <section className="card card--work" id="work" aria-labelledby="work-title">
      <div className="card-inner">
        <div id="work-title">
          <SectionTitle float>Things I’ve built</SectionTitle>
        </div>

        <ul className="feature-grid">
          {featured.map((item, i) => (
            <li key={item.id}>
              <Rise delay={i * 140} y={48}>
                <FeatureCard item={item} />
              </Rise>
            </li>
          ))}
        </ul>

        <WorkList />
      </div>
    </section>
  );
}
