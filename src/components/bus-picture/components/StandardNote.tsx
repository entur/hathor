import { Box, type SxProps, type Theme } from '@mui/material';
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded';
import { useTranslation } from 'react-i18next';
import type { BusFallback } from '../utils/standardBus.ts';

/**
 * "Drawn with standard length, width": which dims of the picture are the default's, not
 * the record's. Nothing when all are the record's.
 *
 * @param {{ fallback: BusFallback[], sx?: SxProps<Theme> }} props
 *   `toBusInput`'s fallback, and where the host places the note
 * @returns {JSX.Element | null} the note
 */
export function StandardNote({ fallback, sx }: { fallback: BusFallback[]; sx?: SxProps<Theme> }) {
  const { t } = useTranslation();
  if (fallback.length === 0) return null;
  return (
    <Box
      role="note"
      sx={[
        {
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          px: 1,
          py: 0.25,
          borderRadius: 1,
          bgcolor: 'background.paper',
          color: 'text.primary',
          typography: 'caption',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <WarningAmberRounded fontSize="inherit" sx={{ color: 'warning.main' }} aria-hidden />
      {t('busPicture.standard', {
        dims: fallback.map(d => t(`busPicture.dim.${d}`)).join(', '),
      })}
    </Box>
  );
}
