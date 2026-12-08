/**
 * The register's details panel (sketch 10): a non-modal column beside the table, not a dialog.
 * The table stays usable; keyboard focus moves freely between the two (Aksel's Dialog drawer
 * traps focus, so it is not used here). An `<aside>` named by its heading: the complementary
 * landmark (WAI-ARIA APG, Landmark Regions).
 *
 * Focus: opened from the table beside it, focus stays on the row, so the arrow keys and Enter
 * go on to the next one while the panel follows (master–detail); Tab reaches the panel. Opened
 * any other way (a link, a shared address, the panel in the list's place), the heading takes
 * focus (WCAG 2.4.3). Close and Escape hand back to the page, which returns focus to the row.
 */
import { createContext, useContext, useEffect, useId, useRef, type ReactNode } from 'react';
import { Box, ButtonBase, IconButton, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { APP_HEADER_HEIGHT_PX } from '../layout.ts';
import { P } from './registerStyle.ts';
import { useRowOpen } from './rowOpen.ts';
import { BODY, PANEL_LINK_SX, PANEL_PX, SMALL } from './panelStyle.ts';

/** The sections' heading level: one under the panel's own (h1 in place of the list, else h2). */
const SectionLevel = createContext<'h2' | 'h3'>('h3');

/** A section's small heading (sketch: "KJØRETØY"): written as a word, shown in capitals, so a
 *  screen reader reads the word, not letters. */
export function PanelSection({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  const level = useContext(SectionLevel);
  return (
    <Stack component="section" aria-labelledby={id} sx={{ gap: '12px', width: '100%' }}>
      <Typography
        id={id}
        component={level}
        sx={{
          fontSize: 12,
          lineHeight: '17px',
          fontWeight: 500,
          color: P.textSubdued,
          textTransform: 'uppercase',
        }}
      >
        {title}
      </Typography>
      {children}
    </Stack>
  );
}

/**
 * A section's fields, label beside value (sketch: "Driftsnr. 2102"). A description list, so
 * each label is tied to its value (WCAG 1.3.1); stacked on a narrow screen (WCAG 1.4.10).
 */
export function FieldList({ fields }: { fields: readonly (readonly [string, string])[] }) {
  return (
    <Box
      component="dl"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '170px 1fr' },
        columnGap: '12px',
        rowGap: '8px',
        m: 0,
        fontSize: 14,
        lineHeight: '20px',
        '& dt': { color: P.textSubdued },
        '& dd': { m: 0, mb: { xs: 1, sm: 0 }, color: P.text, overflowWrap: 'anywhere' },
      }}
    >
      {fields.map(([label, value]) => (
        <Box key={label} sx={{ display: 'contents' }}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </Box>
      ))}
    </Box>
  );
}

/** The grey box that sets one related record apart (sketch: the model, the linked fleet). */
export function PanelBox({ children }: { children: ReactNode }) {
  return (
    <Stack sx={{ gap: '6px', bgcolor: P.muted, borderRadius: '8px', px: 2, py: '14px' }}>
      {children}
    </Stack>
  );
}

/**
 * A text action that goes somewhere (sketch: "Se kontraktsflåten →"): a real link when it has
 * an address, so it opens in a new tab and can be copied; a button that does nothing yet in
 * the prototype otherwise. The arrow is decoration.
 */
// As wide as its words, in a section's column; centred with the buttons in the actions row.
const LINK_SX = { ...PANEL_LINK_SX, width: 'fit-content' } as const;

export function PanelLink({
  to,
  strong = false,
  children,
}: {
  to?: string;
  /** Medium, in the actions row under the title; Regular in a section (sketches 02b, 17b). */
  strong?: boolean;
  children: ReactNode;
}) {
  const link = to ? { component: RouterLink, to } : {};
  return (
    <ButtonBase {...link} sx={strong ? LINK_SX : { ...LINK_SX, fontWeight: 400 }}>
      {children}
      <span aria-hidden="true">&nbsp;→</span>
    </ButtonBase>
  );
}

/** A section's plain lines (history, the vehicles by model): a list, one item a line. */
export function PanelLines({ lines }: { lines: readonly string[] }) {
  return (
    <Stack component="ul" sx={{ gap: '12px', m: 0, p: 0, listStyle: 'none' }}>
      {lines.map(line => (
        <Typography component="li" key={line} sx={BODY}>
          {line}
        </Typography>
      ))}
    </Stack>
  );
}

export interface SidePanelProps {
  /** The element id, for the open button's `aria-controls`. */
  id: string;
  title: string;
  subtitle?: string;
  /** The small third line (the record's NMR-ID). */
  meta?: string;
  /** The buttons and links under the title. */
  actions?: ReactNode;
  children: ReactNode;
  onClose: () => void;
  /** Narrow screens: the panel takes the page's place, with a way back to the list. */
  fullWidth: boolean;
}

/**
 * The panel frame: title block, close, actions and sections.
 *
 * @param {SidePanelProps} props what the panel shows, and how it closes
 * @returns {JSX.Element} the panel
 */
export function SidePanel({
  id,
  title,
  subtitle,
  meta,
  actions,
  children,
  onClose,
  fullWidth,
}: SidePanelProps) {
  const { t } = useTranslation();
  const headingId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  // A new record (or the first): the heading takes focus, so a screen reader starts there.
  // Not when it was opened from the table beside it: focus stays on the row, the arrow keys
  // go on to the next, and the page says what the panel shows.
  // Decided once per record: on the way to the next row the page may, for one render, not
  // yet know it came from the table.
  const takesFocus = useRowOpen()?.panelTakesFocus ?? true;
  const shown = useRef<string | null>(null);
  useEffect(() => {
    if (shown.current === title) return;
    shown.current = title;
    if (takesFocus) heading.current?.focus();
  }, [title, takesFocus]);

  return (
    <Stack
      component="aside"
      id={id}
      aria-labelledby={headingId}
      onKeyDown={e => {
        if (e.key === 'Escape' && !e.defaultPrevented) {
          e.preventDefault();
          onClose();
        }
      }}
      sx={{
        gap: '24px',
        pt: '24px',
        pb: '32px',
        px: '28px',
        bgcolor: P.surface,
        color: P.text,
        // Regular text, as the sketch; the page around it is Medium.
        fontWeight: 400,
        ...(fullWidth
          ? {
              flex: 1,
              minWidth: 0,
              // Lines short enough to read on a wide screen with the side navigation.
              maxWidth: 720,
              border: `1px solid ${P.borderLight}`,
              borderRadius: '8px',
            }
          : {
              width: PANEL_PX,
              flexShrink: 0,
              borderLeft: `1px solid ${P.borderLight}`,
              // From the header to the screen's foot at its right edge, and there while the page
              // scrolls. The page keeps room for it, so it never covers the list (WCAG 2.4.11).
              position: 'fixed',
              top: APP_HEADER_HEIGHT_PX,
              right: 0,
              bottom: 0,
              zIndex: 1,
              // Only when its content is taller than the screen: a fixed panel cannot grow
              // the page, so it scrolls on its own then.
              overflowY: 'auto',
            }),
      }}
    >
      {fullWidth && (
        <ButtonBase onClick={onClose} sx={{ ...PANEL_LINK_SX, alignSelf: 'flex-start' }}>
          {t('register.panel.backToList')}
        </ButtonBase>
      )}
      <Stack direction="row" sx={{ gap: '12px', alignItems: 'flex-start' }}>
        <Stack sx={{ gap: '2px', flex: 1, minWidth: 0 }}>
          <Typography
            ref={heading}
            id={headingId}
            // The page's own heading when the panel takes the list's place (its h1 is hidden).
            component={fullWidth ? 'h1' : 'h2'}
            tabIndex={-1}
            sx={{
              fontSize: 22,
              lineHeight: '32px',
              fontWeight: 600,
              color: P.text,
              // Focus lands here only to start the reader at the title; a heading is not a
              // control, so no ring (WCAG 2.4.7 asks it of the controls).
              '&:focus': { outline: 'none' },
            }}
          >
            {title}
          </Typography>
          {subtitle && <Typography sx={{ ...BODY, color: P.textSubdued }}>{subtitle}</Typography>}
          {meta && <Typography sx={{ ...SMALL, fontWeight: 500 }}>{meta}</Typography>}
        </Stack>
        {!fullWidth && (
          <IconButton
            onClick={onClose}
            aria-label={t('register.panel.close')}
            sx={{ color: P.textSubdued, mt: '-6px', mr: '-8px' }}
          >
            <CloseIcon sx={{ fontSize: 20 }} />
          </IconButton>
        )}
      </Stack>
      {actions && (
        // Positioned: a button's panel (Legg i flåte) opens from this row's left edge.
        <Stack
          direction="row"
          sx={{ gap: '12px', alignItems: 'center', flexWrap: 'wrap', position: 'relative' }}
        >
          {actions}
        </Stack>
      )}
      <SectionLevel.Provider value={fullWidth ? 'h2' : 'h3'}>{children}</SectionLevel.Provider>
    </Stack>
  );
}
