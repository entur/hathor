/**
 * The bar over the table while rows are ticked: how many, what can be done to them, the last
 * change with Undo, "Vis bare valgte" and "Fjern valg".
 */
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PANEL_LINK_SX } from '../../../../components/register/panelStyle.ts';
import { P } from '../../../../components/register/registerStyle.ts';
import { StatusLine, type StatusMessage } from '../../../../components/register/StatusLine.tsx';
import type { Fleet } from '../../../fleets/types/fleet.ts';
import type { FleetMode } from '../../../fleets/utils/fleetChange.ts';
import { FleetAction } from './FleetAction.tsx';
import type { VehicleRegisterRow } from './vehicleRegisterRow.ts';

export interface SelectionBarProps {
  selected: readonly VehicleRegisterRow[];
  fleets: readonly Fleet[];
  onChange: (mode: FleetMode, fleets: Fleet[]) => void;
  /** The last change made here, if any. */
  status: StatusMessage | null;
  onClear: () => void;
  /** The list shows only the ticked rows, and how to switch. */
  onlyTicked: { on: boolean; toggle: () => void };
}

/**
 * The bar.
 *
 * @param {SelectionBarProps} props the ticked rows, the fleets, the last change and the handlers
 * @returns {JSX.Element} the bar
 */
export function SelectionBar({
  selected,
  fleets,
  onChange,
  status,
  onClear,
  onlyTicked,
}: SelectionBarProps) {
  const { t } = useTranslation();
  return (
    <Stack
      direction="row"
      // A region named by its count, so a screen reader can find the bar and what it is for.
      role="region"
      aria-label={t('register.bar.label', { count: selected.length })}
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
        {t('register.bar.selected', { count: selected.length })}
      </Typography>
      {/* The ticked rows can be anywhere in the list: one click shows just them, so you see what
          an action will reach. A toggle button: its name stays, aria-pressed says the state. */}
      <ButtonBase
        aria-pressed={onlyTicked.on}
        onClick={onlyTicked.toggle}
        sx={{ ...PANEL_LINK_SX, mr: '20px', textDecoration: onlyTicked.on ? 'none' : 'underline' }}
      >
        {/* The tick shows the state to the eye; aria-pressed says it to a screen reader. */}
        {onlyTicked.on && <span aria-hidden="true">✓&nbsp;</span>}
        {t('register.bar.onlySelected')}
      </ButtonBase>
      <FleetAction mode="add" vehicles={selected} fleets={fleets} onChange={onChange} />
      <FleetAction mode="remove" vehicles={selected} fleets={fleets} onChange={onChange} />
      <Box sx={{ flexGrow: 1 }} />
      {status && <StatusLine status={status} />}
      <ButtonBase onClick={onClear} sx={{ ...PANEL_LINK_SX, ml: 1.5 }}>
        {t('register.bar.clear')}
      </ButtonBase>
    </Stack>
  );
}
