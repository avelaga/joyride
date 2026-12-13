import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from './Button';
import { BoldIcon, CodeIcon, HeadingIcon, ImageIcon, ItalicIcon, ListIcon, QuoteIcon } from './Icon';
import { BulkActionBar, ToggleButton, Toolbar, ToolbarGroup, ToolbarSeparator } from './Toolbar';

const meta = {
  title: 'Components/Toolbar',
  component: Toolbar,
  args: { 'aria-label': 'Formatting', children: null },
  parameters: {
    docs: {
      description: {
        component:
          'A row of controls that is one stop in the tab order: Tab enters it, arrow keys (and Home, End) move inside it. **ToggleButton** stays on or off and inverts when on. **BulkActionBar** appears while items are selected.',
      },
    },
  },
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An editor's formatting bar, as in Pebble. Tab in, then use the arrow keys. */
export const Formatting: Story = {
  render: () => {
    const [marks, setMarks] = useState<Record<string, boolean>>({ bold: true });
    const t = (k: string) => ({ pressed: !!marks[k], onPressedChange: (v: boolean) => setMarks((m) => ({ ...m, [k]: v })) });
    return (
      <Toolbar aria-label="Formatting">
        <ToolbarGroup>
          <ToggleButton label="Bold" {...t('bold')}>
            <BoldIcon />
          </ToggleButton>
          <ToggleButton label="Italic" {...t('italic')}>
            <ItalicIcon />
          </ToggleButton>
          <ToggleButton label="Code" {...t('code')}>
            <CodeIcon />
          </ToggleButton>
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToolbarGroup>
          <ToggleButton label="Heading" {...t('heading')}>
            <HeadingIcon />
          </ToggleButton>
          <ToggleButton label="Bulleted list" {...t('list')}>
            <ListIcon />
          </ToggleButton>
          <ToggleButton label="Quote" {...t('quote')}>
            <QuoteIcon />
          </ToggleButton>
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToolbarGroup>
          <ToggleButton label="Insert image">
            <ImageIcon />
          </ToggleButton>
        </ToolbarGroup>
      </Toolbar>
    );
  },
};

/** Short text labels, in the small size. */
export const SmallText: Story = {
  render: () => (
    <Toolbar aria-label="Headings">
      <ToolbarGroup>
        <ToggleButton label="Heading 2" size="small" defaultPressed>
          H2
        </ToggleButton>
        <ToggleButton label="Heading 3" size="small">
          H3
        </ToggleButton>
      </ToolbarGroup>
    </Toolbar>
  ),
};

/** Appears while items are selected, as in Spool's private view and Dime's transactions. */
export const BulkActions: Story = {
  render: () => {
    const [count, setCount] = useState(3);
    return (
      <div style={{ minHeight: 160, display: 'grid', alignContent: 'end', gap: 16 }}>
        {count === 0 && <Button onClick={() => setCount(3)}>Select 3 photos</Button>}
        <BulkActionBar count={count} onClear={() => setCount(0)}>
          <Button>Hide</Button>
          <Button variant="primary">Delete</Button>
        </BulkActionBar>
      </div>
    );
  },
};
