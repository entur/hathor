import type { Meta, StoryObj } from '@storybook/react-vite';
import { inNorwegian, PROTOTYPE_DECORATORS } from '../PrototypeChrome.tsx';
import { REGISTER_ROWS } from '../registerData.ts';
import { RegisterLanding } from './RegisterLanding.tsx';

/** The 2nd edition: the first build with the gaps the Figma review found closed. */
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
          '2nd edition of the v7 sketch 01 prototype (#430), after a measured comparison with ' +
          'Figma 280:10876, 280:11098 and 280:11090. New against the first build: the ' +
          "sketch's column widths and page padding, Reg.nr. sorted, no header separators, the " +
          "sketch's search field, segmented control, buttons, checkboxes, cell padding and " +
          '"+N" fleets, "Flere filtre", text-only transport mode, and a column panel with ' +
          'field search, groups, locked rows and the small "Ferdig". Still different: the pager ' +
          "sits under the card (it is the product's), the column panel opens below its button, " +
          'no drag-to-reorder, and Arial instead of the licensed Nationale.',
      },
    },
  },
  decorators: PROTOTYPE_DECORATORS,
  beforeEach: inNorwegian,
};
export default meta;

type Story = StoryObj<typeof RegisterLanding>;

/** The sketch: 40 vehicles in four models, with 0, 1 or 2 fleets each. */
export const Default: Story = { args: { rows: REGISTER_ROWS } };

/** Without the side navigation: the sketch's full width. */
export const WithoutSideNav: Story = {
  args: { rows: REGISTER_ROWS },
  parameters: { sideNav: false },
};

/** No vehicles yet. */
export const Empty: Story = { args: { rows: [] } };

/** While the register loads. */
export const Loading: Story = { args: { rows: [], loading: true } };

/** The register could not be read. */
export const Failed: Story = {
  args: { rows: [], error: 'Vi får ikke hentet registeret akkurat nå. Prøv igjen om litt.' },
};
