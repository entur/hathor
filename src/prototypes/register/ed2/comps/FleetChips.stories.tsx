import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box, Stack } from '@mui/material';
import { FleetChips } from '../FleetChips.tsx';
import { FleetBadge } from '../../../../components/register/FleetBadge.tsx';
import { P } from '../../../../components/register/registerStyle.ts';

const KRS = {
  name: 'Kristiansand bybuss',
  contract: 'Avtale AVT-2025-114',
  detail: 'Avtale AVT-2025-114 · koblet til kontraktsflåten Bybuss Kristiansand',
};
const RESERVE = { name: 'Reserve Agder', detail: 'Lokal flåte – ingen avtale' };

/** The fleet cell of the register table: badges, and a "+N" button that opens the white box. */
const meta: Meta<typeof FleetChips> = {
  title: 'prototypes/Register landing (v7)/Vehicles, fleets and contracts/comps/FleetChips',
  component: FleetChips,
  parameters: {
    docs: {
      description: {
        component:
          'Built for the prototype. The first fleet as a badge (sketch "Flåtemerke v5"), the ' +
          'rest folded into "+N". "+N" opens the sketch\'s white box on hover, keyboard focus ' +
          'and click, and closes on Escape (WCAG 1.4.13); its name lists every fleet.',
      },
    },
  },
  // A cell-sized box on the table's white, as the grid draws it.
  decorators: [
    Story => (
      <Box sx={{ width: 256, height: 44, px: '12px', bgcolor: P.surface, display: 'flex' }}>
        <Story />
      </Box>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof FleetChips>;

/** In one fleet: one badge. */
export const OneFleet: Story = { args: { registrationNumber: 'EB 12341', fleets: [KRS] } };

/** In two fleets: a badge and "+1". Hover or tab to "+1" to open the box. */
export const TwoFleets: Story = {
  args: { registrationNumber: 'EB 12347', fleets: [KRS, RESERVE] },
};

/** In no fleet. */
export const NoFleet: Story = { args: { registrationNumber: 'EL 10490', fleets: [] } };

/** The badge alone, full and in a narrow cell (ellipsis). */
export const Badge: Story = {
  render: () => (
    <Stack sx={{ gap: 1 }}>
      <FleetBadge name="Kristiansand bybuss" />
      <Box sx={{ width: 90, display: 'flex' }}>
        <FleetBadge name="Kristiansand bybuss" />
      </Box>
    </Stack>
  ),
  decorators: [Story => <Story />],
};
