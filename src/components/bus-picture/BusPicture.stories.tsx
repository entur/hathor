import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from '@mui/material';
import { BusPicture, BusPictureFrame } from './index.ts';

const AREA_W = 360; // a card's width

/** In `BusPictureFrame`: a card's picture area, 16:10, the `<img>` filling it. */
const meta: Meta<typeof BusPicture> = {
  title: 'components/BusPicture',
  component: BusPicture,
  render: args => (
    <Box sx={{ width: AREA_W }}>
      <BusPictureFrame {...args} />
    </Box>
  ),
  args: { paint: 'vehicleType' },
  argTypes: {
    paint: { control: 'inline-radio', options: ['vehicleType', 'vehicle'] },
    lowFloor: { control: 'boolean' },
    // Missing = taken from the height (4.0 m or more is a double-decker).
    doubleDecker: { control: 'inline-radio', options: [undefined, false, true] },
  },
};
export default meta;

type Story = StoryObj<typeof BusPicture>;

/** All three outer dims: drawn as given, no note; the shape follows the length. */
export const FullDims: Story = { args: { dims: { length: 13.2, width: 2.55, height: 3.3 } } };

/** No dims at all: the 12 m bus, and a note naming all three. */
export const NoDims: Story = { args: { dims: {} } };

/** One dim missing: only that one is the default (18 m: articulated). */
export const NoHeight: Story = { args: { dims: { length: 18, width: 2.55 } } };

/** A 74 m train can't be drawn as a bus: the default length, said so. */
export const OutOfRange: Story = { args: { dims: { length: 74, width: 2.9, height: 4.2 } } };

/** 13.5 m: a rigid bus with three axles. */
export const Rigid3Axle: Story = { args: { dims: { length: 13.5, width: 2.55, height: 3.3 } } };

/** Above 20 m: three sections, four axles, doors 2+2+2+2. */
export const BiArticulated: Story = { args: { dims: { length: 24, width: 2.55, height: 3.3 } } };

/** From 4.0 m tall: two decks. */
export const DoubleDecker: Story = { args: { dims: { length: 11, width: 2.55, height: 4.3 } } };

/** Low floor: a wider window band. */
export const LowFloor: Story = {
  args: { lowFloor: true, dims: { length: 12, width: 2.55, height: 3.2 } },
};

/** A vehicle is red. */
export const Vehicle: Story = {
  args: { paint: 'vehicle', dims: { length: 12, width: 2.55, height: 3.2 } },
};

/** Not a bus or coach: a line of text, and the area shrinks to it. */
export const Unsupported: Story = {
  args: { mode: 'RAIL', dims: { length: 74, width: 2.9, height: 4.2 } },
};
