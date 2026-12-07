import { useTranslation } from 'react-i18next';
import type { VehicleFleet } from '../../types/vehicle.ts';

/** What a fleet's line says under its name: its contract number, or that it has no agreement. */
export function useFleetContractText() {
  const { t } = useTranslation();
  return (f: VehicleFleet) =>
    f.contractNumber
      ? t('register.fleet.contract', { number: f.contractNumber })
      : t('register.fleet.noContract');
}
