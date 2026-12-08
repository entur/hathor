import EntityDetailsShell from '../../../pages/shell/EntityDetailsShell.tsx';
import VehicleDetails from './VehicleDetails.tsx';

/** The vehicles' list is the register (`RegisterPage`); this page is one vehicle under it. */
const VEHICLES_PATH = `/vehicles`;

/**
 * `/vehicles/:id` — one vehicle's editor as a full page (#285).
 *
 * @returns {JSX.Element} The vehicle details page.
 */
export default function VehicleDetailsPage() {
  return (
    <EntityDetailsShell
      listPath={VEHICLES_PATH}
      renderEditor={host => <VehicleDetails {...host} />}
    />
  );
}
