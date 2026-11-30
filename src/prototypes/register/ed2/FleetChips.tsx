import { useState } from 'react';
import { Box, ButtonBase, Stack, Tooltip, Typography } from '@mui/material';
import fleetIcon from '../fleet-icon.svg';
import type { RegisterFleet } from '../registerData.ts';
import { P } from '../registerStyle.ts';

/**
 * The sketch's fleet badge (Flåtemerke v5): fleet icon + name on the weak primary fill,
 * 12 px navy text, round ends. Shrinks with an ellipsis in a narrow cell.
 *
 * @param {{ name: string }} props the fleet's name
 * @returns {JSX.Element} the badge
 */
export function FleetBadge({ name }: { name: string }) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        minWidth: 0,
        pl: 1,
        pr: '10px',
        py: '3px',
        borderRadius: '12px',
        bgcolor: P.primaryWeak,
        color: P.text,
        fontSize: 12,
        fontWeight: 500,
        lineHeight: '20px',
      }}
    >
      <Box component="img" src={fleetIcon} alt="" sx={{ width: 12, height: 12, flexShrink: 0 }} />
      <Box
        component="span"
        sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
      >
        {name}
      </Box>
    </Box>
  );
}

// The sketch's white hover box ("Flåter for EB 12347"): card surface, light border, soft shadow.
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

export interface FleetChipsProps {
  /** The vehicle's registration number, for the box's title. */
  registrationNumber: string;
  fleets: RegisterFleet[];
}

/**
 * A vehicle's fleets in a grid cell: the first as a badge, the rest folded into a "+N"
 * button. Its box (the sketch's white "er med i N flåter" card) opens on hover, keyboard
 * focus and click (touch), stays while hovered and closes on Escape (WCAG 1.4.13, 2.1.1).
 * The button's accessible name lists every fleet, so a screen reader needs no box.
 *
 * @param {FleetChipsProps} props the registration number and the fleets
 * @returns {JSX.Element} the badges, or "Ingen flåte"
 */
export function FleetChips({ registrationNumber, fleets }: FleetChipsProps) {
  const [open, setOpen] = useState(false);
  if (fleets.length === 0) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
        <Typography variant="body2" sx={{ color: P.textSubdued, fontSize: 12, fontWeight: 400 }}>
          Ingen flåte
        </Typography>
      </Box>
    );
  }
  const [first, ...rest] = fleets;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, height: '100%' }}>
      <FleetBadge name={first.name} />
      {rest.length > 0 && (
        <Tooltip
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          placement="bottom-start"
          slotProps={{ tooltip: { sx: BOX_SX } }}
          title={
            <Stack sx={{ gap: '10px' }}>
              <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: '19px' }}>
                {registrationNumber} er med i {fleets.length} flåter
              </Typography>
              {fleets.map(f => (
                <Stack key={f.name} direction="row" sx={{ gap: '10px', alignItems: 'center' }}>
                  <FleetBadge name={f.name} />
                  <Typography
                    sx={{
                      fontSize: 12,
                      lineHeight: '17px',
                      fontWeight: 400,
                      color: P.textSubdued,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {f.contract ?? 'Lokal flåte – ingen avtale'}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          }
        >
          <ButtonBase
            onClick={() => setOpen(o => !o)}
            aria-label={`${registrationNumber} er med i ${fleets.length} flåter: ${fleets
              .map(f => f.name)
              .join(', ')}`}
            sx={{
              flexShrink: 0,
              // Sketch "Flere flåter": dempet fill, kant border, 12/17 Medium in tekst-svak.
              height: 21,
              px: 1,
              borderRadius: '10px',
              border: `1px solid ${P.border}`,
              bgcolor: P.muted,
              color: P.textSubdued,
              fontSize: 12,
              lineHeight: '17px',
              fontWeight: 500,
              '&.Mui-focusVisible': { outline: `2px solid ${P.text}`, outlineOffset: 2 },
            }}
          >
            +{rest.length}
          </ButtonBase>
        </Tooltip>
      )}
    </Box>
  );
}
