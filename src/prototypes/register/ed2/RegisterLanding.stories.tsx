import type { Meta, StoryObj } from '@storybook/react-vite';
import { inNorwegian, PROTOTYPE_DECORATORS } from '../PrototypeChrome.tsx';
import { CONTRACT_ROWS, FLEET_ROWS, REGISTER_ROWS } from '../registerData.ts';
import { RegisterLanding } from './RegisterLanding.tsx';

/** The register landing page with its three views. */
const meta: Meta<typeof RegisterLanding> = {
  title: 'prototypes/Register landing (v7)/Vehicles, fleets and contracts',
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

/**
 * Flåter with a fleet's details open (sketch 02b): an operator's fleet, linked to the contract
 * fleet on the other side of its agreement. "Se kontraktsflåten" opens that one's panel; "Se
 * kjøretøyene i registertabellen" opens Kjøretøy filtered on the fleet.
 */
export const FleetDetails: Story = {
  parameters: { sideNav: false, search: '?view=fleets&id=NMR:Fleet:1' },
};

/** A contract fleet's details (sketch 02c): the contractual vehicles it asks for, the
 *  operator's fleet that delivers them and how well they meet the requirements. */
export const ContractFleetDetails: Story = {
  parameters: { sideNav: false, search: '?view=fleets&id=CVT:Fleet:1' },
};

/** A local fleet with no agreement (sketch 02d): why it links to nothing, and how it could. */
export const LocalFleetDetails: Story = {
  parameters: { sideNav: false, search: '?view=fleets&id=NMR:Fleet:3' },
};

/** A contract fleet no operator has made a fleet for yet (sketch 02e). */
export const ContractFleetWithoutFleet: Story = {
  parameters: { sideNav: false, search: '?view=fleets&id=CVT:Fleet:2' },
};

/** Kontraktskjøretøy with a contractual vehicle's details open (sketch 17b): every
 *  requirement, the contract fleets that use it, and its history. */
export const ContractualVehicleDetails: Story = {
  parameters: { sideNav: false, search: '?view=contractual&id=CVT:VehicleType:1' },
};

/** Three vehicles ticked, as sketch 12: two in no fleet, one in Reserve Agder. */
const SKETCH_12_IDS = ['NMR:Vehicle:5134', 'NMR:Vehicle:5137', 'NMR:Vehicle:5135'];

/**
 * Rows ticked (sketch 12): the bar over the table says how many and what can be done to them —
 * Legg i flåte, Fjern fra flåte, Endre and Eksporter (the last two do nothing yet), Fjern valg.
 */
export const SelectedRows: Story = {
  args: { selectedIds: SKETCH_12_IDS },
  parameters: { sideNav: false },
};

/** "Legg i flåte" open (sketch 12): the own fleets as checkboxes, Reserve Agder ticked. The
 *  button says where they go; a vehicle already in a fleet stays as it is. */
export const AddToFleet: Story = {
  ...SelectedRows,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Legg i flåte' }));
    await userEvent.click(canvas.getByRole('checkbox', { name: /Reserve Agder/ }));
  },
};

/** "Fjern fra flåte" open (sketch 12b): only the fleets the ticked vehicles are in; with one,
 *  it is ticked already. */
export const RemoveFromFleet: Story = {
  ...SelectedRows,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Fjern fra flåte' }));
  },
};

/**
 * Removed, with Undo (sketch 12c). Not the sketch's toast, which goes away by itself before a
 * keyboard or screen reader user reaches Undo (WCAG 2.2.1): the message stays in the bar until
 * the next change, and is read out (WCAG 4.1.3).
 */
export const RemovedWithUndo: Story = {
  ...SelectedRows,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Fjern fra flåte' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Fjern fra Reserve Agder' }));
  },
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
