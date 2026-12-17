/**
 * A vehicle in the register's details panel: its own fields, its model and its fleets. Reads
 * only; the vehicle is edited on its form page ("Rediger kjøretøy"). Changing its fleets comes
 * with the fleet actions.
 */
import EditIcon from '@mui/icons-material/Edit';
import { Button, ButtonBase, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { returnState } from '../../../../pages/shell/returnTo.ts';
import { FleetBadge } from '../../../../components/register/FleetBadge.tsx';
import {
  BODY,
  BOX_TITLE,
  PANEL_LINK_SX,
  SMALL_BUTTON_SX,
} from '../../../../components/register/panelStyle.ts';
import { P } from '../../../../components/register/registerStyle.ts';
import {
  FieldList,
  PanelBox,
  PanelLink,
  PanelSection,
  SidePanel,
} from '../../../../components/register/SidePanel.tsx';
import { StatusLine } from '../../../../components/register/StatusLine.tsx';
import type { Fleet } from '../../../fleets/types/fleet.ts';
import type { FleetMode } from '../../../fleets/utils/fleetChange.ts';
import { transportModeLabelKey } from '../../../netex/transportMode.ts';
import { FleetAction } from './FleetAction.tsx';
import type { FleetStatus } from './useFleetChanges.ts';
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
  /** The fleets the vehicle can be put in: the organisation's own physical fleets. */
  fleets: readonly Fleet[];
  /** The last change made in the panel, with Undo. */
  status: FleetStatus | null;
  /** Its fleets changed; `focus` says where focus goes after. */
  onChange: (mode: FleetMode, fleets: Fleet[], focus?: FleetStatus['focus']) => void;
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
  fleets,
  status,
  onChange,
}: VehicleRegisterDetailsProps) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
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
        <>
          <Button
            component={RouterLink}
            to={`/vehicles/${encodeURIComponent(v.id)}`}
            // Back returns to this view with its filters and this row open.
            state={returnState(location)}
            variant="outlined"
            size="small"
            startIcon={<EditIcon aria-hidden />}
            sx={SMALL_BUTTON_SX}
          >
            {t('register.details.edit')}
          </Button>
          <FleetAction
            mode="add"
            vehicles={[v]}
            fleets={fleets}
            onChange={(mode, chosen) => onChange(mode, chosen)}
            headingAs="h3"
            // From the panel's left edge: under the button it would run off the screen.
            underButton={false}
          />
        </>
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
        {status && <StatusLine status={status} />}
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
                direction="row"
                sx={{
                  gap: '12px',
                  pt: '6px',
                  pb: '10px',
                  borderBottom: `1px solid ${P.borderLight}`,
                }}
              >
                <Stack sx={{ gap: '4px', flex: 1, minWidth: 0, alignItems: 'flex-start' }}>
                  <FleetBadge name={fleetName(f)} />
                  <Typography sx={SMALL}>{contractText(f)}</Typography>
                </Stack>
                {/* Only a fleet of one's own can be changed: a shared one is read only. */}
                {fleets.some(own => own.id === f.id) && (
                  <ButtonBase
                    aria-label={t('register.details.removeFrom', {
                      reg: v.registrationNumber || v.id,
                      fleet: fleetName(f),
                    })}
                    // Undoable, so no question first; the button goes with its fleet, so focus
                    // moves to Undo.
                    onClick={() =>
                      onChange(
                        'remove',
                        fleets.filter(own => own.id === f.id),
                        'undo'
                      )
                    }
                    sx={{ ...PANEL_LINK_SX, alignSelf: 'flex-start' }}
                  >
                    {t('register.details.remove')}
                  </ButtonBase>
                )}
              </Stack>
            ))}
          </Stack>
        )}
      </PanelSection>
    </SidePanel>
  );
}
