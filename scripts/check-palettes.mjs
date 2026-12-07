// Checks that text stays readable over every background palette:
//   - the aurora behind the greeting, under charcoal (--ink) and the soft grey (--ink-soft);
//   - the deep blue contact card, under white;
//   - the lab's old dark chapters, under white, including every in-between colour while one fades
//     into the next.
// Run with: node --no-warnings scripts/check-palettes.mjs   (Node 22.18+ reads the .ts files directly)
import { AURORA, CHAPTERS, DEEP } from '../lib/palettes.ts';
import { luminance, mixPalettes } from '../lib/color.ts';

const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

let failed = false;
const check = (name, colours, text, min) => {
  const worst = colours.reduce((w, hex) => Math.min(w, ratio(hex, text)), Infinity);
  const ok = worst >= min;
  if (!ok) failed = true;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(28)} ${text} lowest ${worst.toFixed(2)}:1 (needs ${min})`);
};

check('aurora / ink', AURORA, '#494949', 4.5);
check('aurora / ink-soft', AURORA, '#596171', 4.5);
check('aurora / rotating word', AURORA, '#1A6FD0', 3); // large, bold text
check('deep card / white', DEEP, '#FFFFFF', 4.5);

const fades = [];
CHAPTERS.forEach((chapter, i) => {
  const next = CHAPTERS[i + 1];
  for (let step = 0; step <= (next ? 40 : 0); step++) fades.push(...(next ? mixPalettes(chapter.colors, next.colors, step / 40) : chapter.colors));
});
check('lab chapters / white', fades, '#FFFFFF', 4.5);

if (failed) {
  console.error('\nA palette is too close to its text colour.');
  process.exit(1);
}
