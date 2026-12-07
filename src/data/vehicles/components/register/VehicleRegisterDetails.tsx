/**
 * A vehicle in the register's details panel: its own fields, its model and its fleets. Reads
 * only; the vehicle is edited on its form page ("Rediger kjøretøy"). Changing its fleets comes
 * with the fleet actions.
 */
import EditIcon from '@mui/icons-material/Edit';
import { Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { FleetBadge } from '../../../../components/register/FleetBadge.tsx';
import { BODY, BOX_TITLE, SMALL_BUTTON_SX } from '../../../../components/register/panelStyle.ts';
import { P } from '../../../../components/register/registerStyle.ts';
import {
  FieldList,
  PanelBox,
  PanelLink,
  PanelSection,
  SidePanel,
} from '../../../../components/register/SidePanel.tsx';
import { transportModeLabelKey } from '../../../netex/transportMode.ts';
import { useFleetContractText } from './useFleetContractText.ts';
import { fleetName, formatDay, NO_VALUE, type VehicleRegisterRow } from './vehicleRegisterRow.ts';

const SMALL = { fontSize: 12, lineHeight: '17px', color: P.textSubdued } as const;

export interface VehicleRegisterDetailsProps {
  id: string;
  vehicle: VehicleRegisterRow;
  /** How many of the user's vehicles share its model. */
  modelCount: number;
  onClose: () => void;
  fullWidth: boolean;
}

/**
 * The vehicle's panel.
 *
 * @param {VehicleRegisterDetailsProps} props the vehicle, its model's use and the panel's state
 * @returns {JSX.Element} the panel
 */
export function VehicleRegisterDetails({
  id,
  vehicle: v,
  modelCount,
  onClose,
  fullWidth,
}: VehicleRegisterDetailsProps) {
  const { t, i18n } = useTranslation();
  const contractText = useFleetContractText();
  const mode = t(transportModeLabelKey(v.transportMode));
  const fields: [string, string][] = [
    [t('register.details.operationalNumber'), v.operationalNumber || NO_VALUE],
    [t('register.details.chassisNumber'), v.chassisNumber || NO_VALUE],
    [t('register.details.buildDate'), formatDay(v.buildDate, i18n.language)],
    [t('register.details.registrationDate'), formatDay(v.registrationDate, i18n.language)],
    [t('register.details.owner'), v.owner || NO_VALUE],
    [t('register.details.changed'), formatDay(v.changed, i18n.language)],
    [t('register.details.description'), v.description || NO_VALUE],
  ];
  return (
    <SidePanel
      id={id}
      title={v.registrationNumber || v.id}
      subtitle={[mode, v.operationalNumber, v.modelName].filter(Boolean).join('  ·  ')}
      meta={v.id}
      onClose={onClose}
      fullWidth={fullWidth}
      actions={
        <Button
          component={RouterLink}
          to={`/vehicles/${encodeURIComponent(v.id)}`}
          variant="outlined"
          size="small"
          startIcon={<EditIcon aria-hidden />}
          sx={SMALL_BUTTON_SX}
        >
          {t('register.details.edit')}
        </Button>
      }
    >
      <PanelSection title={t('register.details.vehicle')}>
        <FieldList fields={fields} />
      </PanelSection>

      {v.modelId && (
        <PanelSection title={t('register.details.model')}>
          <PanelBox>
            <Typography sx={BOX_TITLE}>{v.modelName || v.modelId}</Typography>
            <Typography sx={{ ...SMALL, fontWeight: 500 }}>
              {t('register.details.modelId', { id: v.modelId })}
            </Typography>
            <Typography sx={SMALL}>
              {t('register.details.modelUse', { count: modelCount })}
            </Typography>
            <Stack direction="row" sx={{ gap: '20px', flexWrap: 'wrap' }}>
              <PanelLink strong to={`/vehicle-types/${encodeURIComponent(v.modelId)}`}>
                {t('register.details.modelLink')}
              </PanelLink>
            </Stack>
          </PanelBox>
        </PanelSection>
      )}

      <PanelSection title={t('register.details.fleets', { count: v.fleets.length })}>
        {v.fleets.length === 0 ? (
          <Typography sx={{ ...BODY, color: P.textSubdued }}>
            {t('register.details.noFleets')}
          </Typography>
        ) : (
          <Stack component="ul" sx={{ gap: '12px', m: 0, p: 0, listStyle: 'none' }}>
            {v.fleets.map(f => (
              <Stack
                component="li"
                key={f.id}
                sx={{
                  gap: '4px',
                  pt: '6px',
                  pb: '10px',
                  alignItems: 'flex-start',
                  borderBottom: `1px solid ${P.borderLight}`,
                }}
              >
                <FleetBadge name={fleetName(f)} />
                <Typography sx={SMALL}>{contractText(f)}</Typography>
              </Stack>
            ))}
          </Stack>
        )}
      </PanelSection>
    </SidePanel>
  );
}
