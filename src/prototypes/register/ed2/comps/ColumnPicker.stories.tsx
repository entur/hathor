import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from '@mui/material';
import { ColumnPicker, type ColumnPickerProps } from '../ColumnPicker.tsx';

const DEFAULTS = ['operationalNumber', 'owner', 'fleetList', 'changed', 'model', 'modelId'];

/** "Velg kolonner": the button and its panel of column checkboxes (sketch 01c). */
const meta: Meta<typeof ColumnPicker> = {
  title: 'prototypes/Register landing (v7)/Vehicles, fleets and contracts/comps/ColumnPicker',
  component: ColumnPicker,
  parameters: {
    docs: {
      description: {
        component:
          'Built for the prototype. Locked columns on top, the rest in groups, a field to find ' +
          'one, "Tilbakestill til standard" and "Ferdig". Opens below its button and never ' +
          'taller than the room there; the list scrolls. Escape closes it, focus returns.',
      },
    },
  },
  args: {
    fixed: [
      { key: 'nmrId', label: 'NMR-ID' },
      { key: 'registrationNumber', label: 'Reg.nr.' },
    ],
    groups: [
      {
        label: 'Kjøretøy',
        columns: [
          { key: 'operationalNumber', label: 'Driftsnr.' },
          { key: 'owner', label: 'Eier' },
          { key: 'fleetList', label: 'Flåter' },
          { key: 'changed', label: 'Sist endret' },
          { key: 'chassisNumber', label: 'Understellsnr.' },
        ],
      },
      {
        label: 'Modell',
        columns: [
          { key: 'model', label: 'Modell' },
          { key: 'modelId', label: 'Modell-ID' },
        ],
      },
    ],
    visible: DEFAULTS,
    defaults: DEFAULTS,
  },
  // Stateful, so ticks stick; right-aligned, as over the table.
  render: function Render(args: ColumnPickerProps) {
    const [visible, setVisible] = useState<string[]>([...args.visible]);
    return (
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', width: 600, height: 560 }}>
        <ColumnPicker {...args} visible={visible} onChange={setVisible} />
      </Box>
    );
  },
};
export default meta;

type Story = StoryObj<typeof ColumnPicker>;

/** Closed: click "Velg kolonner" to open the panel. */
export const Default: Story = {};
