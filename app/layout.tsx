import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { GoogleAnalytics } from '@next/third-parties/google';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import { SmoothScroll } from '@/components/scroll/SmoothScroll';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-TTWS5D5KRN';

// The faces (app/fonts/LICENSE.txt). The site uses the current portfolio's pair: Plus Jakarta Sans
// for everything, IBM Plex Mono for the small uppercase labels; both are preloaded. Nothing is set
// in italic, so Plus Jakarta Sans' italic is left out (add it back here if that changes). Young Serif
// sets the Berkeley card (and the lab's serif option), and Funnel Display and Host Grotesk only the
// lab's old prototypes, so none of those three is preloaded: each comes only where it is used.
const jakarta = localFont({
  src: './fonts/plus-jakarta-sans.woff2',
  weight: '200 800',
  style: 'normal',
  variable: '--font-jakarta',
  display: 'swap',
  fallback: ['system-ui', 'Helvetica Neue', 'Arial', 'sans-serif'],
});

const plex = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-mono-500.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-plex',
  display: 'swap',
  fallback: ['ui-monospace', 'Menlo', 'monospace'],
});

const funnel = localFont({
  src: './fonts/funnel-display.woff2',
  variable: '--font-funnel',
  weight: '300 800',
  display: 'swap',
  preload: false,
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});

const host = localFont({
  src: [
    { path: './fonts/host-grotesk.woff2', weight: '300 800', style: 'normal' },
    { path: './fonts/host-grotesk-italic.woff2', weight: '300 800', style: 'italic' },
  ],
  variable: '--font-host',
  display: 'swap',
  preload: false,
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});

const serif = localFont({
  src: './fonts/young-serif.woff2',
  variable: '--font-young',
  weight: '400',
  display: 'swap',
  preload: false,
  fallback: ['Georgia', 'serif'],
});

export const metadata: Metadata = {
  title: "Can's Portfolio",
  description: 'Product engineer building human-centered software. I research, design, and ship products end-to-end: frontend, backend, and ML.',
  authors: [{ name: 'Can Karakoç', url: 'https://github.com/can-karakoc' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#EAF2FA',
  colorScheme: 'light',
};

// Before the first paint: the lab's serif choice (?type=serif), so the type never jumps; the home
// page's look (?look=, from the lab, or the site's own, which the design system page wears too), so
// its styles are right from the start; and
// whether this session has already seen the intro curtain, so a repeat visit never flashes it.
const TYPE_CHOICE = `try{var d=document.documentElement,q=new URLSearchParams(location.search),l=q.get('look');if(q.get('type')==='serif')d.dataset.type='serif';if(location.pathname==='/')d.dataset.look=/^(mix|aero|liquid|bubbles)$/.test(l||'')?l:'mix';else if(location.pathname==='/system'||location.pathname.indexOf('/projects/')===0)d.dataset.look='mix';if(sessionStorage.getItem('can:intro')==='1')d.dataset.introSeen='1'}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${plex.variable} ${funnel.variable} ${host.variable} ${serif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: TYPE_CHOICE }} />
      </head>
      {/* browser extensions add their own attributes to the body before React loads (ColorZilla's
          cz-shortcut-listen, for one), which would otherwise be reported as a hydration mismatch */}
      <body suppressHydrationWarning>
        <SmoothScroll>{children}</SmoothScroll>
        {/* Vercel Web Analytics: page views and visitors, without cookies (switched on in the
            Vercel project's Analytics tab) */}
        <Analytics />
      </body>
      <GoogleAnalytics gaId={GA_ID} />
    </html>
  );
}
