import { useId, useState } from 'react';
import { ButtonBase, Checkbox, ListItemText, Menu, MenuItem } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { CAN_HOVER } from '../../theme/createThemeFromConfig.ts';
import { P } from './registerStyle.ts';

/**
 * A choice: its `value` is what a row is matched on and what the address keeps, so it must not
 * change with the language; its `label` is what the menu shows. A plain string is both.
 */
export type FilterOption = string | { value: string; label: string };

export interface FilterChipProps {
  label: string;
  options: readonly FilterOption[];
  selected: readonly string[];
  onChange: (next: string[]) => void;
}

/**
 * One filter chip over the table (sketch: "Filter / Flåte"): a pill button that opens a
 * checkbox list. Picks stay open, so several can be ticked in a row; the chip shows how
 * many are on. A button with `aria-haspopup` / `aria-expanded`, so a screen reader says
 * it opens a list and whether it is open.
 *
 * @param {FilterChipProps} props label, choices, the ticked ones and the change handler
 * @returns {JSX.Element} the chip and its menu
 */
export function FilterChip({ label, options, selected, onChange }: FilterChipProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const menuId = useId();
  const on = selected.length > 0;
  const toggle = (option: string) =>
    onChange(
      selected.includes(option) ? selected.filter(s => s !== option) : [...selected, option]
    );

  return (
    <>
      <ButtonBase
        aria-haspopup="true"
        aria-expanded={anchor ? 'true' : 'false'}
        aria-controls={anchor ? menuId : undefined}
        onClick={e => setAnchor(e.currentTarget)}
        sx={{
          height: 32,
          pl: '14px',
          pr: '12px',
          gap: '6px',
          borderRadius: `${P.chipRadius}px`,
          border: `1px solid ${on ? P.text : P.border}`,
          bgcolor: on ? P.primaryWeak : P.surface,
          color: P.text,
          fontSize: 14,
          lineHeight: '20px',
          whiteSpace: 'nowrap',
          // Pointer hover only: a tap would leave the fill stuck, so an off chip looks on.
          [CAN_HOVER]: { '&:hover': { bgcolor: P.primaryWeak } },
        }}
      >
        {on ? `${label} · ${selected.length}` : label}
        <KeyboardArrowDownIcon sx={{ fontSize: 14 }} />
      </ButtonBase>
      <Menu
        id={menuId}
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        {options.map(option => {
          const { value: o, label: optionLabel } =
            typeof option === 'string' ? { value: option, label: option } : option;
          const checked = selected.includes(o);
          return (
            <MenuItem
              key={o}
              onClick={() => toggle(o)}
              role="menuitemcheckbox"
              aria-checked={checked}
            >
              {/* Drawn only: the menu item is the checkbox (role + aria-checked). */}
              <Checkbox
                checked={checked}
                size="small"
                sx={{ p: 0, mr: 1 }}
                slotProps={{ input: { tabIndex: -1, 'aria-hidden': true } }}
              />
              <ListItemText>{optionLabel}</ListItemText>
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}
