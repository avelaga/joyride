import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Shop merch' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['secondary', 'primary'] },
    size: { control: 'inline-radio', options: ['default', 'large'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'One button for every call to action. **At most one primary per view**: the system has no accent colour, so the primary action stands out by contrast alone. Labels are plain verbs and nouns in the page\'s own voice; the Say hi button says `HELLO`.',
      },
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Secondary: Story = { args: { children: 'Read the write-up' } };

export const Primary: Story = { args: { variant: 'primary' } };

/** `external` opens a new tab and adds ↗︎; screen readers hear "opens in a new tab". */
export const External: Story = {
  args: { href: 'https://github.com/avelaga/joyride', external: true, children: 'View on GitHub' },
};

/** For the single action a page exists for. */
export const Large: Story = { args: { variant: 'primary', size: 'large', children: 'HELLO' } };

/** V2's sending pink while the action runs. Pair it with the large size: white on pink passes contrast only at 16px. */
export const Pending: Story = { args: { variant: 'primary', size: 'large', pending: true, children: 'sending...' } };

export const Disabled: Story = { args: { disabled: true, children: 'Sold out' } };

const states = [
  { name: 'Rest', props: {} },
  { name: 'Hover', props: { className: 'state-hover' } },
  { name: 'Pressed', props: { className: 'state-pressed' } },
  { name: 'Focus', props: { className: 'state-focus' } },
  { name: 'Disabled', props: { disabled: true } },
  { name: 'Pending', props: { pending: true } },
] as const;

/**
 * Every state, side by side. Hover fades in over 0.7s. Pressed is instant and fades back on
 * release, and in both variants it dims the label. Focus is the one solid line. Disabled and
 * pending buttons ignore hover and press.
 */
export const States: Story = {
  parameters: {
    pseudo: { hover: ['.state-hover'], active: ['.state-pressed'], focusVisible: ['.state-focus'] },
    a11y: { disable: true },
  },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'auto repeat(6, auto)', gap: '20px 24px', alignItems: 'center', justifyContent: 'start' }}>
      <span />
      {states.map((s) => (
        <span key={s.name} className="jr-label">
          {s.name}
        </span>
      ))}
      {(['secondary', 'primary'] as const).map((variant) => (
        <div key={variant} style={{ display: 'contents' }}>
          <span className="jr-label">{variant}</span>
          {states.map((s) => (
            <div key={s.name}>
              <Button variant={variant} {...s.props}>
                {s.name === 'Pending' ? 'sending...' : 'Shop merch'}
              </Button>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
};

/** One primary among secondaries. */
export const InContext: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      <Button variant="primary">Add to cart</Button>
      <Button>Size guide</Button>
      <Button href="https://github.com/avelaga/pebble" external>
        View on GitHub
      </Button>
    </div>
  ),
};
