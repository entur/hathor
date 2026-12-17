/**
 * The bar over the table while rows are ticked (sketches 12, 12b, 12c): how many, what can be
 * done to them, the last change with Undo, "Vis bare valgte" and "Fjern valg". Endre kjøretøy
 * and Eksporter do nothing yet in the prototype.
 */
import { Box, Button, ButtonBase, Stack, Typography } from '@mui/material';
import type { RegisterFleet, RegisterRow } from '../registerData.ts';
import { P } from '../../../components/register/registerStyle.ts';
import type { FleetMode, FleetStatus } from './fleetActions.ts';
import { FleetAction } from './FleetPicker.tsx';
import { PANEL_LINK_SX, SMALL_BUTTON_SX } from '../../../components/register/panelStyle.ts';
import { StatusLine } from '../../../components/register/StatusLine.tsx';

export interface SelectionBarProps {
  selected: readonly RegisterRow[];
  counts: ReadonlyMap<string, number>;
  onChange: (mode: FleetMode, fleets: RegisterFleet[]) => void;
  /** The last change made here, if any. */
  status: FleetStatus | null;
  onClear: () => void;
  /** The list shows only the ticked rows, and how to switch. */
  onlyTicked: { on: boolean; toggle: () => void };
}

/**
 * The bar.
 *
 * @param {SelectionBarProps} props the ticked rows, the fleets' sizes, the last change and the handlers
 * @returns {JSX.Element} the bar
 */
export function SelectionBar({
  selected,
  counts,
  onChange,
  status,
  onClear,
  onlyTicked,
}: SelectionBarProps) {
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
      <Typography sx={{ fontSize: 14, lineHeight: '20px', fontWeight: 600 }}>
        {selected.length} valgt
      </Typography>
      {/* The ticked rows can be anywhere in the list: one click shows just them, so you see what
          an action will reach (NN/g complex apps #4; Nielsen #1). A toggle button: its name
          stays, aria-pressed says the state (WAI-ARIA APG Button). */}
      <ButtonBase
        aria-pressed={onlyTicked.on}
        onClick={onlyTicked.toggle}
        sx={{ ...PANEL_LINK_SX, mr: '20px', textDecoration: onlyTicked.on ? 'none' : 'underline' }}
      >
        {/* The tick shows the state to the eye; aria-pressed says it to a screen reader. */}
        {onlyTicked.on && <span aria-hidden="true">✓&nbsp;</span>}
        Vis bare valgte
      </ButtonBase>
      <FleetAction mode="add" vehicles={selected} counts={counts} onChange={onChange} />
      <FleetAction mode="remove" vehicles={selected} counts={counts} onChange={onChange} />
      <Button variant="outlined" size="small" sx={SMALL_BUTTON_SX}>
        Endre kjøretøy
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
