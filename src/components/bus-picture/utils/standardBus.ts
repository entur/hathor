import { isDoubleDecker, shapeOf } from './busShape.ts';
import type { TransportMode } from '../../../data/netex/transportMode.ts';

/** The outer dims a record may carry, as Sobek sends them: metres. */
export type BusDim = 'length' | 'width' | 'height';
export type BusDims = Partial<Record<BusDim, number | null>>;
/** Which record the picture stands for: picks the body colour. */
export type BusPaint = 'vehicleType' | 'vehicle';

/** What {@link toBusInput} names in place of a dim: the dim was drawn as the default. */
export type BusFallback = BusDim;

export interface DoorHint {
  zone: 'front_overhang' | 'between_axles' | 'rear_overhang';
  leaves: 1 | 2;
  bias?: 'front' | 'middle' | 'rear';
}
export interface BusSection {
  length_mm: number;
  axles_mm: number[];
  doors_hint?: DoorHint[];
  /** Trailer section of an articulated bus: the bellows ahead of it. */
  bellows_ahead_mm?: number;
}

/** `@entur/iteru-3dbus` input (contract v3.0), narrowed to what {@link toBusInput} builds. */
export interface BusInput {
  schema_version: '3.0';
  width_mm: number;
  height_mm: number;
  tyre: { size: string; rear_twin?: boolean };
  base_color: { hex: string };
  win_band_height_mm?: number;
  /** Present: two decks. */
  upper_win_band_height_mm?: number;
  /** One for a rigid bus, two articulated, three bi-articulated. */
  sections: [BusSection] | [BusSection, BusSection] | [BusSection, BusSection, BusSection];
}

const MM_PER_M = 1000;

/**
 * What a record without usable dims is drawn with: a 12 m, 2.55 m wide, 3.2 m high bus. A
 * record's own dims replace these; the shape (sections, axles, doors) comes from `shapeOf`.
 */
export const STANDARD_BUS = {
  dimsMm: { length: 12_000, width: 2_550, height: 3_200 },
  /** What can be drawn; a dim outside it is drawn as the default. The package schema's bounds,
   *  but no shorter than 7.5 m: below that two double doors run into the axles. */
  rangeMm: { length: [7_500, 30_000], width: [1_500, 4_000], height: [1_500, 6_000] },
  color: { vehicleType: '#FFFFFF', vehicle: '#D32F2F' },
} as const;

/** Modes the package can draw. No mode (or `UNKNOWN`) is drawn as the standard bus too. */
export const DRAWN_MODES: ReadonlySet<TransportMode> = new Set([
  'BUS',
  'COACH',
  'TROLLEY_BUS',
  'UNKNOWN',
]);

const DIMS: readonly BusDim[] = ['length', 'width', 'height'];

/** The record's dim in mm, or `undefined` when it is missing or outside the schema's bounds. */
const usableMm = (dims: BusDims, dim: BusDim): number | undefined => {
  const m = dims[dim];
  if (m == null || !Number.isFinite(m)) return undefined;
  const mm = Math.round(m * MM_PER_M);
  const [min, max] = STANDARD_BUS.rangeMm[dim];
  return mm >= min && mm <= max ? mm : undefined;
};

/** Facts beyond the outer dims; `doubleDecker` missing = inferred from the height. */
export interface BusExtra {
  lowFloor?: boolean | null;
  doubleDecker?: boolean | null;
}

/**
 * Builds the bus a record is drawn as: its own outer dims where usable, the
 * {@link STANDARD_BUS} dims for the rest, and the shape (sections, axles, doors, decks) derived
 * from the length by `shapeOf`.
 *
 * @param {BusDims} dims length, width and height in metres; any may be missing
 * @param {BusPaint} paint body colour: white for a vehicle type, red for a vehicle
 * @param {BusExtra} [extra] low floor, and double-decker when the height should not decide
 * @returns {{ inp: BusInput, fallback: BusFallback[] }} the input, and the dims drawn as the default
 */
export const toBusInput = (
  dims: BusDims,
  paint: BusPaint,
  extra: BusExtra = {}
): { inp: BusInput; fallback: BusFallback[] } => {
  const mm = (d: BusDim) => usableMm(dims, d) ?? STANDARD_BUS.dimsMm[d];
  const heightMm = mm('height');
  const inp: BusInput = {
    schema_version: '3.0',
    width_mm: mm('width'),
    height_mm: heightMm,
    base_color: { hex: STANDARD_BUS.color[paint] },
    ...shapeOf({
      lengthMm: mm('length'),
      widthMm: mm('width'),
      heightMm,
      lowFloor: extra.lowFloor === true,
      doubleDecker: isDoubleDecker(heightMm, extra.doubleDecker),
    }),
  };
  return { inp, fallback: DIMS.filter(d => usableMm(dims, d) === undefined) };
};
