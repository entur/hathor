import { useState, memo } from 'react';
import { Box, ButtonBase, Stack, Tooltip, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { FleetBadge } from '../../../../components/register/FleetBadge.tsx';
import { P } from '../../../../components/register/registerStyle.ts';
import { ACCENT, ring } from '../../../../theme/createThemeFromConfig.ts';
import type { VehicleFleet } from '../../types/vehicle.ts';
import { fleetName } from './vehicleRegisterRow.ts';
import { useFleetContractText } from './useFleetContractText.ts';

// The white hover box ("Flåter for EB 12347"): card surface, light border, soft shadow.
const BOX_SX = {
  bgcolor: P.surface,
  color: P.text,
  border: `1px solid ${P.borderLight}`,
  borderRadius: `${P.controlRadius}px`,
  boxShadow: '0 6px 18px rgba(15, 20, 31, 0.14)',
  px: 2,
  py: '14px',
  maxWidth: 'none',
} as const;

interface FleetChipsProps {
  /** The vehicle's registration number, for the box's title. */
  registrationNumber: string;
  fleets: readonly VehicleFleet[];
}

/**
 * "+N": the fleets past the first, folded into a button whose box opens on hover, keyboard
 * focus and click (touch), stays while hovered and closes on Escape (WCAG 1.4.13, 2.1.1). Its
 * own component, so only a row with two or more fleets mounts the state and the tooltip.
 */
const MoreFleets = memo(function MoreFleets({ registrationNumber, fleets }: FleetChipsProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const contractText = useFleetContractText();
  const summary = t('register.fleet.summary', { reg: registrationNumber, count: fleets.length });
  return (
    <Tooltip
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      placement="bottom-start"
      slotProps={{ tooltip: { sx: BOX_SX } }}
      title={
        <Stack sx={{ gap: '10px' }}>
          <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: '19px' }}>
            {summary}
          </Typography>
          {fleets.map(f => (
            <Stack key={f.id} direction="row" sx={{ gap: '10px', alignItems: 'center' }}>
              <FleetBadge name={fleetName(f)} />
              <Typography
                sx={{
                  fontSize: 12,
                  lineHeight: '17px',
                  fontWeight: 400,
                  color: P.textSubdued,
                  whiteSpace: 'nowrap',
                }}
              >
                {contractText(f)}
              </Typography>
            </Stack>
          ))}
        </Stack>
      }
    >
      {/* The name lists every fleet, so a screen reader needs no box. */}
      <ButtonBase
        // Opens; closing is the tooltip's (Escape, pointer or focus leaving).
        onClick={() => setOpen(true)}
        // Starts with the visible "+N", so voice control finds it (WCAG 2.5.3).
        aria-label={t('register.fleet.moreLabel', {
          more: fleets.length - 1,
          summary,
          names: fleets.map(fleetName).join(', '),
        })}
        sx={{
          flexShrink: 0,
          height: 21,
          px: 1,
          borderRadius: '10px',
          border: `1px solid ${P.border}`,
          bgcolor: P.muted,
          color: P.textSubdued,
          fontSize: 12,
          lineHeight: '17px',
          fontWeight: 500,
          '&.Mui-focusVisible': ring(ACCENT),
        }}
      >
        +{fleets.length - 1}
      </ButtonBase>
    </Tooltip>
  );
});

/**
 * A vehicle's fleets in a grid cell: the first as a badge, the rest folded into "+N", or
 * "Ingen flåte".
 *
 * @param {FleetChipsProps} props the registration number and the fleets
 * @returns {JSX.Element} the badges, or the no-fleet text
 */
export const VehicleFleetChips = memo(function VehicleFleetChips({
  registrationNumber,
  fleets,
}: FleetChipsProps) {
  const { t } = useTranslation();
  if (fleets.length === 0) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
        <Typography variant="body2" sx={{ color: P.textSubdued, fontSize: 12, fontWeight: 400 }}>
          {t('register.fleet.none')}
        </Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, height: '100%' }}>
      <FleetBadge name={fleetName(fleets[0])} />
      {fleets.length > 1 && <MoreFleets registrationNumber={registrationNumber} fleets={fleets} />}
    </Box>
  );
});
