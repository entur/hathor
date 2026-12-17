import { memo } from 'react';
import { Box, ButtonBase } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { CAN_HOVER, ring } from '../../theme/createThemeFromConfig.ts';
import { P } from './registerStyle.ts';
import { useRowOpen } from './rowOpen.ts';

/**
 * The row's way into its details panel (sketch 10): the registration number as a button, so
 * the panel opens by keyboard too, not only by clicking the row (Aksel Table: a row click
 * alone is not keyboard accessible). Its name holds the visible text (WCAG 2.5.3);
 * `aria-expanded` says whether its panel is open.
 */
export const OpenRowButton = memo(function OpenRowButton({
  id,
  text,
}: {
  id: string;
  text: string;
}) {
  const { t } = useTranslation();
  const rowOpen = useRowOpen();
  // Medium: the number people know the vehicle by stands out in the row (squint test).
  if (!rowOpen)
    return (
      <Box component="span" sx={{ fontWeight: 500 }}>
        {text}
      </Box>
    );
  const isOpen = rowOpen.openId === id;
  return (
    <ButtonBase
      data-open-id={id}
      aria-label={t('register.openRow', { text })}
      aria-expanded={isOpen}
      aria-controls={isOpen ? rowOpen.panelId : undefined}
      onClick={() => rowOpen.open(id)}
      sx={{
        font: 'inherit',
        fontWeight: 500,
        color: 'inherit',
        // A button centres its text; a long name that wraps stays left, as the column does.
        textAlign: 'left',
        borderRadius: '2px',
        '&.Mui-focusVisible': ring(P.text, 2),
        [CAN_HOVER]: { '&:hover': { textDecoration: 'underline' } },
      }}
    >
      {text}
    </ButtonBase>
  );
});
