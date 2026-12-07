import type { Metadata } from 'next';
import { AboutTextLab } from '@/components/lab/AboutTextLab';

export const metadata: Metadata = { title: 'About text · Redesign lab', robots: { index: false } };

/** four live directions for the About paragraph, to choose from before it changes on the home page */
export default function Page() {
  return <AboutTextLab />;
}
