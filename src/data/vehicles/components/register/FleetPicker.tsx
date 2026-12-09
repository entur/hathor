/**
 * The body of "Legg i flåte" and "Fjern fra flåte": the fleets as checkboxes (a few choices:
 * checkboxes, not a list to open; Aksel, GOV.UK), a note on what happens, Cancel and a button
 * that says what it does. Nothing chosen and the button pressed: an error that says how to
 * fix it, the button never greyed out (GOV.UK, Aksel).
 */
import { useId, useMemo, useState } from 'react';
import { Box, Button, Checkbox, Stack, TextField, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { P } from '../../../../components/register/registerStyle.ts';
import {
  CHECKBOX_SX,
  SMALL,
  SMALL_BUTTON_SX,
  SMALL_FILLED_SX,
} from '../../../../components/register/panelStyle.ts';
import type { Fleet } from '../../../fleets/types/fleet.ts';
import type { FleetMode } from '../../../fleets/utils/fleetChange.ts';
import { fleetName, type VehicleRegisterRow } from './vehicleRegisterRow.ts';

/** More fleets than this, and a field to find one. */
const SEARCH_FROM = 7;

export interface FleetPickerProps {
  mode: FleetMode;
  /** The vehicles it is for: the selected rows, or the one in the details panel. */
  vehicles: readonly VehicleRegisterRow[];
  /** The fleets that can be chosen: the organisation's own physical fleets. */
  fleets: readonly Fleet[];
  /** The panel's heading id, which names the list of fleets. */
  titleId: string;
  onConfirm: (fleets: Fleet[]) => void;
  onCancel: () => void;
}

/**
 * The fleet choice.
 *
 * @param {FleetPickerProps} props the mode, the vehicles, the fleets and the handlers
 * @returns {JSX.Element} the list, the note and the buttons
 */
export function FleetPicker({
  mode,
  vehicles,
  fleets: ownFleets,
  titleId,
  onConfirm,
  onCancel,
}: FleetPickerProps) {
  const { t } = useTranslation();
  const n = vehicles.length;
  // How many of these vehicles each fleet holds already.
  const inCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const v of vehicles)
      for (const f of v.fleets) counts.set(f.id, (counts.get(f.id) ?? 0) + 1);
    return counts;
  }, [vehicles]);
  const inCount = (f: Fleet) => inCounts.get(f.id) ?? 0;
  // Remove: only the fleets they are in. Add: every fleet of one's own.
  const fleets = mode === 'add' ? ownFleets : ownFleets.filter(f => inCount(f) > 0);
  // One fleet to take them out of: it is the choice already.
  const [picked, setPicked] = useState<string[]>(() =>
    mode === 'remove' && fleets.length === 1 ? [fleets[0].id] : []
  );
  const [find, setFind] = useState('');
  const [error, setError] = useState(false);
  const errorId = useId();
  const needle = find.trim().toLowerCase();
  const shown = fleets.filter(f => !needle || fleetName(f).toLowerCase().includes(needle));
  const chosen = fleets.filter(f => picked.includes(f.id));
  const toggle = (id: string) => {
    setError(false);
    setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]));
  };

  if (fleets.length === 0)
    return (
      <>
        <Typography sx={{ fontSize: 14, lineHeight: '20px' }}>
          {mode === 'add'
            ? t('register.picker.noFleetsToAdd')
            : t('register.picker.notInAny', { count: n })}
        </Typography>
        <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
          <Button variant="outlined" size="small" onClick={onCancel} sx={SMALL_BUTTON_SX}>
            {t('register.picker.close')}
          </Button>
        </Stack>
      </>
    );

  const notIn = vehicles.filter(v => v.fleets.length === 0).length;
  const note =
    mode === 'add'
      ? t('register.picker.addNote')
      : [
          n > 1 && t('register.picker.removeNoteMany'),
          notIn > 0 && t('register.picker.removeNoteNotIn', { count: notIn }),
        ]
          .filter(Boolean)
          .join(' ');
  const confirmLabel = chosen.length
    ? t(mode === 'add' ? 'register.picker.addTo' : 'register.picker.removeFrom', {
        fleets:
          chosen.length === 1
            ? fleetName(chosen[0])
            : t('register.picker.fleetCount', { count: chosen.length }),
      })
    : t(mode === 'add' ? 'register.picker.addToFleet' : 'register.picker.removeFromFleet');

  return (
    <>
      {fleets.length > SEARCH_FROM && (
        <TextField
          variant="filled"
          size="small"
          fullWidth
          label={t('register.picker.find')}
          value={find}
          onChange={e => setFind(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      )}
      {/* The heading names the choices as a group; the error, when there is one, describes it. */}
      <Box role="group" aria-labelledby={titleId} aria-describedby={error ? errorId : undefined}>
        <Stack component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {shown.map(f => {
            const has = inCount(f);
            // Add: in already, all of them; nothing to do, so shown ticked and locked.
            const done = mode === 'add' && has === n;
            const checked = done || picked.includes(f.id);
            const agreement = f.contractNumber
              ? t('register.fleet.contract', { number: f.contractNumber })
              : t('register.fleet.noContract');
            const meta =
              mode === 'add'
                ? `${agreement} · ${t('register.picker.vehicleCount', { count: f.memberIds.length })}`
                : n > 1
                  ? `${t('register.picker.ofSelected', { count: has })} · ${agreement}`
                  : agreement;
            const already =
              mode === 'add' && has > 0
                ? has < n
                  ? t('register.picker.someIn', { has, n })
                  : t('register.picker.allIn', { count: n })
                : null;
            return (
              <Box
                component="li"
                key={f.id}
                sx={{ borderBottom: `1px solid ${P.borderLight}`, py: '10px' }}
              >
                <Box
                  component="label"
                  sx={{ display: 'flex', gap: '12px', alignItems: 'flex-start', cursor: 'pointer' }}
                >
                  <Checkbox
                    checked={checked}
                    disabled={done}
                    onChange={() => toggle(f.id)}
                    sx={CHECKBOX_SX}
                  />
                  <Stack sx={{ flex: 1, minWidth: 0 }}>
                    {/* Name and agreement on one line; the agreement goes under the name when the
                        panel is too narrow for both (WCAG 1.4.10). */}
                    <Stack
                      direction="row"
                      sx={{
                        flexWrap: 'wrap',
                        columnGap: '12px',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Typography
                        sx={{
                          flex: '1 1 auto',
                          fontSize: 14,
                          lineHeight: '20px',
                          fontWeight: checked ? 500 : 400,
                        }}
                      >
                        {fleetName(f)}
                      </Typography>
                      <Typography sx={{ ...SMALL, whiteSpace: 'nowrap' }}>{meta}</Typography>
                    </Stack>
                    {already && <Typography sx={SMALL}>{already}</Typography>}
                  </Stack>
                </Box>
              </Box>
            );
          })}
          {shown.length === 0 && (
            <Typography component="li" sx={{ ...SMALL, py: '10px' }}>
              {t('register.picker.noMatch', { find: find.trim() })}
            </Typography>
          )}
        </Stack>
      </Box>
      {error && (
        <Typography id={errorId} sx={{ fontSize: 14, lineHeight: '20px', color: 'error.main' }}>
          {t('register.picker.chooseOne')}
        </Typography>
      )}
      {note && <Typography sx={SMALL}>{note}</Typography>}
      <Stack direction="row" sx={{ gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <Button variant="outlined" size="small" onClick={onCancel} sx={SMALL_BUTTON_SX}>
          {t('register.picker.cancel')}
        </Button>
        <Button
          variant="contained"
          size="small"
          disableElevation
          onClick={e => {
            if (chosen.length) return onConfirm(chosen);
            setError(true);
            // Back to the list, which now carries the error (Aksel: the fix starts there).
            e.currentTarget
              .closest('[role="dialog"]')
              ?.querySelector<HTMLElement>('[role="group"] input:not(:disabled)')
              ?.focus();
          }}
          sx={SMALL_FILLED_SX}
        >
          {confirmLabel}
        </Button>
      </Stack>
    </>
  );
}
