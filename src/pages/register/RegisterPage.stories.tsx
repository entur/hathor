import type { Meta, StoryObj } from '@storybook/react-vite';
import { APP_STORY_META, AppAt } from '../appStory.tsx';

/**
 * The register inside the whole app, on the e2e fixtures' vehicles: Sobek's
 * `Vehicles` query answered with the wire shape (fleets, owner and last changed included).
 */
const meta: Meta = {
  title: 'pages/Register',
  ...APP_STORY_META,
};
export default meta;

type Story = StoryObj;

/** `/vehicles`: the table, with the search, the filter chips and the column picker. */
export const Default: Story = { render: () => <AppAt path="/vehicles" /> };

/** `?view=fleets`: the fleets, with the fleet on the other side of each contract number. */
export const Fleets: Story = { render: () => <AppAt path="/vehicles?view=fleets" /> };

/** `/vehicles?id=…`: a vehicle's details panel beside the table. */
export const DetailsOpen: Story = {
  render: () => <AppAt path="/vehicles?id=NMR:Vehicle:rail-1" />,
};
