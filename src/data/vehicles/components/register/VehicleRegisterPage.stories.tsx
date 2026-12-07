import type { Meta, StoryObj } from '@storybook/react-vite';
import { APP_STORY_META, AppAt } from '../../../../pages/appStory.tsx';

/**
 * The register's Kjøretøy page inside the whole app, on the e2e fixtures' vehicles: Sobek's
 * `Vehicles` query answered with the wire shape (fleets, owner and last changed included).
 */
const meta: Meta = {
  title: 'pages/Register/Vehicles',
  ...APP_STORY_META,
};
export default meta;

type Story = StoryObj;

/** `/register`: the table, with the search, the filter chips and the column picker. */
export const Default: Story = { render: () => <AppAt path="/register" /> };

/** `/register?id=…`: a vehicle's details panel beside the table. */
export const DetailsOpen: Story = {
  render: () => <AppAt path="/register?id=NMR:Vehicle:rail-1" />,
};
