import {
  addToFleetRequest,
  removeFromFleetRequest,
} from '../../../graphql/vehicles/mutations/changeFleet.ts';
import type { AccessToken } from '../../../auth';
import type { FleetMode, FleetStep } from '../utils/fleetChange.ts';

/**
 * Send a change's steps to Sobek, one fleet after the other. Stops at the first that fails,
 * so a later fleet is not changed behind an error; the steps before it stay done, and the
 * caller reads the result to say which.
 *
 * @param {FleetMode} mode add or remove
 * @param {FleetStep[]} steps the fleets and their vehicles
 * @param {string} applicationBaseUrl Sobek base URL.
 * @param {AccessToken} token OIDC access token (bearer).
 * @returns {Promise<{ done: FleetStep[]; error?: unknown }>} the steps that went through, and
 *   the error that stopped the rest
 */
export async function changeFleets(
  mode: FleetMode,
  steps: readonly FleetStep[],
  applicationBaseUrl: string,
  token: AccessToken
): Promise<{ done: FleetStep[]; error?: unknown }> {
  const send = mode === 'add' ? addToFleetRequest : removeFromFleetRequest;
  const done: FleetStep[] = [];
  for (const step of steps) {
    try {
      await send(applicationBaseUrl, token, {
        fleetNetexId: step.fleetId,
        vehicles: step.vehicleIds.map(netexId => ({ netexId })),
      });
      done.push(step);
    } catch (error) {
      return { done, error };
    }
  }
  return { done };
}
