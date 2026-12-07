'use client';

import { VantaHero } from '@/components/backgrounds/VantaHero';
import { VANTA_FX_IDS, type VantaFx } from '@/components/backgrounds/vantaFx';
import { useLabParam } from '@/components/lab/useLabParam';
import { Page } from './Page';

/** C: a Vanta effect behind the greeting, then a still page */
export function PrototypeC() {
  const [fx] = useLabParam<VantaFx>('fx', 'fog', VANTA_FX_IDS);
  return <Page id="c" className="quiet" heroBackground={<VantaHero fx={fx} />} />;
}
