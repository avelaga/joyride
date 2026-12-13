import type { Decorator, Preview } from '@storybook/react';
import '../src/styles/index.css';
import './preview.css';
import theme from './theme';

// Puts the toolbar's mode on <html>, the way a project would, so every story and docs page
// renders in it. Each story is still checked in both modes as it's built.
const withMode: Decorator = (Story, context) => {
  document.documentElement.setAttribute('data-jr-mode', context.globals.mode ?? 'dark');
  return Story();
};

const preview: Preview = {
  globalTypes: {
    mode: {
      description: 'Halftone mode',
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
  },
  initialGlobals: { mode: 'dark' },
  decorators: [withMode],
  parameters: {
    layout: 'padded',
    // The page colour comes from the mode, not Storybook's backgrounds
    backgrounds: { disable: true },
    controls: { expanded: true, sort: 'requiredFirst' },
    docs: { theme },
    options: {
      storySort: {
        order: ['Showcase', 'Foundations', ['Colour', 'Type', 'Space', 'Line', 'Motion', 'Layers', 'Icons'], 'Components'],
      },
    },
  },
  tags: ['autodocs'],
};

export default preview;
