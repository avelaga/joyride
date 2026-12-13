import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from './Button';
import { Menu, MenuCheckboxItem, MenuItem, MenuLabel, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuSub } from './Menu';

const meta: Meta<typeof Menu> = {
  title: 'Components/Menu',
  component: Menu,
  args: {
    trigger: <Button>Share</Button>,
    children: (
      <>
        <MenuItem>Copy link</MenuItem>
        <MenuItem>Email</MenuItem>
        <MenuItem>Instagram</MenuItem>
        <MenuItem disabled>Text message</MenuItem>
      </>
    ),
  },
  decorators: [(Story) => <div style={{ minHeight: 320 }}>{Story()}</div>],
  parameters: {
    docs: {
      description: {
        component:
          'A list of actions from a trigger. To choose a value, use a Select. Arrow keys move, Enter acts, Escape closes and returns focus, typing jumps to an item. The highlighted item inverts, exactly like a Select option.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Menu>;

export const Share: Story = {};

export const Open: Story = { args: { defaultOpen: true } };

/** Groups, a separator, and an action that can't be undone, worded so the words carry it. */
export const CartItem: Story = {
  args: {
    trigger: <Button>More</Button>,
    defaultOpen: true,
    children: (
      <>
        <MenuLabel>Item</MenuLabel>
        <MenuItem>Change size</MenuItem>
        <MenuItem>Save for later</MenuItem>
        <MenuSub label="Share">
          <MenuItem>Copy link</MenuItem>
          <MenuItem>Email</MenuItem>
        </MenuSub>
        <MenuSeparator />
        <MenuItem destructive>Remove from cart</MenuItem>
      </>
    ),
  },
};

/** Options that stay open while toggled: a checkbox and a radio group. */
export const Options: Story = {
  render: () => {
    const [grid, setGrid] = useState(true);
    const [sort, setSort] = useState('newest');
    return (
      <Menu trigger={<Button>View</Button>} defaultOpen>
        <MenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
          Show the dot grid
        </MenuCheckboxItem>
        <MenuSeparator />
        <MenuLabel>Sort</MenuLabel>
        <MenuRadioGroup value={sort} onValueChange={setSort}>
          <MenuRadioItem value="newest">Newest first</MenuRadioItem>
          <MenuRadioItem value="oldest">Oldest first</MenuRadioItem>
        </MenuRadioGroup>
      </Menu>
    );
  },
};
