import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FilterChip, type FilterChipProps } from '../FilterChip.tsx';

/** One filter chip over the register table: a pill that opens a checkbox list. */
const meta: Meta<typeof FilterChip> = {
  title: 'prototypes/Register landing (v7)/Vehicles, fleets and contracts/comps/FilterChip',
  component: FilterChip,
  parameters: {
    docs: {
      description: {
        component:
          'Built for the prototype (sketch "Filter / Flåte"). 32 px pill, opens a list whose ' +
          'items are checkboxes; picks stay open and the chip counts them ("Modell · 2"). ' +
          'Says it opens a list and whether it is open (aria-haspopup, aria-expanded).',
      },
    },
  },
  args: {
    label: 'Modell',
    options: ['Volvo 8900 LE', 'Solaris Urbino 12 electric', "MAN Lion's City 12 E"],
    selected: [],
  },
  // Stateful, so ticks stick while you try it.
  render: function Render(args: FilterChipProps) {
    const [selected, setSelected] = useState<string[]>([...args.selected]);
    return <FilterChip {...args} selected={selected} onChange={setSelected} />;
  },
};
export default meta;

type Story = StoryObj<typeof FilterChip>;

/** Nothing picked. */
export const Empty: Story = {};

/** Two picked: the chip turns weak primary and counts them. */
export const TwoPicked: Story = {
  args: { selected: ['Volvo 8900 LE', "MAN Lion's City 12 E"] },
};

/** "Flere filtre": the last chip, with the filters the sketch keeps folded. */
export const MoreFilters: Story = { args: { label: 'Flere filtre', options: ['Uten flåte'] } };
