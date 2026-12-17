import type { Meta, StoryObj } from '@storybook/react-vite';
import { Box } from '@mui/material';
import { BusView } from './index.ts';
import type { BusViewProps } from './components/BusView.tsx';

const COLUMN_H = 480; // about a form page's picture column; the width follows
const STD = { length: 12, width: 2.55, height: 3.2 }; // metres
const DIM = { control: { type: 'number', step: 0.05 } } as const;
/** Every input as its own control: the outer dims flattened (so no `component`, whose docgen
 *  would add `dims` back as a JSON editor). */
type Args = Omit<BusViewProps, 'dims' | 'shotSize'> &
  BusViewProps['dims'] & { shotW?: number; shotH?: number };

/** The form page's picture with a Bitmap | 3D switch. 3D flies one short ∞, then orbits. */
const meta: Meta<Args> = {
  title: 'components/BusView',
  render: ({ length, width, height, shotW, shotH, ...rest }) => (
    <Box sx={{ height: COLUMN_H }}>
      <BusView
        {...rest}
        dims={{ length, width, height }}
        shotSize={shotW && shotH ? { w: shotW, h: shotH } : undefined}
      />
    </Box>
  ),
  // The picture area at COLUMN_H: 720 × 432 (the toolbar takes 48).
  args: { paint: 'vehicleType', shotW: 720, shotH: 432 },
  argTypes: {
    paint: { control: 'inline-radio', options: ['vehicleType', 'vehicle'] },
    mode: { control: 'select', options: [undefined, 'BUS', 'COACH', 'RAIL'] },
    placeholder: { control: 'text' },
    length: DIM,
    width: DIM,
    height: DIM,
    lowFloor: { control: 'boolean' },
    // Missing = taken from the height (4.0 m or more is a double-decker).
    doubleDecker: { control: 'inline-radio', options: [undefined, false, true] },
    scenery: { control: 'boolean' },
    shotW: { control: { type: 'number', step: 10 } },
    shotH: { control: { type: 'number', step: 10 } },
  },
};
export default meta;

type Story = StoryObj<Args>;

/** All three outer dims: the shape follows the length (13.2 m: rigid, three axles). */
export const FullDims: Story = { args: { length: 13.2, width: 2.55, height: 3.3 } };

/** No dims at all: the 12 m bus, and a note naming all three. */
export const NoDims: Story = {};

/** One dim missing: only that one is the default. */
export const NoHeight: Story = { args: { length: 18, width: 2.55 } };

/** A 74 m train can't be drawn as a bus: the default length, said so. */
export const OutOfRange: Story = { args: { length: 74, width: 2.9, height: 4.2 } };

/** A vehicle is red. */
export const Vehicle: Story = { args: { ...STD, length: 18, paint: 'vehicle' } };

/** 18 m: articulated, two sections behind bellows, three axles, doors 2+2+2. */
export const Articulated: Story = { args: { ...STD, length: 18, lowFloor: true } };

/** Above 20 m: three sections, four axles, doors 2+2+2+2. */
export const BiArticulated: Story = { args: { ...STD, length: 24 } };

/** A rigid three-axle coach. */
export const ThreeAxles: Story = { args: { length: 14.95, width: 2.55, height: 3.7 } };

/** From 4.0 m tall: two decks, an upper window band. */
export const DoubleDecker: Story = { args: { length: 13, width: 2.55, height: 4.2 } };

/** A tall coach, told it has one deck. */
export const TallSingleDeck: Story = {
  args: { length: 13, width: 2.55, height: 4.2, doubleDecker: false },
};

/** Not a bus or coach: a line of text, no switch. */
export const Unsupported: Story = { args: { ...STD, mode: 'RAIL' } };

/** Nothing to draw yet: the placeholder, no switch. */
export const Placeholder: Story = { args: { ...STD, placeholder: 'Select type' } };
