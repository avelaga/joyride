import type { Meta, StoryObj } from '@storybook/react';
import { Kbd } from './Kbd';

const meta = {
  title: 'Components/Kbd',
  component: Kbd,
  args: { children: 'J' },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Combination: Story = { args: { keys: ['Shift', 'K'], children: undefined } };

/** A photo viewer's shortcuts, as in Spool. */
export const ShortcutList: Story = {
  render: () => (
    <dl style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '10px 24px', margin: 0, alignItems: 'center' }}>
      {[
        [['←'], ['→'], 'Previous and next photo'],
        [['J'], ['K'], 'Next and previous, one hand'],
        [['I'], null, 'Show or hide the caption'],
        [['Esc'], null, 'Close the viewer'],
      ].map(([a, b, what]) => (
        <div key={what as string} style={{ display: 'contents' }}>
          <dt style={{ display: 'flex', gap: 4 }}>
            <Kbd>{(a as string[])[0]}</Kbd>
            {b && <Kbd>{(b as string[])[0]}</Kbd>}
          </dt>
          <dd style={{ margin: 0, color: 'var(--jr-color-text-muted)' }}>{what as string}</dd>
        </div>
      ))}
    </dl>
  ),
};
