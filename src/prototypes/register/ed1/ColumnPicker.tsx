import { useId, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  Popover,
  Stack,
  Typography,
} from '@mui/material';
import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined';
import { P } from '../registerStyle.ts';

export interface PickerColumn {
  key: string;
  label: string;
}

export interface ColumnPickerProps {
  /** Shown always, ticked and locked (sketch: "Alltid synlig"). */
  fixed: readonly PickerColumn[];
  /** The rest, in order (sketch: under "Kjøretøy"). */
  optional: readonly PickerColumn[];
  visible: readonly string[];
  /** The columns shown before anyone picked: "Tilbakestill til standard". */
  defaults: readonly string[];
  onChange: (next: string[]) => void;
}

/**
 * "Velg kolonner" (sketch 01c): a button that opens a panel of column checkboxes, the fixed
 * ones locked at the top. Every tick applies at once; "Ferdig" only closes. Left out of the
 * sketch for now: searching fields and dragging to reorder.
 *
 * @param {ColumnPickerProps} props the columns, the shown ones, the defaults and the handler
 * @returns {JSX.Element} the button and its panel
 */
export function ColumnPicker({ fixed, optional, visible, defaults, onChange }: ColumnPickerProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  // Room under the button: the panel never taller, so it opens below the button, not over it.
  const [maxHeight, setMaxHeight] = useState(0);
  const panelId = useId();
  const titleId = useId();
  const shown = fixed.length + optional.filter(c => visible.includes(c.key)).length;
  const toggle = (key: string) =>
    onChange(visible.includes(key) ? visible.filter(k => k !== key) : [...visible, key]);
  const groupLabel = (text: string) => (
    <Typography
      variant="caption"
      sx={{ color: P.textSubdued, textTransform: 'uppercase', letterSpacing: 0.5 }}
    >
      {text}
    </Typography>
  );

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<ViewColumnOutlinedIcon />}
        aria-haspopup="dialog"
        aria-expanded={anchor ? 'true' : 'false'}
        aria-controls={anchor ? panelId : undefined}
        onClick={e => {
          setMaxHeight(window.innerHeight - e.currentTarget.getBoundingClientRect().bottom - 32);
          setAnchor(e.currentTarget);
        }}
      >
        Velg kolonner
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
              color: P.text,
              maxHeight,
              display: 'flex',
              flexDirection: 'column',
            },
          },
        }}
      >
        <Stack direction="row" sx={{ alignItems: 'baseline', px: 2, pt: 2, pb: 1 }}>
          <Typography id={titleId} sx={{ fontWeight: 600, flexGrow: 1 }}>
            Velg kolonner
          </Typography>
          <Typography variant="caption" sx={{ color: P.textSubdued }}>
            {shown} av {fixed.length + optional.length} vises
          </Typography>
        </Stack>
        <Divider />
        {/* The list scrolls when the panel runs out of room; title and buttons stay. */}
        <Stack sx={{ px: 2, py: 1, overflowY: 'auto', minHeight: 0, flex: 1 }}>
          {groupLabel('Alltid synlig')}
          {fixed.map(c => (
            <FormControlLabel key={c.key} control={<Checkbox checked disabled />} label={c.label} />
          ))}
          <Box sx={{ mt: 1 }}>{groupLabel('Kjøretøy')}</Box>
          {optional.map(c => (
            <FormControlLabel
              key={c.key}
              control={
                <Checkbox checked={visible.includes(c.key)} onChange={() => toggle(c.key)} />
              }
              label={c.label}
            />
          ))}
        </Stack>
        <Divider />
        <Stack direction="row" sx={{ alignItems: 'center', px: 2, py: 1.5, gap: 1 }}>
          <Button variant="text" onClick={() => onChange([...defaults])} sx={{ mr: 'auto' }}>
            Tilbakestill til standard
          </Button>
          <Button variant="contained" onClick={() => setAnchor(null)}>
            Ferdig
          </Button>
        </Stack>
      </Popover>
    </>
  );
}
