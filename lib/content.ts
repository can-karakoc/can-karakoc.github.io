import { projects, type Project } from './projectsData';

/** Everything the pages say, in one place, so the three prototypes share the same words. */

export const greeting = 'Hello, I’m Can';

/** one line about the work, from the current site */
export const intro =
  'Product engineer building human-centered software. I research, design, and ship products end-to-end: frontend, backend, and ML.';

/** the line under the greeting, from the current site, with its rotating last word */
export const heroLine = {
  lines: ['I craft interactive', 'digital experiences'],
  lead: 'that are',
  words: ['purposeful.', 'engaging.', 'human-centered.'],
};

/** the two short lines the earlier prototypes used under the greeting */
export const tagline = ['Machine learning', 'meets biology'];

/** the wordmark next to the orb, as on the current nav (first name only) */
export const wordmark = 'can';

/**
 * The about paragraph in pieces, so the page can mark what matters in it: the studies, the school,
 * the field, the meeting point, and the three kinds of tools (each a link to the project it names).
 */
export type AboutPiece =
  | string
  | { text: string; kind: 'mark' | 'gold' | 'leaf' | 'wave' }
  | { text: string; kind: 'project'; href: string; image: string };

export const aboutPieces: AboutPiece[] = [
  'I studied ',
  { text: 'computer science and data science', kind: 'mark' },
  ' at ',
  { text: 'UC Berkeley', kind: 'gold' },
  ', with an emphasis in computational methods in ',
  { text: 'molecular and genomic biology', kind: 'leaf' },
  '. Now I build tools where ',
  { text: 'machine learning meets biology', kind: 'wave' },
  ': ',
  { text: 'protein viewers', kind: 'project', href: '/projects/protein-explorer', image: '/protein-interaction-explorer.png' },
  ', ',
  { text: 'embedding search', kind: 'project', href: '/projects/embedding-search', image: '/protein-embedding-workbench.png' },
  ', ',
  { text: 'data pipelines', kind: 'project', href: '/projects/gtm-engine', image: '/gtm-overview.png' },
  '.',
];

/**
 * About, as a scroll story: three chapters, each a picture that holds still beside the words while
 * they scroll past (the Berkeley card, the glass helix, the design marks), the words of each beat
 * fading in and out as they pass the middle of the screen.
 */
export interface StoryLink {
  label: string;
  href: string;
  /** another site: opens in a new tab */
  external?: boolean;
}

export interface StoryBeat {
  title: string;
  text: string;
  links?: StoryLink[];
}

export interface StoryChapter {
  id: 'education' | 'interests' | 'design';
  label: string;
  beats: StoryBeat[];
}

export const aboutStory: StoryChapter[] = [
  {
    id: 'education',
    label: 'Education',
    beats: [
      {
        title: 'UC Berkeley, Class of 2025.',
        text: 'Computer science and data science, with biology in the mix: an emphasis in computational methods in molecular and genomic biology.',
      },
    ],
  },
  {
    id: 'interests',
    label: 'What I’m interested in',
    beats: [
      {
        title: 'Machine learning × biology.',
        text: 'Using machine learning and statistical modeling to explore complex biological systems, and building tools for researchers end to end.',
      },
    ],
  },
  {
    id: 'design',
    label: 'Product design',
    beats: [
      {
        title: 'Human-centered design.',
        text: 'Design consultant at Berkeley Innovation, UC Berkeley’s first student-run design consultancy (2023–24), redesigning products for real clients like Playbook and Marketwake.',
        links: [{ label: 'Berkeley Innovation', href: 'https://www.berkeleyinnovation.org', external: true }],
      },
    ],
  },
];

/** the photo held with the Berkeley card: graduation day (as it was taken, location data left out) */
export const gradPhoto = {
  src: '/photos/web/grad-garden.webp',
  alt: 'Can’s mom kissing his cheek under the trees on graduation day, his stole reading Berkeley, Class of 2025',
};

/** the design chapter's carousel: how I design, one card each */
export const manifesto = [
  {
    id: 'product',
    title: 'Product-focused',
    text: 'My designs aim to solve real problems, creating interfaces that streamline complexity while aligning with business goals.',
    icon: '/PRODUCT.svg',
    tone: '#BE185D',
  },
  {
    id: 'research',
    title: 'Research-driven',
    text: 'I prioritize understanding users and their needs, using research and data to inform design decisions that simplify complex processes.',
    icon: '/RESEARCH.svg',
    tone: '#0E7490',
  },
  {
    id: 'user',
    title: 'User-centric',
    text: 'I focus on outcomes, ensuring that each design decision leads to actionable, effective solutions that enhance usability and satisfaction.',
    icon: '/USER.svg',
    tone: '#2F7A4A',
  },
];

/**
 * Hobbies and interests, as a deck of film photos with huge words around it (one in full
 * charcoal): the words stay while the photos of one hobby go by, and change with the hobby. Each
 * word stays short, so a pair always fits beside the deck; an empty word leaves its corner empty.
 */
export interface HobbySlide {
  /** top left, top right, bottom left, bottom right */
  words: [string, string, string, string];
  /** which of the four words is in full charcoal */
  ink: 0 | 1 | 2 | 3;
  image: string;
  alt: string;
  /** where the photo is cropped to, for the deck's tall cards */
  focus?: string;
  name: string;
  role: string;
}

/** what the film photos share: their words and their name */
const film: Pick<HobbySlide, 'words' | 'ink' | 'name'> = { words: ['Shooting', '', 'On', 'Film'], ink: 3, name: 'Photography' };

export const hobbySlides: HobbySlide[] = [
  {
    ...film,
    image: '/photos/web/parthenon-print.webp',
    alt: 'Columns of the Parthenon against a blue sky',
    focus: '38% 50%',
    role: 'The Parthenon, on film',
  },
  {
    ...film,
    image: '/photos/web/london-print.webp',
    alt: 'The dome of St Paul’s Cathedral in London through bare branches',
    focus: '42% 50%',
    role: 'St Paul’s, London, on film',
  },
  {
    ...film,
    image: '/photos/web/istanbul1-print.webp',
    alt: 'The Galata Tower above the waterfront in Istanbul, under big white clouds',
    focus: '30% 50%',
    role: 'Galata from the water, Istanbul',
  },
  {
    ...film,
    image: '/photos/web/beach-print.webp',
    alt: 'Waves rolling onto a white-sand beach below a wooded point',
    focus: '46% 50%',
    role: 'A white-sand beach, on film',
  },
  {
    ...film,
    image: '/photos/web/coast1-print.webp',
    alt: 'Granite rocks and red ice plant along a blue coastline',
    focus: '68% 50%',
    role: 'Rocks and ice plant on the coast',
  },
  {
    words: ['Hiking', 'And', 'Time', 'Outside'],
    ink: 3,
    image: '/photos/web/coast2-print.webp',
    alt: 'A cypress tree over a rocky shore',
    focus: '50% 50%',
    name: 'The outdoors',
    role: 'A cypress over the shore, on film',
  },
  {
    words: ['From', 'Istanbul', 'To', 'Athens'],
    ink: 1,
    image: '/photos/web/istanbul2-print.webp',
    alt: 'Ferries on the water in Istanbul',
    focus: '55% 50%',
    name: 'Travel',
    role: 'Ferries in Istanbul, on film',
  },
];

export const about = {
  text: aboutPieces.map((p) => (typeof p === 'string' ? p : p.text)).join(''),
  /** the degree, for the card in UC Berkeley's colours beside the paragraph */
  degree: {
    school: 'University of California, Berkeley',
    short: 'UC Berkeley',
    title: 'B.A. Computer Science & Data Science',
    year: '2025',
    focus: 'Machine learning & computational biology',
    emphasis: 'Computational methods in molecular and genomic biology',
  },
  /** the same, as a plain list (the lab's prototypes) */
  facts: [
    { label: 'Studied', value: 'UC Berkeley, B.A. Computer Science & Data Science' },
    { label: 'Focus', value: 'Machine learning & computational biology' },
  ],
  tools: ['Python', 'TypeScript', 'React', 'Next.js', 'FastAPI', 'PostgreSQL', 'BioPython', 'Mol*', 'scikit-learn', 'pandas', 'Three.js', 'Docker'],
};

export const contact = {
  email: 'cankarakoc@berkeley.edu',
  resume: '/Can-Karakoc-Resume.pdf',
  links: [
    { label: 'GitHub', href: 'https://github.com/can-karakoc' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/can-karakoc' },
  ],
};

export interface WorkItem {
  id: string;
  title: string;
  kind: string;
  year: string;
  image?: string;
  /** the drawn cover, for projects without a screenshot */
  art?: Project['mockup'];
  /** the live project, when there is a public one */
  href?: string;
  /** its page on this site */
  page: string;
  description: string;
  /** the description's first sentence, for the list */
  summary: string;
  tech: string[];
}

const yearOf = (p: Project) => (p.timeline?.match(/\d{4}/g) ?? ['']).slice(-1)[0];
const hrefOf = (p: Project) => (p.link && p.link !== '#' ? p.link : undefined);

const toItem = (p: Project): WorkItem => ({
  id: p.id,
  title: p.title,
  kind: p.category.replace(/\b\w/g, (c, i) => (i === 0 ? c : c.toLowerCase())),
  year: yearOf(p),
  image: p.screenshot,
  art: p.mockup,
  href: hrefOf(p),
  page: `/projects/${p.id}`,
  description: p.description,
  summary: p.description.split(/(?<=\.)\s/)[0],
  tech: p.details?.tech ?? [],
});

/** the three with screenshots lead; the other four follow as a list */
export const featured: WorkItem[] = projects.filter((p) => p.screenshot).map(toItem);
export const more: WorkItem[] = projects.filter((p) => !p.screenshot).map(toItem);
/** everything, featured first, for the numbered list */
export const allWork: WorkItem[] = [...featured, ...more];

/** the palette, from the Lucid Carnival board */
export const palette = {
  navy: '#040D1E',
  deep: '#1A3C09',
  green: '#0D7520',
  teal: '#2FBBAA',
  sky: '#63B1F4',
  peri: '#94A3FC',
  white: '#FFFFFF',
};
