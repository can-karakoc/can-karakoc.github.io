'use client';

import Grainient from '@/components/bits/Grainient/Grainient';
import Dither from '@/components/bits/Dither/Dither';
import Iridescence from '@/components/bits/Iridescence/Iridescence';
import SoftAurora from '@/components/bits/SoftAurora/SoftAurora';
import { Scenes, type Scene } from '@/components/backgrounds/Scenes';
import { DUSK } from '@/lib/palettes';
import { Page } from './Page';

/** one scene per section: the greeting's gradient, dithered waves for the work, a sheen for about, an aurora to close */
const SCENES: Scene[] = [
  {
    id: 'top',
    render: () => (
      <Grainient colors={DUSK} angle={62} speed={0.45} flow={0.7} silk={0.25} grainAmount={0.07} stir={0.55} clickSwirl={false} />
    ),
  },
  {
    id: 'work',
    render: () => (
      <Dither
        waveColor="#25A090"
        backgroundColor="#040D1E"
        colorNum={4}
        pixelSize={3}
        waveSpeed={0.02}
        waveFrequency={2.2}
        waveAmplitude={0.3}
        brightness={-0.04}
        contrast={0.9}
        mouseEffect="ripple"
        mouseStrength={0.6}
        clickRipple={false}
      />
    ),
  },
  {
    id: 'about',
    render: () => (
      <Iridescence
        color="#5FA88E"
        speed={0.45}
        amplitude={0.06}
        brightness={0.85}
        saturation={0.8}
        sheen={0.2}
        stir={0.35}
        opacity={0.55}
        clickSwirl={false}
      />
    ),
  },
  {
    id: 'contact',
    render: () => (
      <SoftAurora color1="#94A3FC" color2="#2FBBAA" brightness={0.8} speed={0.4} mouseInfluence={0.15} clickPulse={false} opacity={0.9} />
    ),
  },
];

/** B: a scene per section, each fading in over the last; the work opens as an accordion */
export function PrototypeB() {
  return <Page id="b" background={<Scenes scenes={SCENES} />} accordion float />;
}
