/**
 * The bar over the table while rows are ticked (sketches 12, 12b, 12c): how many, what can be
 * done to them, the last change with Undo, and "Fjern valg". Endre and Eksporter do nothing
 * yet in the prototype.
 */
import { Box, Button, ButtonBase, Stack, Typography } from '@mui/material';
import type { RegisterFleet, RegisterRow } from '../registerData.ts';
import { P } from '../registerStyle.ts';
import type { FleetMode, FleetStatus } from './fleetActions.ts';
import { FleetAction } from './FleetPicker.tsx';
import { PANEL_LINK_SX, SMALL_BUTTON_SX } from './panelStyle.ts';
import { StatusLine } from './StatusLine.tsx';

export interface SelectionBarProps {
  selected: readonly RegisterRow[];
  counts: ReadonlyMap<string, number>;
  onChange: (mode: FleetMode, fleets: RegisterFleet[]) => void;
  /** The last change made here, if any. */
  status: FleetStatus | null;
  onClear: () => void;
}

/**
 * The bar.
 *
 * @param {SelectionBarProps} props the ticked rows, the fleets' sizes, the last change and the handlers
 * @returns {JSX.Element} the bar
 */
export function SelectionBar({ selected, counts, onChange, status, onClear }: SelectionBarProps) {
  return (
    <Stack
      direction="row"
      // A region named by its count, so a screen reader can find the bar and what it is for.
      role="region"
      aria-label={`Handlinger for ${selected.length} valgte`}
      sx={{
        position: 'relative',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 1,
        px: 2,
        py: '10px',
        bgcolor: P.primaryWeak,
        border: `1px solid ${P.borderLight}`,
        borderBottom: 0,
        borderRadius: `${P.controlRadius}px ${P.controlRadius}px 0 0`,
      }}
    >
      <Typography sx={{ fontSize: 14, lineHeight: '20px', fontWeight: 600, mr: '20px' }}>
        {selected.length} valgt
      </Typography>
      <FleetAction mode="add" vehicles={selected} counts={counts} onChange={onChange} />
      <FleetAction mode="remove" vehicles={selected} counts={counts} onChange={onChange} />
      <Button variant="outlined" size="small" sx={SMALL_BUTTON_SX}>
        Endre
      </Button>
      <Button variant="outlined" size="small" sx={SMALL_BUTTON_SX}>
        Eksporter
      </Button>
      <Box sx={{ flexGrow: 1 }} />
      {status && <StatusLine status={status} />}
      <ButtonBase onClick={onClear} sx={{ ...PANEL_LINK_SX, ml: 1.5 }}>
        Fjern valg
      </ButtonBase>
    </Stack>
  );
}
