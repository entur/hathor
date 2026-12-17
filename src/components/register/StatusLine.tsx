/**
 * What the last change did, with Undo (sketch 12c). Not the sketch's toast: a toast goes away
 * by itself, before a keyboard or screen reader user can reach its Undo (WCAG 2.2.1). This
 * stays where the change was made until the next one. The page reads it out through its own
 * status region (WCAG 4.1.3); this is the part to see and use.
 */
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ButtonBase, Stack, Typography } from '@mui/material';
import { P } from './registerStyle.ts';
import { PANEL_LINK_SX } from './panelStyle.ts';

/** What the line needs of a message; a page's own status type may carry more. */
export interface StatusMessage {
  /** Changes with every message, so the same words twice still count as new. */
  id: number;
  text: string;
  undo?: () => void;
  /** Where focus goes when it shows: to Undo when the control used is gone, to the message
   *  after Undo. Otherwise it stays put. */
  focus?: 'undo' | 'text';
}

/**
 * The message and its Undo.
 *
 * @param {{ status: StatusMessage }} props the message
 * @returns {JSX.Element} the line
 */
export function StatusLine({ status }: { status: StatusMessage }) {
  const { t } = useTranslation();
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
          {t('register.undo')}
        </ButtonBase>
      )}
    </Stack>
  );
}
