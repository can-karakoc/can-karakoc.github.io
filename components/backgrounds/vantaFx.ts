/** the Vanta effects prototype C can show (all three render correctly on three.js r134) */
export const VANTA_FX = [
  { id: 'fog', label: 'Fog' },
  { id: 'clouds2', label: 'Clouds' },
  { id: 'halo', label: 'Halo' },
] as const;

export type VantaFx = (typeof VANTA_FX)[number]['id'];

export const VANTA_FX_IDS = VANTA_FX.map((fx) => fx.id) as readonly VantaFx[];
