/** the three prototypes (kept out of the client components so the server-rendered index can read it) */
export const PROTOTYPES = [
  { id: 'a', name: 'One living background' },
  { id: 'b', name: 'Scenes' },
  { id: 'c', name: 'Hero spectacle' },
] as const;

export type PrototypeId = (typeof PROTOTYPES)[number]['id'];
