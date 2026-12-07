'use client';

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';
import './reveal.css';

/**
 * The reveal primitives, after Baseline: text lifting out of a mask (word by word or line by line),
 * and blocks rising into place the first time they come into view. They run on CSS transitions, so
 * reduced motion simply turns them off (see reveal.css).
 */

/** true once the element has come into view (and stays true) */
export function useInView<T extends Element>(options: IntersectionObserverInit = { threshold: 0.15 }) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // the options are constant at each call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  return [ref, inView] as const;
}

/**
 * True two frames after `when` turns true (so the hidden state is painted before it animates), and
 * false again at once whenever `key` changes, so new text always starts hidden.
 */
function useArmed(when: boolean, key: unknown = 0) {
  const [armed, setArmed] = useState<{ key: unknown } | null>(null);
  useEffect(() => {
    if (!when) {
      setArmed(null);
      return;
    }
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setArmed({ key }));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [when, key]);
  return when && armed !== null && Object.is(armed.key, key);
}

/**
 * A block that fades and rises into place the first time it is seen (or once `gate` opens, if given).
 * `y` is the distance it rises from (px), `scale` where its size starts, `delay` in ms.
 */
export function Rise({
  children,
  as: Tag = 'div',
  className = '',
  delay = 0,
  y = 28,
  scale = 1,
  gate,
  style,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  y?: number;
  scale?: number;
  gate?: boolean;
  style?: CSSProperties;
}) {
  const [ref, inView] = useInView<HTMLElement>();
  const shown = useArmed(inView && gate !== false);
  return (
    <Tag
      ref={ref}
      className={`rise${shown ? ' is-in' : ''} ${className}`.trim()}
      style={{ '--rise-delay': `${delay}ms`, '--rise-y': `${y}px`, '--rise-scale': scale, ...style } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

/**
 * Plus Jakarta's comma and apostrophe keep body-text sidebearings, which open visible gaps at
 * display sizes ("Hello ," and "I ’ m"), so they get a span that reveal.css pulls in.
 */
const PUNCTUATION: Record<string, string> = { ',': 'pk-comma', '’': 'pk-apos', "'": 'pk-apos' };

/** a word or a line, with its commas and apostrophes wrapped for display kerning */
export function kernPunctuation(word: string): ReactNode {
  if (!/[,’']/.test(word)) return word;
  return word
    .split(/([,’'])/)
    .filter(Boolean)
    .map((part, i) =>
      PUNCTUATION[part] ? (
        <span key={i} className={PUNCTUATION[part]}>
          {part}
        </span>
      ) : (
        part
      ),
    );
}

/** a word as single letters (for an effect on each letter), its punctuation kerned as above */
function lettersOf(word: string): ReactNode {
  return [...word].map((c, i) => (
    <span key={i} className={PUNCTUATION[c] ? `ch ${PUNCTUATION[c]}` : 'ch'}>
      {c}
    </span>
  ));
}

/**
 * Words that lift out of a mask one after another. Plays when `play` turns true (or, without `play`,
 * when it comes into view), and plays again whenever `replayKey` changes.
 */
export function MaskWords({
  text,
  play,
  replayKey,
  stagger = 140,
  duration = 1100,
  delay = 0,
  className = '',
  letters = false,
}: {
  text: string;
  play?: boolean;
  replayKey?: unknown;
  stagger?: number;
  duration?: number;
  delay?: number;
  className?: string;
  /** each letter in its own span (.ch), for effects on single letters */
  letters?: boolean;
}) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const shown = useArmed(play ?? inView, replayKey);
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span ref={ref} className={`mask${shown ? ' is-in' : ''} ${className}`.trim()} style={{ '--mask-dur': `${duration}ms` } as CSSProperties}>
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} aria-hidden="true">
          <span className="mask-box">
            <span className="mask-in" style={{ transitionDelay: `${delay + i * stagger}ms` }}>
              {letters ? lettersOf(word) : kernPunctuation(word)}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </span>
  );
}

/**
 * Lines that lift out of a mask one after another, each on its own row. `last` adds a final line
 * that is more than text (the hero's rotating word), with `lastText` as what screen readers hear.
 */
export function MaskLines({
  lines,
  play,
  stagger = 120,
  duration = 950,
  delay = 0,
  className = '',
  last,
  lastText = '',
}: {
  lines: string[];
  play?: boolean;
  stagger?: number;
  duration?: number;
  delay?: number;
  className?: string;
  last?: ReactNode;
  lastText?: string;
}) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const shown = useArmed(play ?? inView);
  return (
    <span ref={ref} className={`mask mask--lines${shown ? ' is-in' : ''} ${className}`.trim()} style={{ '--mask-dur': `${duration}ms` } as CSSProperties}>
      <span className="sr-only">{[...lines, lastText].join(' ').trim()}</span>
      {lines.map((line, i) => (
        <span key={`${line}-${i}`} className="mask-box mask-line" aria-hidden="true">
          <span className="mask-in" style={{ transitionDelay: `${delay + i * stagger}ms` }}>
            {line}
          </span>
        </span>
      ))}
      {last && (
        <span className="mask-box mask-line" aria-hidden="true">
          <span className="mask-in" style={{ transitionDelay: `${delay + lines.length * stagger}ms` }}>
            {last}
          </span>
        </span>
      )}
    </span>
  );
}
