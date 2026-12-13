import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Chip, ChipGroup, ToggleChip } from './Chip';
import { LockIcon } from './Icon';

const meta = {
  title: 'Components/Chip',
  component: Chip,
  args: { children: 'Portra 400', count: 128 },
  parameters: {
    docs: {
      description: {
        component:
          'A small labelled box: a tag, an active filter, a facet value. **Chip** is static (optionally removable), **ToggleChip** turns on and off, and **ChipGroup** labels a row of them and can fold the overflow into "+N".',
      },
    },
  },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** An active filter you can remove, as in Dime's transaction filters. */
export const Removable: Story = {
  args: { children: "Merchant: Trader Joe's", count: undefined, onRemove: () => {} },
};

export const WithIcon: Story = { args: { children: 'Private', count: undefined, icon: <LockIcon size="sm" /> } };

/** On inverts, at once. A facet with nothing to match is disabled. */
export const Toggle: Story = {
  render: () => {
    const [on, setOn] = useState(true);
    return (
      <div style={{ display: 'flex', gap: 6 }}>
        <ToggleChip pressed={on} onPressedChange={setOn} count={412}>
          35mm
        </ToggleChip>
        <ToggleChip count={96}>120</ToggleChip>
        <ToggleChip count={0} disabled>
          4×5
        </ToggleChip>
      </div>
    );
  },
};

const films = [
  ['Portra 400', 1288],
  ['Portra 160', 402],
  ['Ektar 100', 233],
  ['Gold 200', 611],
  ['Tri-X 400', 845],
  ['HP5 Plus', 390],
  ['Cinestill 800T', 187],
  ['Superia 400', 154],
  ['Ultramax 400', 276],
  ['Delta 3200', 41],
] as const;

/** Spool's filter rows: labelled groups of toggle chips with counts. Film folds into "+N"; resize the canvas to see it fold. */
export const FilterRows: Story = {
  render: () => {
    const [format, setFormat] = useState<string[]>(['35mm']);
    const [film, setFilm] = useState<string[]>([]);
    const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
      set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
    return (
      <div style={{ display: 'grid', gap: 12, maxWidth: 720 }}>
        <ChipGroup label="Format" onClear={() => setFormat([])} clearDisabled={format.length === 0}>
          {[
            ['35mm', 412],
            ['120', 96],
          ].map(([name, count]) => (
            <ToggleChip key={name} count={count as number} pressed={format.includes(name as string)} onPressedChange={() => toggle(format, setFormat, name as string)}>
              {name}
            </ToggleChip>
          ))}
        </ChipGroup>
        <ChipGroup label="Film" collapse onClear={() => setFilm([])} clearDisabled={film.length === 0}>
          {films.map(([name, count]) => (
            <ToggleChip key={name} count={count} pressed={film.includes(name)} onPressedChange={() => toggle(film, setFilm, name)}>
              {name}
            </ToggleChip>
          ))}
        </ChipGroup>
      </div>
    );
  },
};
