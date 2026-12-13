import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { TextField } from './TextField';
import { useState } from 'react';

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

/** Things inside the outline: a currency, a unit, a path. */
export const PrefixAndSuffix: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 20 }}>
      <TextField label="Amount" prefix="$" inputMode="decimal" placeholder="0.00" />
      <TextField label="Savings rate" suffix="%" inputMode="decimal" defaultValue="25" />
      <TextField label="Slug" prefix="/" defaultValue="miami-vice-fever-dream" mono />
    </div>
  ),
};

/** A search icon, and a clear button while there's text. */
export const Search: Story = {
  render: () => {
    const [q, setQ] = useState('blue bottle');
    return <TextField label="Search transactions" type="search" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} />;
  },
};

/** A reveal toggle, so people can check what they typed. */
export const Password: Story = { args: { label: 'Password', type: 'password', placeholder: undefined, defaultValue: 'safelight' } };

/** A title field: wraps, grows, never breaks onto a new paragraph. With a character count. */
export const TitleField: Story = {
  render: () => (
    <TextField label="Title" multiline singleLine maxLength={120} showCount defaultValue="Indexing six thousand film scans on a Raspberry Pi" />
  ),
};

/** Grows with its content instead of scrolling. */
export const AutoGrow: Story = {
  render: () => <TextField label="Excerpt" multiline autoGrow rows={2} hint="Shown in link previews." />,
};

/** Code and raw HTML, in the monospace face. */
export const Mono: Story = {
  render: () => <TextField label="HTML" multiline mono rows={4} defaultValue={'<p>Shot on Portra 400.</p>'} />,
};

/** Small, for table cells and toolbars. */
export const Small: Story = { args: { size: 'small', label: 'Last 4', inputMode: 'numeric', maxLength: 4, placeholder: undefined } };
