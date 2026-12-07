/**
 * Gradient palettes for the moving backgrounds, built from the Lucid Carnival colours but held dark:
 * every stop keeps white text at 4.5:1 or better (checked by scripts/check-palettes.mjs), so the
 * words never depend on where the colour happens to drift. Five stops each, from the navy base up
 * to the brightest note.
 */
export const DUSK = ['#040D1E', '#08173A', '#16296A', '#2E3F96', '#5562C0']; // navy into periwinkle: the greeting
export const LAGOON = ['#040D1E', '#04201F', '#0A3E3E', '#125F5A', '#1E7B74']; // teal: the work
export const MOSS = ['#040D1E', '#0A2010', '#123A14', '#145A26', '#2A7A55']; // the two greens: about
export const LILAC = ['#040D1E', '#0F1A45', '#26338A', '#4A57B8', '#3F6AA8']; // periwinkle and sky: contact

export const CHAPTERS = [
  { id: 'top', colors: DUSK },
  { id: 'work', colors: LAGOON },
  { id: 'about', colors: MOSS },
  { id: 'contact', colors: LILAC },
];

/** the fog behind the greeting on the home page, in the greeting's palette (DUSK), with a hint of the teal that follows */
export const FOG = {
  baseColor: 0x040d1e,
  lowlightColor: 0x0b3f44,
  midtoneColor: 0x2e3f96,
  highlightColor: 0x5562c0,
};

/* ---------------------------------------------------------------------------
   The current site's look: the aurora behind the greeting, and the deep blue
   of the orb for the contact card.
   --------------------------------------------------------------------------- */

/**
 * pastel cyan, green, cobalt and teal glows on near-white, after the current site's aurora, a shade
 * deeper than the original so the colour reads (the ink stays above 6:1 on every stop)
 */
export const AURORA = ['#F8FBFF', '#AEDDF9', '#DCEBFF', '#BFE6CB', '#D3E4FA', '#B7C9F3', '#AEDCEA'];

/** the orb's deep blues, for the contact card; white text stays at 4.5:1 or better on every stop */
export const DEEP = ['#0F2F7A', '#1746B8', '#1A55C9', '#1B5ED0', '#2163C9'];
