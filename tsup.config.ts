import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: { index: 'src/index.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    clean: true,
    sourcemap: true,
    external: ['react', 'react-dom', 'react/jsx-runtime'],
    // Marks the bundle as client components, so Next.js server components can import
    // it: Button passes an onClick handler, which a server component can't render.
    banner: { js: "'use client';" },
  },
  {
    entry: { styles: 'src/styles/index.css', tokens: 'src/styles/tokens.css' },
    clean: false,
  },
]);
