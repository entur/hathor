import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { BusPictureFrame } from '../../../components/bus-picture/index.ts';
import {
  FormSections,
  FormSkeleton,
  PictureSkeleton,
  resolveSections,
  type Layout,
} from '../../../components/form-layout/index.ts';
import { useIsFeatureOn } from '../../../config/featureFlags.ts';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue.ts';
import { useVehicleTypeControls } from '../hooks/useVehicleTypeControls.tsx';
import { vehicleTypeFields, type VehicleTypeField } from '../types/vehicleTypeFields.ts';
import {
  VEHICLE_TYPE_SECTION_IDS,
  VEHICLE_TYPE_SECTION_LABEL,
  vehicleTypeSections,
  type VehicleTypeSection,
} from '../types/vehicleTypeLayout.ts';
import type { VehicleType } from '../types/vehicleTypeTypes.ts';
import type { CodeValue } from '../../code-values/types/codeValueTypes.ts';

const PICTURE_DEBOUNCE_MS = 400;
// Loading an existing type: every section, its vehicles too.
const ALL_SECTIONS = resolveSections(vehicleTypeFields, vehicleTypeSections);

interface VehicleTypeSectionsProps {
  value: VehicleType;
  onChange: (next: VehicleType) => void;
  mode: 'view' | 'edit';
  euroClasses: readonly CodeValue[];
  /** A create: a record not yet saved has no vehicles to list. */
  isCreate: boolean;
  /** List the linked vehicles (default): false for a kind vehicles can't refer to. */
  showVehicles?: boolean;
}

/**
 * The form page's VehicleType body (#280): `vehicleTypeSections` stacked, with
 * the table of contents (V3) and the type drawn as a bus above it. View mode is
 * read-only, not greyed out.
 *
 * @param {VehicleTypeSectionsProps} props value, onChange, mode, euro classes, create flag
 * @returns {JSX.Element} the sections, their table of contents and the picture
 */
export default function VehicleTypeSections({
  isCreate,
  showVehicles = true,
  ...form
}: VehicleTypeSectionsProps) {
  const { t } = useTranslation();
  const control = useVehicleTypeControls(form);
  const busPictures = useIsFeatureOn()('BusPictures');
  // Keyed by section id: the headings follow the language, the TOC's mark stays put (#293).
  const sections = useMemo(() => {
    const layout: Layout<VehicleTypeField> = Object.fromEntries(
      VEHICLE_TYPE_SECTION_IDS.filter(s => !((isCreate || !showVehicles) && s === 'vehicles')).map(
        s => [s, vehicleTypeSections[s]]
      )
    );
    return resolveSections(vehicleTypeFields, layout);
  }, [isCreate, showVehicles]);
  const { value } = form;
  const { length, width, height, lowFloor } = value;
  // The picture follows the dims once typing pauses: each new one is a WebGL shot.
  const { lowFloor: pictureLowFloor, ...dims } = useDebouncedValue(
    useMemo(() => ({ length, width, height, lowFloor }), [length, width, height, lowFloor]),
    PICTURE_DEBOUNCE_MS
  );

  return (
    <FormSections
      sections={sections}
      renderField={f => control(f.key)}
      tocLabel={t('formSections.toc')}
      sectionLabel={id => t(VEHICLE_TYPE_SECTION_LABEL[id as VehicleTypeSection])}
      aside={
        busPictures ? (
          <BusPictureFrame
            dims={dims}
            lowFloor={pictureLowFloor}
            paint="vehicleType"
            mode={value.transportMode}
          />
        ) : undefined
      }
    />
  );
}

/**
 * The form's shape while the record loads: every section in skeleton blocks, the picture's
 * place in column 3.
 *
 * @returns {JSX.Element} the skeleton sections
 */
export function VehicleTypeSectionsSkeleton() {
  const { t } = useTranslation();
  const busPictures = useIsFeatureOn()('BusPictures');
  return (
    <FormSkeleton
      sections={ALL_SECTIONS}
      fields={vehicleTypeFields}
      tocLabel={t('formSections.toc')}
      sectionLabel={id => t(VEHICLE_TYPE_SECTION_LABEL[id as VehicleTypeSection])}
      aside={busPictures ? <PictureSkeleton /> : undefined}
    />
  );
}
