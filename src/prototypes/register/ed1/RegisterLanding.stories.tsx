import type { Meta, StoryObj } from '@storybook/react-vite';
import { inNorwegian, PROTOTYPE_DECORATORS } from '../PrototypeChrome.tsx';
import { REGISTER_ROWS } from '../registerData.ts';
import { RegisterLanding } from './RegisterLanding.tsx';

/** The 1st edition, frozen as it was reviewed: the 2nd edition is its successor. */
const meta: Meta<typeof RegisterLanding> = {
  title: 'prototypes/Register landing (v7)/1st edition',
  component: RegisterLanding,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '1st edition of the v7 sketch 01 prototype, "Registeret – kjøretøy", with the column ' +
          'panel of 01c (#430). Kept as it was when compared against Figma; the 2nd edition ' +
          'closes the gaps that review found. Hard-coded data, no Sobek, no route in the app.',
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
