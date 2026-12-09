import { memo } from 'react';
/** Cells of the Flåter view: the fleet's kind as a badge and "Koblet til". */
import { Box, Stack, Typography } from '@mui/material';
import LinkIcon from '@mui/icons-material/Link';
import { useTranslation } from 'react-i18next';
import { P } from '../../../../components/register/registerStyle.ts';
import type { VehicleTypeKind } from '../../../vehicle-types/types/vehicleTypeTypes.ts';
import type { FleetRegisterRow } from './fleetRegisterRow.ts';

/** The fleet's kind as a badge: contract fleets in the sketch's yellow, fleets in lavender. */
export const KindBadge = memo(function KindBadge({ kind }: { kind: VehicleTypeKind }) {
  const { t } = useTranslation();
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
      <Box
        component="span"
        sx={{
          px: '10px',
          py: '3px',
          borderRadius: '12px',
          fontSize: 12,
          lineHeight: '17px',
          // Regular: the fleet's name, not its kind, stands out in the row (squint test).
          fontWeight: 400,
          color: P.text,
          bgcolor: kind === 'CONTRACTUAL' ? P.contractWeak : P.primaryWeak,
        }}
      >
        {t(`register.fleets.kind.${kind}`)}
      </Box>
    </Box>
  );
});

/** "Koblet til": the fleet on the other side of the contract number, or that there is none. */
export const LinkCell = memo(function LinkCell({ link }: { link: FleetRegisterRow['link'] }) {
  const { t } = useTranslation();
  if (!link)
    return (
      <Stack sx={{ justifyContent: 'center', height: '100%' }}>
        <Typography sx={{ fontSize: 12, lineHeight: '17px', color: P.textSubdued }}>
          {t('register.fleets.noLink')}
        </Typography>
      </Stack>
    );
  return (
    <Stack direction="row" sx={{ gap: 1, alignItems: 'center', height: '100%' }}>
      <LinkIcon sx={{ fontSize: 16, color: P.text }} aria-hidden />
      <Stack sx={{ justifyContent: 'center', minWidth: 0 }}>
        <Typography
          sx={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, whiteSpace: 'normal' }}
        >
          {link.name}
        </Typography>
        <Typography
          sx={{ fontSize: 12, lineHeight: '17px', color: P.textSubdued, whiteSpace: 'normal' }}
        >
          {t(`register.fleets.kind.${link.kind}`)} · {link.owner}
        </Typography>
      </Stack>
    </Stack>
  );
});
