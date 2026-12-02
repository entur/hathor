import type { Meta, StoryObj } from '@storybook/react-vite';
import { inNorwegian, PROTOTYPE_DECORATORS } from '../PrototypeChrome.tsx';
import { CONTRACT_ROWS, FLEET_ROWS, REGISTER_ROWS } from '../registerData.ts';
import { RegisterLanding } from './RegisterLanding.tsx';

/** The register landing page with its three views; the 2nd edition of the prototype. */
const meta: Meta<typeof RegisterLanding> = {
  title: 'prototypes/Register landing (v7)/2nd edition',
  component: RegisterLanding,
  parameters: {
    layout: 'fullscreen',
    // The sketch's page padding: 32 top, 48 sides, 64 bottom.
    sketchPadding: true,
    docs: {
      description: {
        component:
          'The v7 register landing page (#430): one page, three views with their own URL — ' +
          'Kjøretøy (sketch 01 / 01c), Flåter (02, `?view=fleets`) and Kontraktskjøretøy ' +
          "(17, `?view=contractual`). The sketch's look and toolbar (search, filter chips, Velg " +
          "kolonner) over hathor's grid and pager, the sketch's column widths, the page as wide " +
          'as its table and centred on the screen. On one page the footnote closes the card, as ' +
          'the sketch; across pages it goes under the pager. Still different: the pager is the ' +
          "product's and sits under the card, the column panel opens below its " +
          'button, no drag-to-reorder, and Arial instead of the licensed Nationale. Not in ' +
          'Sobek yet: fleet kind, the link between fleets of one agreement, agreement names, ' +
          'requirement summaries.',
      },
    },
  },
  args: { vehicles: REGISTER_ROWS, fleets: FLEET_ROWS, contracts: CONTRACT_ROWS },
  decorators: PROTOTYPE_DECORATORS,
  beforeEach: inNorwegian,
};
export default meta;

type Story = StoryObj<typeof RegisterLanding>;

/** Kjøretøy (sketch 01): 40 vehicles in four models, with 0, 1 or 2 fleets each. */
export const Default: Story = {};

/** Flåter (sketch 02), opened at `?view=fleets`. */
export const Fleets: Story = { parameters: { search: '?view=fleets' } };

/** Kontraktskjøretøy (sketch 17), opened at `?view=contractual`. */
export const ContractualVehicles: Story = { parameters: { search: '?view=contractual' } };

/**
 * Kjøretøy with a vehicle's details open (sketch 10), at `?id=…`. Without the side navigation,
 * as the sketch: the panel beside the table. Open another by its Reg.nr. or a click on its row;
 * Close, Escape or Back closes it and focus returns to the row.
 */
export const VehicleDetails: Story = {
  parameters: { sideNav: false, search: '?id=NMR:Vehicle:5132' },
};

/** The same with the side navigation: below about 1560 px there is no room for both, so the
 *  panel takes the list's place, with a way back (WCAG 1.4.10). */
export const VehicleDetailsWithSideNav: Story = {
  parameters: { search: '?id=NMR:Vehicle:5132' },
};

/** Without the side navigation: the sketch's full width. */
export const WithoutSideNav: Story = { parameters: { sideNav: false } };

/** Nothing in the register yet. */
export const Empty: Story = { args: { vehicles: [], fleets: [], contracts: [] } };

/** While the register loads. */
export const Loading: Story = {
  args: { vehicles: [], fleets: [], contracts: [], loading: true },
};

/** The register could not be read. */
export const Failed: Story = {
  args: {
    vehicles: [],
    fleets: [],
    contracts: [],
    error: 'Vi får ikke hentet registeret akkurat nå. Prøv igjen om litt.',
  },
};
