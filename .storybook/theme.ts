import { create } from '@storybook/theming';

// Storybook's own UI in Halftone's values: dark, grayscale, square. Its type stays the
// readable system font: Storybook is a tool, and tools are for reading.
export default create({
  base: 'dark',
  brandTitle: 'Joyride',
  brandTarget: '_self',
  colorPrimary: '#f2f2f2',
  colorSecondary: '#949494',
  appBg: '#0e0e0e',
  appContentBg: '#0e0e0e',
  appPreviewBg: '#0e0e0e',
  appBorderColor: 'rgba(255, 255, 255, 0.12)',
  appBorderRadius: 0,
  inputBg: '#161616',
  inputBorder: 'rgba(255, 255, 255, 0.3)',
  inputBorderRadius: 0,
  textColor: '#f2f2f2',
  textMutedColor: 'rgba(242, 242, 242, 0.62)',
  barBg: '#0e0e0e',
  barTextColor: 'rgba(242, 242, 242, 0.62)',
  barSelectedColor: '#f2f2f2',
});
