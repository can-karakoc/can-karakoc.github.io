#!/usr/bin/env node
/**
 * Copies React Bits components (https://reactbits.dev, by David Haz) into components/bits/<Name>/,
 * in the TypeScript + plain CSS flavour, straight from the project's public registry, so the site
 * needs no shadcn setup.
 *
 *   node scripts/add-bits.mjs Grainient SplitText ...
 *
 * Licence: MIT + Commons Clause. The components can be used as part of this site, but not sold or
 * redistributed on their own (see components/bits/LICENSE.md).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const REGISTRY = 'https://raw.githubusercontent.com/DavidHDev/react-bits/main/public/r';
const names = process.argv.slice(2);
if (!names.length) {
  console.error('Usage: node scripts/add-bits.mjs <Component> [...]');
  process.exit(1);
}

for (const name of names) {
  const res = await fetch(`${REGISTRY}/${name}-TS-CSS.json`);
  if (!res.ok) {
    console.error(`x ${name}: ${res.status}`);
    process.exitCode = 1;
    continue;
  }
  const item = await res.json();
  const dir = path.join('components', 'bits', name);
  await mkdir(dir, { recursive: true });
  const note = `React Bits "${item.title}" (https://reactbits.dev), (c) David Haz, MIT + Commons Clause. Copied by scripts/add-bits.mjs.`;
  for (const f of item.files) {
    const file = path.join(dir, path.basename(f.path));
    let body = f.content;
    if (file.endsWith('.css')) body = `/* ${note} */\n${body}`;
    else if (/^\s*['"]use client['"];?/.test(body)) body = body.replace(/^\s*(['"]use client['"];?)[ \t]*\n?/, `$1\n// ${note}\n`);
    else body = `// ${note}\n${body}`;
    await writeFile(file, body);
  }
  const deps = item.dependencies?.length ? `  needs: ${item.dependencies.join(', ')}` : '';
  const reg = item.registryDependencies?.length ? `  registry: ${item.registryDependencies.join(', ')}` : '';
  console.log(`ok ${name}${deps}${reg}`);
}
