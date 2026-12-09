/**
 * The places of the vehicle registry, in the order of the bar over its lists: where each one
 * is, what it is called and whether a flag gates it. The one table the bar, the register's
 * addresses and the lists' own routes read, so a place is named once.
 *
 * Three of them are views of the register page (`hostedBy: 'register'`), which switches between
 * them without leaving the page; the others are pages of their own.
 */
import type { FeatureFlag } from '../../config/featureFlags.ts';

interface Place {
  /** The list's route; a form page is `<path>/:id`. */
  path: string;
  /** Existing i18n key, so the label matches the page's own title and Home's card. */
  labelKey: string;
  /** Hidden, and the route redirected, unless this `sandboxFeatures` key is on. */
  flag?: FeatureFlag;
  hostedBy?: 'register';
}

export const REGISTRY_PLACES = {
  vehicles: { path: '/vehicles', labelKey: 'register.views.vehicles', hostedBy: 'register' },
  fleets: { path: '/fleets', labelKey: 'register.views.fleets', hostedBy: 'register' },
  vehicleTypes: { path: '/vehicle-types', labelKey: 'home.features.vehicletypes.headline' },
  contractualVehicleTypes: {
    path: '/contractual-vehicle-types',
    labelKey: 'contractualVehicleTypes.menu',
  },
  // The register's own view of the contractual vehicle types (sketch 17), beside the older
  // list while it is built; the older one goes when this replaces it.
  contractualVehiclesV2: {
    path: '/contractual-vehicles-v2',
    labelKey: 'register.views.contractualVehiclesV2',
    hostedBy: 'register',
  },
  deckPlans: {
    path: '/deck-plans',
    labelKey: 'home.features.deckplans.headline',
    flag: 'DeckPlans',
  },
} as const satisfies Record<string, Place>;

/** A place in the registry. */
export type RegistryPlace = keyof typeof REGISTRY_PLACES;

/** The places the register page hosts: its views, Kjøretøy and Flåter. */
export type RegisterView = {
  [K in RegistryPlace]: (typeof REGISTRY_PLACES)[K] extends { hostedBy: 'register' } ? K : never;
}[RegistryPlace];

/** Every place, in the bar's order. */
export const PLACES: readonly RegistryPlace[] = Object.keys(REGISTRY_PLACES) as RegistryPlace[];

/** Whether the register page hosts the place. */
export const isRegisterView = (place: RegistryPlace): place is RegisterView =>
  'hostedBy' in REGISTRY_PLACES[place];

/** The register page's views, in the bar's order. */
export const REGISTER_VIEWS: readonly RegisterView[] = PLACES.filter(isRegisterView);

/** A place's route, name key and flag. */
export const placeInfo = (place: RegistryPlace): Place => REGISTRY_PLACES[place];
