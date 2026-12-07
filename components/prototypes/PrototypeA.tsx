'use client';

import { LivingBackground } from '@/components/backgrounds/LivingBackground';
import { CHAPTERS } from '@/lib/palettes';
import { Page } from './Page';

/** A: one grainy gradient behind everything, its palette moving from section to section */
export function PrototypeA() {
  return <Page id="a" background={<LivingBackground chapters={CHAPTERS} />} />;
}
