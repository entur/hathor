/**
 * The body of "Legg i flåte" and "Fjern fra flåte" (sketches 12, 12b): the fleets as
 * checkboxes (a few choices: checkboxes, not a list to open; Aksel, GOV.UK), a note on what
 * happens, Cancel and a button that says what it does. Nothing is chosen and the button
 * pressed: an error that says how to fix it, the button never greyed out (GOV.UK, Aksel).
 */
import AddIcon from '@mui/icons-material/Add';
import { useId, useMemo, useState, type ElementType } from 'react';
import { Box, Button, ButtonBase, Checkbox, Stack, TextField, Typography } from '@mui/material';
import { OWN_FLEETS, type RegisterFleet, type RegisterRow } from '../registerData.ts';
import { P } from '../../../components/register/registerStyle.ts';
import { ActionPanel } from '../../../components/register/ActionPanel.tsx';
import {
  agreementText,
  fleetCounts,
  fleetsText,
  vehiclesText,
  type FleetMode,
} from './fleetActions.ts';
import {
  CHECKBOX_SX,
  PANEL_LINK_SX,
  SMALL,
  SMALL_BUTTON_SX,
  SMALL_FILLED_SX,
} from '../../../components/register/panelStyle.ts';

/** More fleets than this, and a field to find one (sketch 12 has one at any length). */
const SEARCH_FROM = 7;

export interface FleetPickerProps {
  mode: FleetMode;
  /** The vehicles it is for: the selected rows, or the one in the details panel. */
  vehicles: readonly RegisterRow[];
  /** How many vehicles each fleet holds now. */
  counts: ReadonlyMap<string, number>;
  /** The panel's heading id, which names the list of fleets. */
  titleId: string;
  onConfirm: (fleets: RegisterFleet[]) => void;
  onCancel: () => void;
}

/**
 * The fleet choice.
 *
 * @param {FleetPickerProps} props the mode, the vehicles, the fleets' sizes and the handlers
 * @returns {JSX.Element} the list, the note and the buttons
 */
export function FleetPicker({
  mode,
  vehicles,
  counts,
  titleId,
  onConfirm,
  onCancel,
}: FleetPickerProps) {
  const n = vehicles.length;
  // How many of these vehicles each fleet holds already.
  const inCounts = useMemo(() => fleetCounts(vehicles), [vehicles]);
  const inCount = (f: RegisterFleet) => inCounts.get(f.name) ?? 0;
  // Remove: only the fleets they are in. Add: every fleet of one's own.
  const fleets = mode === 'add' ? OWN_FLEETS : OWN_FLEETS.filter(f => inCount(f) > 0);
  // One fleet to take them out of: it is the choice already (sketch 12b).
  const [picked, setPicked] = useState<string[]>(() =>
    mode === 'remove' && fleets.length === 1 ? [fleets[0].name] : []
  );
  const [find, setFind] = useState('');
  const [error, setError] = useState(false);
  const errorId = useId();
  const needle = find.trim().toLowerCase();
  const shown = fleets.filter(f => !needle || f.name.toLowerCase().includes(needle));
  const chosen = fleets.filter(f => picked.includes(f.name));
  const toggle = (name: string) => {
    setError(false);
    setPicked(p => (p.includes(name) ? p.filter(x => x !== name) : [...p, name]));
  };

  if (fleets.length === 0)
    return (
      <>
        <Typography sx={{ fontSize: 14, lineHeight: '20px' }}>
          {n === 1
            ? 'Kjøretøyet er ikke med i noen flåte.'
            : 'Ingen av de valgte er med i noen flåte.'}
        </Typography>
        <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
          <Button variant="outlined" size="small" onClick={onCancel} sx={SMALL_BUTTON_SX}>
            Lukk
          </Button>
        </Stack>
      </>
    );

  const notIn = vehicles.filter(v => v.fleets.length === 0).length;
  const withAgreement = fleets.some(f => f.contract);
  const note =
    mode === 'add'
      ? 'Bare flåter vises her. Kontraktsflåter inneholder krav, ikke kjøretøy. Kjøretøyene blir værende i flåtene de allerede er i.'
      : [
          n > 1 && 'Bare flåtene de valgte kjøretøyene er med i, vises her.',
          notIn > 0 && `${notIn} av de valgte er ikke i noen flåte.`,
          withAgreement &&
            'Fjerner du kjøretøy fra en flåte med avtale, telles de ikke lenger mot kravene.',
        ]
          .filter(Boolean)
          .join(' ');
  const verb = mode === 'add' ? 'Legg i' : 'Fjern fra';
  const confirmLabel = chosen.length ? `${verb} ${fleetsText(chosen)}` : `${verb} flåte`;

  return (
    <>
      {fleets.length > SEARCH_FROM && (
        <TextField
          variant="filled"
          size="small"
          fullWidth
          label="Søk etter flåte"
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
            const checked = done || picked.includes(f.name);
            const meta =
              mode === 'add'
                ? `${agreementText(f)} · ${counts.get(f.name) ?? 0} kjøretøy`
                : n > 1
                  ? `${has} av de valgte · ${agreementText(f)}`
                  : agreementText(f);
            const already = mode === 'add' && has > 0 && alreadyText(has, n);
            return (
              <Box
                component="li"
                key={f.name}
                sx={{ borderBottom: `1px solid ${P.borderLight}`, py: '10px' }}
              >
                <Box
                  component="label"
                  sx={{ display: 'flex', gap: '12px', alignItems: 'flex-start', cursor: 'pointer' }}
                >
                  <Checkbox
                    checked={checked}
                    disabled={done}
                    onChange={() => toggle(f.name)}
                    sx={CHECKBOX_SX}
                  />
                  <Stack sx={{ flex: 1, minWidth: 0 }}>
                    {/* Name and agreement on one line, as the sketch; the agreement goes under
                        the name when the panel is too narrow for both (WCAG 1.4.10). */}
                    <Stack
                      direction="row"
                      sx={{
                        flexWrap: 'wrap',
                        columnGap: '12px',
                        alignItems: 'baseline',
                        // One line: name left, agreement right. Wrapped: the agreement starts
                        // under the name, as a second line.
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
                        {f.name}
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
              Ingen flåte heter «{find.trim()}».
            </Typography>
          )}
        </Stack>
      </Box>
      {mode === 'add' && (
        // A real button that does nothing yet: making fleets comes later.
        <ButtonBase sx={{ ...PANEL_LINK_SX, alignSelf: 'flex-start' }}>+ Ny flåte</ButtonBase>
      )}
      {error && (
        <Typography id={errorId} sx={{ fontSize: 14, lineHeight: '20px', color: 'error.main' }}>
          Velg minst én flåte.
        </Typography>
      )}
      {note && <Typography sx={SMALL}>{note}</Typography>}
      <Stack direction="row" sx={{ gap: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <Button variant="outlined" size="small" onClick={onCancel} sx={SMALL_BUTTON_SX}>
          Avbryt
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

/** "2 av 3 er med allerede"; all of them: "Er med allerede". */
const alreadyText = (has: number, n: number) => {
  if (has < n) return `${has} av ${n} er med allerede`;
  return n === 1 ? 'Er med allerede' : 'Alle de valgte er med allerede';
};

export interface FleetActionProps {
  mode: FleetMode;
  vehicles: readonly RegisterRow[];
  counts: ReadonlyMap<string, number>;
  onChange: (mode: FleetMode, fleets: RegisterFleet[]) => void;
  headingAs?: ElementType;
  underButton?: boolean;
}

/**
 * "Legg i flåte" or "Fjern fra flåte": the button and its panel with the fleet choice, which
 * closes once the change is made.
 *
 * @param {FleetActionProps} props the mode, the vehicles, the fleets' sizes and the handler
 * @returns {JSX.Element} the button and its panel
 */
export function FleetAction({
  mode,
  vehicles,
  counts,
  onChange,
  headingAs,
  underButton,
}: FleetActionProps) {
  const who = vehiclesText(vehicles);
  return (
    <ActionPanel
      label={mode === 'add' ? 'Legg i flåte' : 'Fjern fra flåte'}
      icon={mode === 'add' ? <AddIcon aria-hidden /> : undefined}
      title={mode === 'add' ? `Legg ${who} i flåte` : `Fjern ${who} fra flåte`}
      headingAs={headingAs}
      underButton={underButton}
    >
      {(close, titleId) => (
        <FleetPicker
          mode={mode}
          vehicles={vehicles}
          counts={counts}
          titleId={titleId}
          onCancel={close}
          onConfirm={fleets => {
            onChange(mode, fleets);
            close();
          }}
        />
      )}
    </ActionPanel>
  );
}
