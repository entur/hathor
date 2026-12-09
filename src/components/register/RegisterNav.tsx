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
import { useIsFeatureOn } from '../../config/featureFlags.ts';
import { SEGMENT_SX } from './pageStyle.ts';
import { P } from './registerStyle.ts';
import {
  PLACES,
  isRegisterView,
  placeInfo,
  type RegisterView,
  type RegistryPlace,
} from './registryPlaces.ts';

export interface RegisterNavProps {
  /** The place shown. */
  current: RegistryPlace;
  /** The count after a place's name, where it is known. */
  counts?: Partial<Record<RegistryPlace, number>>;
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
        {PLACES.filter(place => isFeatureOn(placeInfo(place).flag)).map(place => (
          <ToggleButton
            key={place}
            value={place}
            component="a"
            href={placeInfo(place).path}
            aria-pressed={undefined}
            // Every place a Tab stop, as links in a navigation are.
            tabIndex={0}
            aria-current={place === current ? 'page' : undefined}
            onClick={ev => {
              if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
              ev.preventDefault();
              if (place === current) return;
              if (isRegisterView(place) && onShowView) onShowView(place);
              else void navigate(placeInfo(place).path);
            }}
          >
            {t(placeInfo(place).labelKey)}
            {counts?.[place] !== undefined && (
              <Box
                component="span"
                // Subdued only on the chosen one's white (5.6:1), not on the track. The space
                // (trimmed on screen) keeps "Kjøretøy 40" two words to a screen reader.
                sx={{
                  ml: '6px',
                  color: place === current ? P.textSubdued : 'inherit',
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {' '}
                {counts[place]}
              </Box>
            )}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}
