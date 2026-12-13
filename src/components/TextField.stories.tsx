import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { TextField } from './TextField';

const meta: Meta<typeof TextField> = {
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Email', type: 'email', placeholder: 'you@example.com' },
  decorators: [(Story) => <div style={{ maxWidth: 460 }}>{Story()}</div>],
  parameters: {
    docs: {
      description: {
        component:
          'Added in 1.0: abhi.work V3 has no form. Built from the rule that every box on the site is drawn with the same dotted line. Hover brightens the line, focus adds the solid ring, and an error turns the line solid. There is no red, so the message must say what is wrong and how to fix it.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof TextField>;

export const Default: Story = {};

export const WithHint: Story = { args: { hint: 'Only used to reply.' } };

export const Error: Story = {
  args: { defaultValue: 'abhi@', error: 'That address is missing its domain, like gmail.com.' },
};

export const Multiline: Story = {
  render: () => (
    <TextField label="Message" multiline rows={4} placeholder="What are you making?" hint="A sentence or two is plenty." />
  ),
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'abhi@abhi.work' } };

export const InAForm: Story = {
  render: () => (
    <form onSubmit={(e) => e.preventDefault()} style={{ display: 'grid', gap: 20 }}>
      <TextField label="Email" type="email" />
      <TextField label="Message" multiline rows={4} />
      <div>
        <Button type="submit" variant="primary">
          Send
        </Button>
      </div>
    </form>
  ),
};
