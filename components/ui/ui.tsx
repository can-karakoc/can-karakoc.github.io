'use client';

import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import './ui.css';

/* ---------------- icons ---------------- */

/** the mark: the current site's glossy blue orb, with its specular highlight */
export function Mark({ className = 'mark' }: { className?: string }) {
  return <span className={`orb ${className}`} aria-hidden="true" />;
}

export function ArrowIcon({ className = 'icon' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/**
 * A round "go" mark: on its parent's hover a glossy orb swells up behind the arrow while the arrow
 * passes through (out to the right, a twin in from the left), so it is centred before and after.
 */
export function GoArrow({ className = '' }: { className?: string }) {
  return (
    <span className={`go ${className}`.trim()} aria-hidden="true">
      <ArrowIcon className="icon go-a" />
      <ArrowIcon className="icon go-b" />
    </span>
  );
}

export function CloseIcon({ className = 'icon' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function PauseIcon({ className = 'icon' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6.5" y="5" width="3.6" height="14" rx="1.2" />
      <rect x="13.9" y="5" width="3.6" height="14" rx="1.2" />
    </svg>
  );
}

export function PlayIcon({ className = 'icon' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.6v12.8a1 1 0 0 0 1.52.85l10.2-6.4a1 1 0 0 0 0-1.7l-10.2-6.4A1 1 0 0 0 8 5.6z" />
    </svg>
  );
}

export function CheckIcon({ className = 'icon' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

/** the mark and the name, as in the header, the loader and the footer */
export function Wordmark({ children, size = 'md' }: { children: ReactNode; size?: 'md' | 'lg' }) {
  return (
    <span className={`wordmark wordmark--${size}`}>
      <Mark />
      <span>{children}</span>
    </span>
  );
}

/* ---------------- text ---------------- */

/** a small uppercase label with a dot, above a section title */
export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`eyebrow ${className}`.trim()}>
      <span className="eyebrow-dot" aria-hidden="true" />
      {children}
    </p>
  );
}

/* ---------------- buttons ---------------- */

type PillVariant = 'light' | 'solid' | 'outline';

/** the pill, with an arrow that nudges forward on hover; `layer` is drawn behind the label (a look's glass) */
export function PillButton({
  children,
  variant = 'light',
  href,
  arrow = true,
  className = '',
  layer,
  ...rest
}: {
  children: ReactNode;
  variant?: PillVariant;
  href?: string;
  arrow?: boolean;
  className?: string;
  layer?: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement> &
  AnchorHTMLAttributes<HTMLAnchorElement>) {
  const cls = `pill pill--${variant} ${className}`.trim();
  const body = (
    <>
      {layer}
      <span>{children}</span>
      {arrow && <ArrowIcon className="icon pill-arrow" />}
    </>
  );
  if (href)
    return (
      <a className={cls} href={href} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {body}
      </a>
    );
  return (
    <button type="button" className={cls} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {body}
    </button>
  );
}

/** a round arrow button for carousels; `back` points it the other way, `layer` sits behind the arrow */
export function ArrowButton({
  back = false,
  variant = 'outline',
  label,
  onClick,
  className = '',
  layer,
}: {
  back?: boolean;
  variant?: 'outline' | 'solid';
  label: string;
  onClick: () => void;
  className?: string;
  layer?: ReactNode;
}) {
  return (
    <button type="button" className={`round-btn round-btn--${variant} ${className}`.trim()} onClick={onClick} aria-label={label}>
      {layer}
      <ArrowIcon className={`icon round-arrow${back ? ' round-arrow--back' : ''}`} />
    </button>
  );
}

/** a round button with an X that turns a quarter on hover */
export function CloseButton({ onClick, label = 'Close', className = '' }: { onClick: () => void; label?: string; className?: string }) {
  return (
    <button type="button" className={`round-btn round-btn--glass close-btn ${className}`.trim()} onClick={onClick} aria-label={label}>
      <CloseIcon className="icon close-x" />
    </button>
  );
}

/**
 * carousel dots: the current one stretches into a bar. With `fill`, the bar is a track with a fill
 * inside it that something else runs (a slideshow's timer, say).
 */
export function Dots({
  count,
  index,
  onSelect,
  label,
  fill,
}: {
  count: number;
  index: number;
  onSelect: (index: number) => void;
  label: string;
  fill?: Ref<HTMLSpanElement>;
}) {
  return (
    <div className={`dots${fill ? ' dots--timed' : ''}`} role="group" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          type="button"
          className="dot-btn"
          aria-label={`${i + 1} of ${count}`}
          aria-current={i === index ? 'true' : undefined}
          onClick={() => onSelect(i)}
        >
          <span className="dot">{fill && i === index && <span ref={fill} className="dot-fill" />}</span>
        </button>
      ))}
    </div>
  );
}
