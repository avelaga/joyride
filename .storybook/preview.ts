import type { Decorator, Preview } from '@storybook/react';
import '../src/styles/index.css';
import './preview.css';
import theme from './theme';

// Puts the toolbar's theme, mode and density on <html>, the way a project would, so every
// story and docs page (and every overlay portalled to <body>) renders in them.
const withAppearance: Decorator = (Story, context) => {
  const root = document.documentElement;
  const { theme: jrTheme = 'halftone', mode = 'dark', density = 'default' } = context.globals;
  if (jrTheme === 'halftone') root.removeAttribute('data-jr-theme');
  else root.setAttribute('data-jr-theme', jrTheme);
  root.setAttribute('data-jr-mode', mode);
  if (density === 'default') root.removeAttribute('data-jr-density');
  else root.setAttribute('data-jr-density', density);
  return Story();
};

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Theme: one per project',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'halftone', title: 'Halftone (abhi.work)' },
          { value: 'spool', title: 'Spool' },
          { value: 'pebble', title: 'Pebble' },
          { value: 'dime', title: 'Dime' },
        ],
        dynamicTitle: true,
      },
    },
    mode: {
      description: 'Dark or light mode',
      toolbar: {
        title: 'Mode',
        icon: 'contrast',
        items: [
          { value: 'dark', title: 'Dark' },
          { value: 'light', title: 'Light' },
          { value: 'auto', title: 'Auto (system)' },
        ],
        dynamicTitle: true,
      },
    },
    density: {
      description: 'Density',
      toolbar: {
        title: 'Density',
        icon: 'component',
        items: [
          { value: 'default', title: 'Default' },
          { value: 'compact', title: 'Compact' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'halftone', mode: 'dark', density: 'default' },
  decorators: [withAppearance],
  parameters: {
    layout: 'padded',
    // The page colour comes from the theme and mode, not Storybook's backgrounds
    backgrounds: { disable: true },
    controls: { expanded: true, sort: 'requiredFirst' },
    docs: { theme },
    options: {
      storySort: {
        order: [
          'Showcase',
          'Foundations',
          ['Themes', 'Colour', 'Type', 'Space', 'Line', 'Motion', 'Layers', 'Icons'],
          'Components',
          'Charts',
          'Editor',
        ],
      },
    },
  },
  tags: ['autodocs'],
};

export default preview;
