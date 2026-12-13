import { defineConfig } from 'tsup';

export default defineConfig([
  {
    // The core, plus two optional add-ons with their own entry points, so a project that
    // never imports joyride/charts or joyride/editor never needs Recharts or Tiptap.
    entry: { index: 'src/index.ts', charts: 'src/charts/index.ts', editor: 'src/editor/index.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    clean: true,
    sourcemap: true,
    // Dependencies and peers stay external: Radix, Recharts and Tiptap load from the project.
    external: ['react', 'react-dom', 'react/jsx-runtime', /^@radix-ui\//, 'recharts', /^@tiptap\//],
    // Marks the bundle as client components, so Next.js server components can import
    // it: Button passes an onClick handler, which a server component can't render.
    banner: { js: "'use client';" },
  },
  {
    entry: { styles: 'src/styles/index.css', tokens: 'src/styles/tokens.css' },
    clean: false,
  },
]);
