import { memo } from 'react';
import { Box } from '@mui/material';
import fleetIcon from './fleet-icon.svg';
import { P } from './registerStyle.ts';

/**
 * The sketch's fleet badge (Flåtemerke v5): fleet icon + name on the weak primary fill,
 * 12 px navy text, round ends. Shrinks with an ellipsis in a narrow cell.
 *
 * @param {{ name: string }} props the fleet's name
 * @returns {JSX.Element} the badge
 */
export const FleetBadge = memo(function FleetBadge({ name }: { name: string }) {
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
        // Regular: in a table the badges are context, the registration number leads (squint test).
        fontWeight: 400,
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
});
