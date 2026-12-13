// Copies abhi.work's font files into .storybook/public/fonts for local Storybook.
// They're licensed to the site, so they're gitignored and never published with the package.
// Usage: npm run fonts [-- path/to/abhi.work/public/fonts]

import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = process.argv[2] ?? join(root, '../portfolio/public/fonts');
const to = join(root, '.storybook/public/fonts');
const files = [
  'NimbusSanL-BolIta.woff2',
  'NimbusSanL-Bol.woff2',
  'NimbusSanL-Reg.woff2',
  'Berthold-Akzidenz-Grotesk-BE-Li.woff2',
  'Basteleur-Moonlight.woff2',
];

if (!existsSync(from)) {
  console.warn(`fonts: ${from} not found. Storybook will use the fallback fonts.`);
  process.exit(0);
}
mkdirSync(to, { recursive: true });
let copied = 0;
for (const f of files) {
  if (existsSync(join(from, f))) {
    copyFileSync(join(from, f), join(to, f));
    copied++;
  } else {
    console.warn(`fonts: ${f} missing in ${from}`);
  }
}
console.log(`fonts: copied ${copied} of ${files.length} into .storybook/public/fonts`);
