/**
 * A contractual vehicle type in the register's details panel (sketch 17b): what it is, what it
 * asks for and the contract fleets that use it. Reads only; "Rediger" opens the form page.
 */
import { Button, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { returnState } from '../../../../pages/shell/returnTo.ts';
import { BODY, SMALL_BUTTON_SX } from '../../../../components/register/panelStyle.ts';
import { registerHref } from '../../../../components/register/registerHref.ts';
import {
  FieldList,
  PanelLines,
  PanelLink,
  PanelSection,
  SidePanel,
} from '../../../../components/register/SidePanel.tsx';
import { transportModeLabelKey } from '../../../netex/transportMode.ts';
import { formatDay, NO_VALUE } from '../../../vehicles/components/register/vehicleRegisterRow.ts';
import type { ContractualRegisterRow } from './contractualRegisterRow.ts';
import { useRequirementText } from './useRequirementText.ts';

export interface ContractualRegisterDetailsProps {
  id: string;
  type: ContractualRegisterRow;
  /** The form page's address for the type: the editor of this phase. */
  editPath: string;
  onClose: () => void;
  fullWidth: boolean;
}

/**
 * The contractual vehicle type's panel.
 *
 * @param {ContractualRegisterDetailsProps} props the type, where its form page is, and the panel's state
 * @returns {JSX.Element} the panel
 */
export function ContractualRegisterDetails({
  id,
  type: r,
  editPath,
  onClose,
  fullWidth,
}: ContractualRegisterDetailsProps) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const requirementText = useRequirementText();
  const changed = formatDay(r.changed, i18n.language);
  const fields: [string, string][] = [
    [
      t('register.contractual.col.transportMode'),
      r.transportMode ? t(transportModeLabelKey(r.transportMode)) : NO_VALUE,
    ],
    [t('register.contractual.details.created'), formatDay(r.created, i18n.language)],
    [
      t('register.contractual.col.changed'),
      r.changedBy
        ? `${changed} ${t('register.contractual.changedBy', { name: r.changedBy })}`
        : changed,
    ],
    [
      t('register.contractual.col.usedIn'),
      r.usedInCount
        ? t('register.contractual.usedIn', { count: r.usedInCount })
        : t('register.contractual.unused'),
    ],
    [t('register.contractual.details.description'), r.description || NO_VALUE],
  ];
  return (
    <SidePanel
      id={id}
      title={r.name}
      subtitle={t('register.contractual.details.subtitle')}
      meta={r.id}
      onClose={onClose}
      fullWidth={fullWidth}
      actions={
        <Button
          component={RouterLink}
          to={`${editPath}/${encodeURIComponent(r.id)}`}
          // Back returns to this view with its filters and this row open.
          state={returnState(location)}
          variant="outlined"
          size="small"
          startIcon={<EditIcon aria-hidden />}
          sx={SMALL_BUTTON_SX}
        >
          {t('register.contractual.details.edit')}
        </Button>
      }
    >
      <PanelSection title={t('register.contractual.details.about')}>
        <FieldList fields={fields} />
      </PanelSection>

      <PanelSection title={t('register.contractual.details.requirements')}>
        <Typography sx={BODY}>{t('register.contractual.details.requirementsNote')}</Typography>
        {r.requirements.length === 0 ? (
          <Typography sx={BODY}>{t('register.contractual.noRequirements')}</Typography>
        ) : (
          <PanelLines lines={r.requirements.map(requirementText)} />
        )}
      </PanelSection>

      <PanelSection title={t('register.contractual.details.usedIn', { count: r.usedInCount })}>
        {r.usedIn.length === 0 ? (
          <Typography sx={BODY}>{t('register.contractual.unused')}</Typography>
        ) : (
          r.usedIn.map(f => (
            <PanelLink key={f.id} to={registerHref('fleets', { id: f.id })}>
              {[f.name, f.contractNumber].filter(Boolean).join('  ·  ')}
            </PanelLink>
          ))
        )}
      </PanelSection>
    </SidePanel>
  );
}
