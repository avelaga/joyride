import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { TagInput, type TagInputProps } from './TagInput';

const meta = {
  title: 'Components/TagInput',
  component: TagInput,
  args: { label: 'Tags', value: [], onChange: () => {} },
  decorators: [(Story) => <div style={{ maxWidth: 460, minHeight: 260 }}>{Story()}</div>],
} satisfies Meta<typeof TagInput>;

export default meta;
type Story = StoryObj<typeof meta>;

function Live(props: Partial<TagInputProps> & { initial?: string[] }) {
  const { initial = [], ...rest } = props;
  const [tags, setTags] = useState(initial);
  return <TagInput label="Tags" {...rest} value={tags} onChange={setTags} />;
}

/** Pebble's post tags. Type and press Enter or a comma; paste "design, systems, react" to add three. */
export const Default: Story = {
  render: () => <Live initial={['design', 'systems']} placeholder="Add a tag" hint="Enter or a comma adds a tag." />,
};

/** Suggestions from tags already used: arrow keys move, Enter picks. */
export const WithSuggestions: Story = {
  render: () => <Live suggestions={['design', 'design systems', 'engineering', 'film', 'photography', 'react', 'tokens']} placeholder="Start typing" />,
};

export const Error: Story = {
  render: () => <Live initial={[]} error="Add at least one tag so the post shows up in a topic." />,
};

export const Disabled: Story = { render: () => <Live initial={['design']} disabled /> };
