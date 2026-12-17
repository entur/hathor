import { useId, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  Popover,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import { P } from './registerStyle.ts';
import { CHECKBOX_SX, POPUP_SX } from './panelStyle.ts';

export interface PickerColumn {
  key: string;
  label: string;
}

/** A heading in the panel and the columns under it (sketch: "Kjøretøy", "Modell"). */
export interface PickerGroup {
  label: string;
  columns: readonly PickerColumn[];
}

export interface ColumnPickerProps {
  /** Shown always, ticked and locked (sketch: "Alltid synlig"). */
  fixed: readonly PickerColumn[];
  groups: readonly PickerGroup[];
  visible: readonly string[];
  /** The columns shown before anyone picked: "Tilbakestill til standard". */
  defaults: readonly string[];
  onChange: (next: string[]) => void;
}

/** The column panel is never shorter: its title, a few rows and its buttons stay usable. */
const MIN_PANEL_PX = 280;

// Sketch 01c: one row of the list — 34 px, 14 px Regular label, 10 px from box to label.
const ROW_SX = {
  m: 0,
  height: 34,
  flexShrink: 0, // the list scrolls; its rows keep their height
  gap: '10px',
  pl: 1,
  pr: '12px',
  '& .MuiFormControlLabel-label': { fontSize: 14, lineHeight: '20px' },
  '& .MuiCheckbox-root': CHECKBOX_SX,
} as const;

/**
 * "Velg kolonner" (sketch 01c): a button that opens a panel of column checkboxes — the fixed
 * ones locked at the top, the rest in groups, a field to find a column. Every tick applies at
 * once; "Ferdig" only closes. Opens below its button (the designer's call; the sketch has it
 * over the button). Left out of the sketch for now: dragging to reorder, and its
 * "Fremdrift og miljø" group (the prototype has no such fields).
 *
 * @param {ColumnPickerProps} props the columns, the shown ones, the defaults and the handler
 * @returns {JSX.Element} the button and its panel
 */
export function ColumnPicker({ fixed, groups, visible, defaults, onChange }: ColumnPickerProps) {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  // Room under the button: the panel never taller, so it opens below the button, not over it.
  const [maxHeight, setMaxHeight] = useState(0);
  const [find, setFind] = useState('');
  // Measured before the panel paints, and again on resize. Never below MIN_PANEL_PX: on a
  // short or zoomed screen the panel then reaches past the bottom (or MUI moves it up)
  // rather than shrinking to a sliver nobody can use.
  useLayoutEffect(() => {
    if (!anchor) return;
    const fit = () =>
      setMaxHeight(
        Math.max(MIN_PANEL_PX, window.innerHeight - anchor.getBoundingClientRect().bottom - 32)
      );
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [anchor]);
  const panelId = useId();
  const titleId = useId();
  const all = groups.flatMap(g => g.columns);
  const shown = fixed.length + all.filter(c => visible.includes(c.key)).length;
  const needle = find.trim().toLowerCase();
  const matches = (c: PickerColumn) => !needle || c.label.toLowerCase().includes(needle);
  const toggle = (key: string) =>
    onChange(visible.includes(key) ? visible.filter(k => k !== key) : [...visible, key]);
  const heading = (text: string) => (
    <Typography
      component="h3"
      sx={{
        fontSize: 11,
        lineHeight: '16px',
        fontWeight: 500,
        textTransform: 'uppercase',
        color: P.textSubdued,
        mt: 1.5,
        mb: 0.5,
      }}
    >
      {text}
    </Typography>
  );

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<ViewColumnOutlinedIcon sx={{ fontSize: '18px !important' }} />}
        aria-haspopup="dialog"
        aria-expanded={anchor ? 'true' : 'false'}
        aria-controls={anchor ? panelId : undefined}
        onClick={e => setAnchor(e.currentTarget)}
        // Sketch: 1.5 px border in primær, 8 px in front of the icon, 18 px after the text.
        sx={{
          borderWidth: '1.5px',
          borderColor: P.text,
          pl: '8px !important',
          pr: '18px !important',
          '& .MuiButton-startIcon': { ml: 0, mr: 1 },
        }}
      >
        {t('register.columns.button')}
      </Button>
      <Popover
        id={panelId}
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-labelledby': titleId,
            sx: {
              width: 380,
              mt: 1,
              ...POPUP_SX,
              maxHeight,
              display: 'flex',
              flexDirection: 'column',
              borderRadius: '10px',
              '& .MuiDivider-root': { borderColor: P.borderLight },
            },
          },
        }}
      >
        <Box sx={{ pt: 2, px: '18px', pb: '12px' }}>
          <Stack direction="row" sx={{ alignItems: 'baseline', mb: 1.5 }}>
            <Typography id={titleId} component="h2" sx={{ fontWeight: 600, flexGrow: 1 }}>
              {t('register.columns.button')}
            </Typography>
            <Typography sx={{ fontSize: 12, color: P.textSubdued }}>
              {t('register.columns.shown', { shown, total: fixed.length + all.length })}
            </Typography>
          </Stack>
          <TextField
            variant="filled"
            size="small"
            fullWidth
            label={t('register.columns.find')}
            value={find}
            onChange={e => setFind(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Box>
        <Divider />
        {/* The list scrolls when the panel runs out of room; title and buttons stay. */}
        <Stack sx={{ px: '10px', pb: 1, overflowY: 'auto', minHeight: 0, flex: 1, maxHeight: 380 }}>
          {heading(t('register.columns.alwaysVisible'))}
          {fixed.filter(matches).map(c => (
            <FormControlLabel
              key={c.key}
              sx={{
                ...ROW_SX,
                // Locked: the label subdued; a lock at the end.
                '& .MuiFormControlLabel-label.Mui-disabled': { color: P.textSubdued, flex: 1 },
              }}
              control={<Checkbox checked disabled />}
              label={
                <Stack direction="row" sx={{ alignItems: 'center' }}>
                  <Box component="span" sx={{ flex: 1 }}>
                    {c.label}
                  </Box>
                  <LockOutlinedIcon
                    titleAccess={t('register.columns.locked')}
                    sx={{ fontSize: 14, color: P.textSubdued }}
                  />
                </Stack>
              }
            />
          ))}
          {groups.map(g => {
            const cols = g.columns.filter(matches);
            if (cols.length === 0) return null;
            return (
              <Box key={g.label} role="group" aria-label={g.label}>
                {heading(g.label)}
                <Stack>
                  {cols.map(c => (
                    <FormControlLabel
                      key={c.key}
                      sx={ROW_SX}
                      control={
                        <Checkbox
                          checked={visible.includes(c.key)}
                          onChange={() => toggle(c.key)}
                        />
                      }
                      label={c.label}
                    />
                  ))}
                </Stack>
              </Box>
            );
          })}
          {needle && fixed.concat(all).every(c => !matches(c)) && (
            <Typography sx={{ fontSize: 14, color: P.textSubdued, mt: 1.5, px: 1 }}>
              {t('register.columns.noMatch', { find: find.trim() })}
            </Typography>
          )}
        </Stack>
        <Divider />
        <Stack direction="row" sx={{ alignItems: 'center', px: '18px', py: '12px', gap: 1 }}>
          <Button
            variant="text"
            onClick={() => onChange([...defaults])}
            sx={{ mr: 'auto', fontSize: 14, fontWeight: 500, px: '0 !important' }}
          >
            {t('register.columns.reset')}
          </Button>
          <Button
            variant="contained"
            size="small" // the theme's small button: 32 px, radius 6, as the sketch
            disableElevation
            onClick={() => setAnchor(null)}
            sx={{ px: '14px !important' }}
          >
            {t('register.columns.done')}
          </Button>
        </Stack>
      </Popover>
    </>
  );
}
