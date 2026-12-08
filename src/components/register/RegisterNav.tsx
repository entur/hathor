/**
 * The bar over the vehicle registry's lists: Kjøretøy and Flåter (two views of one page), then
 * the vehicle types, the contractual vehicle types and the deck plans (pages of their own,
 * with their own addresses). One bar on each of those lists, in place of a side navigation.
 * The views are links in a navigation, the shown one `aria-current` (WCAG 1.3.1); a plain
 * click moves within the app, and the link can still be opened in a new tab or copied.
 */
import type { Ref } from 'react';
import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useIsFeatureOn, type FeatureFlag } from '../../config/featureFlags.ts';
import { SEGMENT_SX } from './pageStyle.ts';
import { P } from './registerStyle.ts';
import { registerHref, type RegisterView } from './registerHref.ts';

/** A place in the bar: one of the register's two views, or another list. */
export type RegisterNavKey =
  RegisterView | 'vehicleTypes' | 'contractualVehicleTypes' | 'deckPlans';

interface NavEntry {
  key: RegisterNavKey;
  /** The address, with its query string. */
  to: string;
  /** Existing i18n keys, so the labels match the pages' own titles and Home's cards. */
  labelKey: string;
  flag?: FeatureFlag;
}

const ENTRIES: readonly NavEntry[] = [
  {
    key: 'vehicles',
    to: registerHref('vehicles'),
    labelKey: 'register.views.vehicles',
  },
  { key: 'fleets', to: registerHref('fleets'), labelKey: 'register.views.fleets' },
  { key: 'vehicleTypes', to: '/vehicle-types', labelKey: 'home.features.vehicletypes.headline' },
  {
    key: 'contractualVehicleTypes',
    to: '/contractual-vehicle-types',
    labelKey: 'contractualVehicleTypes.menu',
  },
  {
    key: 'deckPlans',
    to: '/deck-plans',
    labelKey: 'home.features.deckplans.headline',
    flag: 'DeckPlans',
  },
];

const isView = (key: RegisterNavKey): key is RegisterView => key === 'vehicles' || key === 'fleets';

export interface RegisterNavProps {
  /** The place shown. */
  current: RegisterNavKey;
  /** The count after a place's name, where it is known. */
  counts?: Partial<Record<RegisterNavKey, number>>;
  /** Given by the register page, which switches its own view without leaving the page. */
  onShowView?: (view: RegisterView) => void;
  ref?: Ref<HTMLDivElement>;
}

/**
 * The bar.
 *
 * @param {RegisterNavProps} props the place shown, the counts and the page's own view switch
 * @returns {JSX.Element} the navigation
 */
export function RegisterNav({ current, counts, onShowView, ref }: RegisterNavProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isFeatureOn = useIsFeatureOn();
  return (
    <Box component="nav" aria-label={t('register.views.label')} data-testid="register-nav">
      <ToggleButtonGroup ref={ref} exclusive value={current} sx={SEGMENT_SX}>
        {ENTRIES.filter(e => isFeatureOn(e.flag)).map(e => (
          <ToggleButton
            key={e.key}
            value={e.key}
            component="a"
            href={e.to}
            aria-pressed={undefined}
            // Every place a Tab stop, as links in a navigation are.
            tabIndex={0}
            aria-current={e.key === current ? 'page' : undefined}
            onClick={ev => {
              if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
              ev.preventDefault();
              if (e.key === current) return;
              if (isView(e.key) && onShowView) onShowView(e.key);
              else void navigate(e.to);
            }}
          >
            {t(e.labelKey)}
            {counts?.[e.key] !== undefined && (
              <Box
                component="span"
                // Subdued only on the chosen one's white (5.6:1), not on the track. The space
                // (trimmed on screen) keeps "Kjøretøy 40" two words to a screen reader.
                sx={{
                  ml: '6px',
                  color: e.key === current ? P.textSubdued : 'inherit',
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {' '}
                {counts[e.key]}
              </Box>
            )}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}
