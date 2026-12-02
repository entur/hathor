/**
 * What the last change did, with Undo (sketch 12c). Not the sketch's toast: a toast goes away
 * by itself, before a keyboard or screen reader user can reach its Undo (WCAG 2.2.1). This
 * stays where the change was made until the next one. The page reads it out through its own
 * status region (WCAG 4.1.3); this is the part to see and use.
 */
import { useEffect, useRef } from 'react';
import { ButtonBase, Stack, Typography } from '@mui/material';
import { P } from '../registerStyle.ts';
import type { FleetStatus } from './fleetActions.ts';
import { PANEL_LINK_SX } from './panelStyle.ts';

/**
 * The message and its Undo.
 *
 * @param {{ status: FleetStatus }} props the message
 * @returns {JSX.Element} the line
 */
export function StatusLine({ status }: { status: FleetStatus }) {
  const text = useRef<HTMLParagraphElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    (status.focus === 'undo' ? undo : status.focus === 'text' ? text : null)?.current?.focus();
  }, [status.id, status.focus]);
  return (
    <Stack
      direction="row"
      sx={{ gap: '12px', alignItems: 'baseline', flexWrap: 'wrap', minWidth: 0 }}
    >
      <Typography
        ref={text}
        tabIndex={-1}
        sx={{
          fontSize: 14,
          lineHeight: '20px',
          color: P.text,
          // Focus lands here only after Undo, so the reader is not lost; text is no control.
          '&:focus': { outline: 'none' },
        }}
      >
        {status.text}
      </Typography>
      {status.undo && (
        <ButtonBase
          ref={undo}
          onClick={status.undo}
          sx={{ ...PANEL_LINK_SX, textDecoration: 'underline' }}
        >
          Angre
        </ButtonBase>
      )}
    </Stack>
  );
}
