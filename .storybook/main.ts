import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  // pseudo-states: shows :hover, :active and :focus-visible without a pointer
  addons: ['@storybook/addon-essentials', '@storybook/addon-a11y', 'storybook-addon-pseudo-states'],
  framework: { name: '@storybook/react-vite', options: {} },
  // Fonts copied from abhi.work by `npm run fonts` (gitignored: they're licensed to the site)
  staticDirs: ['./public'],
  typescript: {
    // Reads each prop's JSDoc into the docs tables, through forwardRef and union props
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
      propFilter: (prop) => !prop.parent || !/node_modules/.test(prop.parent.fileName),
    },
  },
  docs: { defaultName: 'Docs' },
};

export default config;
