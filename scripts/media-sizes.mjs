// Writes lib/media.ts: the width and height of every image in public/, read from the files' own
// headers, so next/image can lay each one out before it loads and serve it at the width it is shown.
// Run with: node scripts/media-sizes.mjs   (after adding, replacing or removing an image in public/)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url));
const OUT = fileURLToPath(new URL('../lib/media.ts', import.meta.url));
const KINDS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

/** a PNG's, JPEG's or WebP's width and height, from its header */
function sizeOf(buf, ext) {
  if (ext === '.png') return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  if (ext === '.webp') {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
    if (chunk === 'VP8L') {
      const bits = buf.readUInt32LE(21);
      return [1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff)];
    }
    if (chunk === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    // walk the markers to the first start-of-frame, which holds the height and then the width
    for (let i = 2; i + 9 < buf.length; ) {
      if (buf[i] !== 0xff) {
        i += 1;
        continue;
      }
      const marker = buf[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  throw new Error('no size found');
}

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return walk(path);
    return KINDS.has(extname(entry.name).toLowerCase()) ? [path] : [];
  });

const rows = walk(PUBLIC)
  .map((file) => {
    const [width, height] = sizeOf(readFileSync(file), extname(file).toLowerCase());
    return [`/${relative(PUBLIC, file).split(sep).join('/')}`, width, height];
  })
  .sort(([a], [b]) => (a < b ? -1 : 1));

writeFileSync(
  OUT,
  `// Written by scripts/media-sizes.mjs: run \`node scripts/media-sizes.mjs\` after adding, replacing or
// removing an image in public/. lib/images.ts reads it.

/** the width and height of each image in public/, by its address on the site */
export const MEDIA: Record<string, readonly [number, number]> = {
${rows.map(([src, w, h]) => `  '${src}': [${w}, ${h}],`).join('\n')}
};
`,
);
console.log(`lib/media.ts: ${rows.length} images`);
