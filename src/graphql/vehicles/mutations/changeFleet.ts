import { request, gql } from 'graphql-request';
import { authHeader, type AccessToken } from '../../../auth/index.ts';

const addToFleetDocument = gql`
  mutation AddToFleet($input: FleetChangeInput!) {
    addToFleet(input: $input)
  }
`;

const removeFromFleetDocument = gql`
  mutation RemoveFromFleet($input: FleetChangeInput!) {
    removeFromFleet(input: $input)
  }
`;

/** Sobek `FleetChangeInput`: the vehicles to add to or remove from one fleet. */
export type FleetChangeInput = {
  fleetNetexId: string;
  vehicles: { netexId: string }[];
};

/** The fleet's NeTEx id: Sobek returns the id of the fleet it changed. */
export type AddToFleetMutation = { addToFleet: string | null };
export type RemoveFromFleetMutation = { removeFromFleet: string | null };

export const addToFleetRequest = (
  applicationBaseUrl: string,
  token: AccessToken,
  input: FleetChangeInput
) =>
  request<AddToFleetMutation>(applicationBaseUrl, addToFleetDocument, { input }, authHeader(token));

export const removeFromFleetRequest = (
  applicationBaseUrl: string,
  token: AccessToken,
  input: FleetChangeInput
) =>
  request<RemoveFromFleetMutation>(
    applicationBaseUrl,
    removeFromFleetDocument,
    { input },
    authHeader(token)
  );
