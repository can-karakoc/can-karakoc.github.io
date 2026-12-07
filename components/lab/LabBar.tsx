'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { VANTA_FX, VANTA_FX_IDS, type VantaFx } from '@/components/backgrounds/vantaFx';
import { PROTOTYPES, type PrototypeId } from './prototypes';
import { TYPES, useLabParam, useLabSearch, type TypeChoice } from './useLabParam';
import './lab.css';

/**
 * The lab's controls, bottom left: switch between the three prototypes, try the serif display face,
 * and on C pick the Vanta effect. The choices live in the address, so the links carry them along.
 */
export function LabBar({ current }: { current: PrototypeId }) {
  const [type, setType] = useLabParam<TypeChoice>('type', 'grotesk', TYPES);
  const [fx, setFx] = useLabParam<VantaFx>('fx', 'fog', VANTA_FX_IDS);
  const search = useLabSearch();

  useEffect(() => {
    const html = document.documentElement;
    if (type === 'serif') html.dataset.type = 'serif';
    else delete html.dataset.type;
    // the faces have different widths, so the scroll positions need measuring again
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, [type]);

  return (
    <aside className="lab" aria-label="Prototype controls">
      <div className="lab-group" role="group" aria-label="Prototype">
        <Link href={`/lab${search}`} className="lab-btn lab-btn--home" title="All three">
          Lab
        </Link>
        {PROTOTYPES.map((p) => (
          <Link
            key={p.id}
            href={`/lab/${p.id}${search}`}
            className="lab-btn"
            aria-current={p.id === current ? 'page' : undefined}
            title={p.name}
          >
            {p.id.toUpperCase()}
          </Link>
        ))}
      </div>
      <div className="lab-group" role="group" aria-label="Display face">
        <button type="button" className="lab-btn lab-face" aria-pressed={type === 'grotesk'} onClick={() => setType('grotesk')} title="Funnel Display">
          Aa
        </button>
        <button type="button" className="lab-btn lab-face lab-face--serif" aria-pressed={type === 'serif'} onClick={() => setType('serif')} title="Young Serif">
          Aa
        </button>
      </div>
      {current === 'c' && (
        <div className="lab-group" role="group" aria-label="Vanta effect">
          {VANTA_FX.map((item) => (
            <button key={item.id} type="button" className="lab-btn" aria-pressed={fx === item.id} onClick={() => setFx(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}
