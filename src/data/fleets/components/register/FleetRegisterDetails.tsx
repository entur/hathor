/**
 * A fleet in the register's details panel: its fields, the fleet on the other side of its
 * contract number, and what it holds — its vehicles by model, or the contractual vehicle types
 * of a contract fleet. Reads only; the links between records are real.
 */
import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { BODY, BOX_TITLE, SMALL } from '../../../../components/register/panelStyle.ts';
import { registerHref } from '../../../../components/register/registerHref.ts';
import {
  FieldList,
  PanelBox,
  PanelLines,
  PanelLink,
  PanelSection,
  SidePanel,
} from '../../../../components/register/SidePanel.tsx';
import { transportModeLabelKey } from '../../../netex/transportMode.ts';
import { formatDay, NO_VALUE } from '../../../vehicles/components/register/vehicleRegisterRow.ts';
import type { FleetRegisterRow } from './fleetRegisterRow.ts';

export interface FleetRegisterDetailsProps {
  id: string;
  fleet: FleetRegisterRow;
  /** A physical fleet's vehicles by model: "Volvo 8900 LE", 14. The most first. */
  models: readonly { name: string; count: number }[];
  onClose: () => void;
  fullWidth: boolean;
}

/**
 * The fleet's panel.
 *
 * @param {FleetRegisterDetailsProps} props the fleet, what its vehicles are, and the panel's state
 * @returns {JSX.Element} the panel
 */
export function FleetRegisterDetails({
  id,
  fleet: f,
  models,
  onClose,
  fullWidth,
}: FleetRegisterDetailsProps) {
  const { t, i18n } = useTranslation();
  const isContract = f.kind === 'CONTRACTUAL';
  const shared = f.sharedWithAll
    ? t('register.fleets.sharedAll')
    : f.sharedWith.length
      ? t('register.fleets.sharedWith', { count: f.sharedWith.length })
      : t('register.fleets.notShared');
  const fields: [string, string][] = [
    [t('register.fleets.details.owner'), f.owner || NO_VALUE],
    [t('register.fleets.col.contractNumber'), f.contractNumber || NO_VALUE],
    [t('register.fleets.col.organisation'), f.organisation || NO_VALUE],
    [t('register.fleets.details.sharing'), shared],
    [t('register.fleets.details.changed'), formatDay(f.changed, i18n.language)],
  ];
  return (
    <SidePanel
      id={id}
      title={f.name}
      subtitle={t(`register.fleets.kind.${f.kind}`)}
      meta={f.id}
      onClose={onClose}
      fullWidth={fullWidth}
    >
      <PanelSection
        title={t(
          isContract ? 'register.fleets.details.aboutContract' : 'register.fleets.details.about'
        )}
      >
        <FieldList fields={fields} />
      </PanelSection>

      <PanelSection
        title={t(
          isContract
            ? 'register.fleets.details.linkedFleet'
            : 'register.fleets.details.linkedContract'
        )}
      >
        {f.link ? (
          <PanelBox>
            <Typography sx={BOX_TITLE}>{f.link.name}</Typography>
            <Typography sx={{ ...SMALL, fontWeight: 500 }}>{f.link.id}</Typography>
            <Typography sx={SMALL}>{f.link.owner}</Typography>
            <PanelLink to={registerHref('fleets', { id: f.link.id })}>
              {t(
                isContract
                  ? 'register.fleets.details.seeFleet'
                  : 'register.fleets.details.seeContract'
              )}
            </PanelLink>
          </PanelBox>
        ) : (
          <Typography sx={BODY}>
            {t(
              f.contractNumber
                ? 'register.fleets.details.noLinkYet'
                : 'register.fleets.details.noContractNumber'
            )}
          </Typography>
        )}
      </PanelSection>

      {isContract ? (
        <PanelSection
          title={t('register.fleets.details.types', { count: f.transportTypes.length })}
        >
          {f.transportTypes.length === 0 ? (
            <Typography sx={BODY}>{t('register.fleets.details.noTypes')}</Typography>
          ) : (
            <PanelLines
              lines={f.transportTypes.map(
                tt =>
                  `${tt.name?.value || tt.id}${tt.transportMode ? ` · ${t(transportModeLabelKey(tt.transportMode))}` : ''}`
              )}
            />
          )}
        </PanelSection>
      ) : (
        <PanelSection title={t('register.fleets.details.vehicles', { count: f.count })}>
          <Typography sx={BODY}>
            {models.length
              ? models.map(m => `${m.name || NO_VALUE} (${m.count})`).join(' · ')
              : t('register.fleets.details.noVehicles')}
          </Typography>
          {f.count > 0 && (
            // The same list in the table, filtered on this fleet: sort, tick, act.
            <PanelLink to={registerHref('vehicles', { filters: { fleet: f.name } })}>
              {t('register.fleets.details.seeVehicles')}
            </PanelLink>
          )}
        </PanelSection>
      )}
    </SidePanel>
  );
}
