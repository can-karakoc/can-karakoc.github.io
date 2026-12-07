/**
 * Drawn covers for the projects without a screenshot, in the site's palette: soft light, a few glass
 * bubbles, and a picture of what the project does. Pure SVG, the same on the server and in the
 * browser, so they work as the list's hover preview and as the project page's cover.
 */

export type ArtKind = 'paper' | 'genome' | 'inbox' | 'arcade' | 'confidential';

const W = 400;
const H = 260;

/** a small seeded random, so the drawings are the same everywhere */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** a glass bubble: a faint body, a bright rim and a highlight */
function Bubble({ x, y, r, id }: { x: number; y: number; r: number; id: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={`url(#${id}-bubble)`} stroke="rgba(255,255,255,0.9)" strokeWidth={1.2} />
      <ellipse cx={x - r * 0.35} cy={y - r * 0.42} rx={r * 0.26} ry={r * 0.14} fill="rgba(255,255,255,0.85)" transform={`rotate(-30 ${x - r * 0.35} ${y - r * 0.42})`} />
    </g>
  );
}

function Defs({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={from} />
        <stop offset="1" stopColor={to} />
      </linearGradient>
      <radialGradient id={`${id}-bubble`} cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="rgba(255,255,255,0.55)" />
        <stop offset="0.6" stopColor="rgba(255,255,255,0.08)" />
        <stop offset="0.92" stopColor="rgba(127,208,245,0.22)" />
        <stop offset="1" stopColor="rgba(255,255,255,0.6)" />
      </radialGradient>
      <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="rgba(255,255,255,0.9)" />
        <stop offset="1" stopColor="rgba(255,255,255,0)" />
      </radialGradient>
    </defs>
  );
}

/** Energy and emissions: two series over a light grid, one rising and one falling */
function Paper({ id }: { id: string }) {
  const rising = [190, 182, 176, 160, 150, 128, 120, 98, 86, 70];
  const falling = [84, 92, 88, 104, 118, 124, 142, 150, 168, 176];
  const xs = rising.map((_, i) => 48 + i * 34);
  const path = (ys: number[]) => ys.map((y, i) => `${i ? 'L' : 'M'}${xs[i]},${y}`).join(' ');
  return (
    <>
      <Defs id={id} from="#eaf5ff" to="#effaf1" />
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      {[60, 100, 140, 180, 220].map((y) => (
        <line key={y} x1="32" x2="368" y1={y} y2={y} stroke="rgba(54,76,132,0.08)" />
      ))}
      <path d={`${path(rising)} L${xs[xs.length - 1]},220 L${xs[0]},220 Z`} fill="rgba(111,175,133,0.14)" />
      <path d={path(rising)} fill="none" stroke="#5c9a6f" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <path d={path(falling)} fill="none" stroke="#2b8fe0" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1 7" />
      {rising.map((y, i) => (
        <circle key={`r${i}`} cx={xs[i]} cy={y} r="3.4" fill="#ffffff" stroke="#5c9a6f" strokeWidth="2" />
      ))}
      <Bubble id={id} x={318} y={58} r={30} />
      <Bubble id={id} x={86} y={56} r={14} />
      <Bubble id={id} x={262} y={206} r={18} />
    </>
  );
}

/** The gene search: a genome browser's tracks, with a lens over one region */
function Genome({ id }: { id: string }) {
  const rand = seeded(7);
  const colors = ['#2b8fe0', '#7fd0f5', '#a89fd9', '#e8a5bb', '#9dd5dc'];
  const tracks = [92, 126, 160, 194].map((y, t) => {
    const genes: { x: number; w: number; c: string }[] = [];
    let x = 36 + rand() * 20;
    while (x < 350) {
      const w = 18 + rand() * 54;
      genes.push({ x, w: Math.min(w, 364 - x), c: colors[(t + genes.length) % colors.length] });
      x += w + 10 + rand() * 26;
    }
    return { y, genes };
  });
  return (
    <>
      <Defs id={id} from="#f1efff" to="#e9f6ff" />
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <line x1="36" x2="364" y1="62" y2="62" stroke="rgba(54,76,132,0.35)" strokeWidth="1.5" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={36 + i * 41} x2={36 + i * 41} y1="56" y2="68" stroke="rgba(54,76,132,0.35)" strokeWidth="1.5" />
      ))}
      {tracks.map((t) => (
        <g key={t.y}>
          <line x1="36" x2="364" y1={t.y + 7} y2={t.y + 7} stroke="rgba(54,76,132,0.12)" strokeWidth="2" />
          {t.genes.map((g, i) => (
            <rect key={i} x={g.x} y={t.y} width={g.w} height={14} rx={7} fill={g.c} opacity={0.85} />
          ))}
        </g>
      ))}
      <circle cx={238} cy={142} r={50} fill={`url(#${id}-glow)`} opacity={0.5} />
      <Bubble id={id} x={238} y={142} r={46} />
      <line x1={272} y1={176} x2={300} y2={206} stroke="rgba(255,255,255,0.95)" strokeWidth="7" strokeLinecap="round" />
      <Bubble id={id} x={70} y={222} r={12} />
    </>
  );
}

/** Spam or not: two clusters of messages and the line between them */
function Inbox({ id }: { id: string }) {
  const rand = seeded(19);
  const cluster = (cx: number, cy: number, n: number, spread: number) =>
    Array.from({ length: n }, () => ({ x: cx + (rand() - 0.5) * spread * 2, y: cy + (rand() - 0.5) * spread * 1.4 }));
  const ham = cluster(126, 164, 22, 66);
  const spam = cluster(282, 96, 20, 60);
  return (
    <>
      <Defs id={id} from="#fff1f6" to="#eaf4ff" />
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <path d="M70,232 C160,180 230,120 340,30" fill="none" stroke="rgba(54,76,132,0.45)" strokeWidth="2" strokeDasharray="6 7" />
      {ham.map((p, i) => (
        <circle key={`h${i}`} cx={p.x} cy={p.y} r="5.5" fill="#2b8fe0" opacity={0.78} />
      ))}
      {spam.map((p, i) => (
        <circle key={`s${i}`} cx={p.x} cy={p.y} r="5.5" fill="#e07aa0" opacity={0.78} />
      ))}
      <g transform="translate(300 176)">
        <rect x="-34" y="-23" width="68" height="46" rx="9" fill="#ffffff" stroke="rgba(54,76,132,0.18)" />
        <path d="M-30,-18 L0,4 L30,-18" fill="none" stroke="#e07aa0" strokeWidth="2.4" strokeLinejoin="round" />
      </g>
      <Bubble id={id} x={78} y={64} r={24} />
      <Bubble id={id} x={346} y={226} r={13} />
    </>
  );
}

/** The game: a world of tiles, grown from one seed */
function Arcade({ id }: { id: string }) {
  const cols = 14;
  const rows = 8;
  const size = 24;
  const gap = 3;
  const left = (W - cols * (size + gap) + gap) / 2;
  const top = (H - rows * (size + gap) + gap) / 2;
  const height = (c: number, r: number) =>
    Math.sin(c * 0.55 + 1.3) * 0.9 + Math.cos(r * 0.8 - 0.4) * 0.7 + Math.sin((c + r) * 0.33) * 0.6 + Math.cos(c * 0.21 - r * 0.47) * 0.5;
  const tile = (h: number) => (h < -0.7 ? '#7fb8ee' : h < -0.25 ? '#a9d7f6' : h < 0.05 ? '#f4e3b5' : h < 0.75 ? '#9fd3a5' : h < 1.3 ? '#6faf85' : '#4f8a63');
  return (
    <>
      <Defs id={id} from="#eef9f0" to="#e8f3ff" />
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => (
          <rect key={`${r}-${c}`} x={left + c * (size + gap)} y={top + r * (size + gap)} width={size} height={size} rx={6} fill={tile(height(c, r))} />
        )),
      )}
      <g transform={`translate(${left + 9 * (size + gap) + size / 2} ${top + 3 * (size + gap) + size / 2})`}>
        <circle r="8" fill="#ffffff" stroke="#1746b8" strokeWidth="2.5" />
        <circle r="3" fill="#1746b8" />
      </g>
      <Bubble id={id} x={58} y={44} r={18} />
      <Bubble id={id} x={352} y={224} r={22} />
    </>
  );
}

/** Private work: a dashboard's outline, frosted over */
function Confidential({ id }: { id: string }) {
  return (
    <>
      <Defs id={id} from="#eaf2ff" to="#f3f0ff" />
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={40 + i * 110} y={50} width={96} height={56} rx={12} fill="rgba(255,255,255,0.75)" />
      ))}
      <rect x={40} y={122} width={316} height={92} rx={14} fill="rgba(255,255,255,0.75)" />
      <path d="M60,190 C110,150 150,176 200,150 S290,140 336,132" fill="none" stroke="#2b8fe0" strokeWidth="3" strokeLinecap="round" />
      <Bubble id={id} x={330} y={64} r={22} />
    </>
  );
}

export function ProjectArt({ kind, id, className = '', title }: { kind: ArtKind; id: string; className?: string; title?: string }) {
  const key = `art-${id}`;
  return (
    <svg className={`project-art ${className}`.trim()} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {kind === 'paper' && <Paper id={key} />}
      {kind === 'genome' && <Genome id={key} />}
      {kind === 'inbox' && <Inbox id={key} />}
      {kind === 'arcade' && <Arcade id={key} />}
      {kind === 'confidential' && <Confidential id={key} />}
    </svg>
  );
}
