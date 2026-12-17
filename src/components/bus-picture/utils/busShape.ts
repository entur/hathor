/**
 * The shape of a bus drawn from a few facts: how many sections and axles, where the doors
 * lie, the window bands and the tyre. Proportions of a typical bus, as `fromSpec` in
 * `@entur/iteru-3dbus` (branch `simple-editor`) has them, but owned here so the library
 * stays lean; the number of sections, axles and doors follows the length.
 */
import type { BusInput, BusSection, DoorHint } from './standardBus.ts';

export interface ShapeFacts {
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  lowFloor: boolean;
  doubleDecker: boolean;
}

/** From this height a bus is taken for a double-decker, unless a record says otherwise. */
export const DOUBLE_DECKER_MIN_HEIGHT_MM = 4_000;

/** The explicit flag when there is one, else what the height says. */
export const isDoubleDecker = (heightMm: number, explicit?: boolean | null): boolean =>
  typeof explicit === 'boolean' ? explicit : heightMm >= DOUBLE_DECKER_MIN_HEIGHT_MM;

// Where the body changes: rigid with two axles, rigid with three, articulated, bi-articulated.
const RIGID_TRIAXLE_FROM_MM = 13_000;
const ARTICULATED_FROM_MM = 15_000;
const BI_ARTICULATED_ABOVE_MM = 20_000;

// Proportions: fractions of a length unless marked mm.
const FRONT_AXLE_MM = 2_700; // holds the front door
const REAR_AXLE_AT = 0.717; // two-axle rigid: the rear axle
const REAR_OVERHANG = 0.2; // three-axle rigid: the rear overhang
const BELLOWS_MM = 600;
const PAIR_MM = 1_400;
const LEAD_SHARE = 0.58; // articulated: the lead section's share of the length less the bellows
const ART_FRONT = 0.255;
const ART_REAR = 0.81;
const TRAIL_AT = 0.67;
// Bi-articulated: the shares of the length less the two bellows; the rear section is the rest.
const BI_LEAD = 0.4;
const BI_MIDDLE = 0.3;
const WIN_LOW_MM = 1_500;
const WIN_HIGH_MM = 1_250;
const UPPER_DECK = 0.2;
const UPPER_ROUND_MM = 50;
const MIDI_MM = 9_000; // up to this length a bus runs on 17.5" tyres

const tyreOf = (lengthMm: number, doubleDecker: boolean): string =>
  doubleDecker ? '315/70 R22.5' : lengthMm <= MIDI_MM ? '235/75 R17.5' : '295/80 R22.5';

/** Door hints for doors of the given leaves in one section; `first` is the section at the front. */
const hints = (ls: (1 | 2)[], first: boolean): DoorHint[] =>
  ls.map((leaves, i) => {
    const n = ls.length;
    const last = i === n - 1;
    const [zone, bias]: [DoorHint['zone'], DoorHint['bias']?] = first
      ? i === 0
        ? ['front_overhang']
        : last && n > 2
          ? ['rear_overhang']
          : ['between_axles']
      : i === 0
        ? ['front_overhang', n > 1 ? 'front' : undefined]
        : last
          ? ['rear_overhang']
          : ['between_axles', 'middle'];
    return { zone, leaves, ...(bias && { bias }) };
  });

const section = (length_mm: number, axles_mm: number[], doors: DoorHint[]): BusSection => ({
  length_mm,
  axles_mm,
  ...(doors.length > 0 && { doors_hint: doors }),
});

const rigid = (L: number): BusInput['sections'] => {
  const triaxle = L >= RIGID_TRIAXLE_FROM_MM;
  const rear = Math.round(L * (triaxle ? 1 - REAR_OVERHANG : REAR_AXLE_AT));
  const axles = triaxle ? [FRONT_AXLE_MM, rear - PAIR_MM, rear] : [FRONT_AXLE_MM, rear];
  return [section(L, axles, hints(triaxle ? [2, 2, 2] : [2, 2], true))];
};

const articulated = (L: number): BusInput['sections'] => {
  const lead = Math.round((L - BELLOWS_MM) * LEAD_SHARE);
  const trail = L - BELLOWS_MM - lead;
  return [
    section(lead, [Math.round(lead * ART_FRONT), Math.round(lead * ART_REAR)], hints([2, 2], true)),
    {
      ...section(trail, [Math.round(trail * TRAIL_AT)], hints([2], false)),
      bellows_ahead_mm: BELLOWS_MM,
    },
  ];
};

const biArticulated = (L: number): BusInput['sections'] => {
  const body = L - 2 * BELLOWS_MM;
  const lead = Math.round(body * BI_LEAD);
  const middle = Math.round(body * BI_MIDDLE);
  const rear = body - lead - middle;
  const trailer = (len: number): BusSection => ({
    ...section(len, [Math.round(len * TRAIL_AT)], hints([2], false)),
    bellows_ahead_mm: BELLOWS_MM,
  });
  return [
    // A fixed front axle, as a rigid bus: a share of this short a section leaves no room for the front door.
    section(lead, [FRONT_AXLE_MM, Math.round(lead * ART_REAR)], hints([2, 2], true)),
    trailer(middle),
    trailer(rear),
  ];
};

/**
 * What of a bus's input its shape decides: sections with axles and doors, the window bands, the tyre.
 *
 * @param {ShapeFacts} f length, width, height and the two flags
 * @returns {Pick<BusInput, 'tyre' | 'win_band_height_mm' | 'upper_win_band_height_mm' | 'sections'>}
 *   the part of the input the shape gives; the rest (size, colour) is the caller's
 */
export const shapeOf = (
  f: ShapeFacts
): Pick<BusInput, 'tyre' | 'win_band_height_mm' | 'upper_win_band_height_mm' | 'sections'> => {
  const L = f.lengthMm;
  // A double-decker is drawn rigid only: the package has no articulated one.
  const sections = f.doubleDecker
    ? rigid(L)
    : L > BI_ARTICULATED_ABOVE_MM
      ? biArticulated(L)
      : L >= ARTICULATED_FROM_MM
        ? articulated(L)
        : rigid(L);
  return {
    tyre: { size: tyreOf(L, f.doubleDecker), rear_twin: true },
    win_band_height_mm: f.lowFloor ? WIN_LOW_MM : WIN_HIGH_MM,
    ...(f.doubleDecker && {
      upper_win_band_height_mm:
        Math.round((f.heightMm * UPPER_DECK) / UPPER_ROUND_MM) * UPPER_ROUND_MM,
    }),
    sections,
  };
};
