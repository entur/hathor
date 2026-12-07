/**
 * A button that opens a small panel right under it (sketches 12, 12b): a short choice with
 * its own Cancel and confirm, not a modal. The panel follows its button in the page, so it is
 * next in the tab order (WCAG 2.4.3); the rest of the page stays usable. Focus moves into the
 * panel when it opens, and Escape or Cancel brings it back to the button.
 */
import { useEffect, useId, useRef, useState, type ElementType, type ReactNode } from 'react';
import { Box, Button, ClickAwayListener, Typography } from '@mui/material';
import {
  POPUP_SX,
  SMALL_BUTTON_SX,
  SMALL_FILLED_SX,
} from '../../../components/register/panelStyle.ts';

/** The sketch's panel: 360 px. */
const PANEL_PX = 360;

export interface ActionPanelProps {
  label: string;
  /** Before the label, as decoration (aria-hidden): Add on a button that adds. */
  icon?: ReactNode;
  /** The panel's heading, which names it. */
  title: string;
  /** `h2` in the table's bar, `h3` inside the details panel. */
  headingAs?: ElementType;
  /** Under its button (wide screens); otherwise from the left edge of the row it sits in, so
   *  it never runs off a narrow screen or panel. */
  underButton?: boolean;
  /** The panel's body; `close` closes it and gives focus back to the button. */
  children: (close: () => void, titleId: string) => ReactNode;
}

/**
 * The button and its panel.
 *
 * @param {ActionPanelProps} props the button's text, the panel's title and its body
 * @returns {JSX.Element} the button, and the panel while open
 */
export function ActionPanel({
  label,
  icon,
  title,
  headingAs = 'h2',
  underButton = true,
  children,
}: ActionPanelProps) {
  const [open, setOpen] = useState(false);
  // State, not a ref: `close` is handed to the body as it renders.
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const titleId = useId();
  const close = () => {
    setOpen(false);
    button?.focus();
  };
  // Opened: focus to the panel's first control, so the choice starts there.
  useEffect(() => {
    if (open)
      panel.current
        ?.querySelector<HTMLElement>(
          'input:not(:disabled), button:not(:disabled), [href], [tabindex="0"]'
        )
        ?.focus();
  }, [open]);

  return (
    // Listens for a click outside only while open.
    <ClickAwayListener
      mouseEvent={open ? 'onClick' : false}
      touchEvent={open ? 'onTouchEnd' : false}
      onClickAway={() => setOpen(false)}
    >
      <Box
        // Escape on the button or in the panel closes the panel, and only that: not the
        // details panel around it too.
        onKeyDown={e => {
          if (open && e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            close();
          }
        }}
        sx={{ position: underButton ? { xs: 'static', sm: 'relative' } : 'static' }}
      >
        <Button
          ref={setButton}
          variant={open ? 'contained' : 'outlined'}
          size="small"
          disableElevation
          // The theme's focus ring only, not the ripple's grey pill as well.
          disableFocusRipple
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          onClick={() => setOpen(o => !o)}
          sx={open ? SMALL_FILLED_SX : SMALL_BUTTON_SX}
          startIcon={icon}
        >
          {label}
        </Button>
        {open && (
          <Box
            ref={panel}
            id={panelId}
            // A non-modal dialog: named by its heading, nothing behind it made inert.
            role="dialog"
            aria-labelledby={titleId}
            sx={{
              position: 'absolute',
              // 1 px under the bar, as the sketch: from the button (10 px above the bar's
              // edge) on wide screens, from the row it sits in otherwise.
              top: underButton
                ? { xs: 'calc(100% + 1px)', sm: 'calc(100% + 11px)' }
                : 'calc(100% + 11px)',
              left: 0,
              zIndex: 10,
              width: PANEL_PX,
              maxWidth: 'calc(100vw - 32px)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              px: '20px',
              py: '18px',
              ...POPUP_SX,
              borderRadius: '8px',
              textAlign: 'left',
              fontWeight: 400,
            }}
          >
            <Typography
              id={titleId}
              component={headingAs}
              sx={{ fontSize: 16, lineHeight: '23px', fontWeight: 600 }}
            >
              {title}
            </Typography>
            {children(close, titleId)}
          </Box>
        )}
      </Box>
    </ClickAwayListener>
  );
}
