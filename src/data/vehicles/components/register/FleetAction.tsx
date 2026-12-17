import type { ElementType } from 'react';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';
import { ActionPanel } from '../../../../components/register/ActionPanel.tsx';
import type { Fleet } from '../../../fleets/types/fleet.ts';
import type { FleetMode } from '../../../fleets/utils/fleetChange.ts';
import { FleetPicker } from './FleetPicker.tsx';
import type { VehicleRegisterRow } from './vehicleRegisterRow.ts';

export interface FleetActionProps {
  mode: FleetMode;
  vehicles: readonly VehicleRegisterRow[];
  /** The fleets that can be chosen. */
  fleets: readonly Fleet[];
  onChange: (mode: FleetMode, fleets: Fleet[]) => void;
  headingAs?: ElementType;
  underButton?: boolean;
}

/**
 * "Legg i flåte" or "Fjern fra flåte": the button and its panel with the fleet choice, which
 * closes once the change is asked for.
 *
 * @param {FleetActionProps} props the mode, the vehicles, the fleets and the handler
 * @returns {JSX.Element} the button and its panel
 */
export function FleetAction({
  mode,
  vehicles,
  fleets,
  onChange,
  headingAs,
  underButton,
}: FleetActionProps) {
  const { t } = useTranslation();
  const who =
    vehicles.length === 1
      ? vehicles[0].registrationNumber || vehicles[0].id
      : t('register.picker.vehicleCount', { count: vehicles.length });
  return (
    <ActionPanel
      label={t(mode === 'add' ? 'register.picker.addToFleet' : 'register.picker.removeFromFleet')}
      icon={mode === 'add' ? <AddIcon aria-hidden /> : undefined}
      title={t(mode === 'add' ? 'register.picker.addTitle' : 'register.picker.removeTitle', {
        who,
      })}
      headingAs={headingAs}
      underButton={underButton}
    >
      {(close, titleId) => (
        <FleetPicker
          mode={mode}
          vehicles={vehicles}
          fleets={fleets}
          titleId={titleId}
          onCancel={close}
          onConfirm={chosen => {
            onChange(mode, chosen);
            close();
          }}
        />
      )}
    </ActionPanel>
  );
}
