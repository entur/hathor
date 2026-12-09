/**
 * Putting the register's vehicles in fleets and taking them out, for real: plans the change,
 * sends it to Sobek one fleet at a time, reads the lists again and keeps the last message with
 * its Undo (the inverse steps). The message stays until the next change (a message with an
 * action must not go away by itself, WCAG 2.2.1); the page reads it out through its status
 * region (WCAG 4.1.3).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../../auth/authUtils.ts';
import { useConfig } from '../../../../contexts/configContext.ts';
import type { StatusMessage } from '../../../../components/register/StatusLine.tsx';
import { changeFleets } from '../../../fleets/api/changeFleet.ts';
import type { Fleet } from '../../../fleets/types/fleet.ts';
import { graphqlErrMsg } from '../../../graphqlErrMsg.ts';
import {
  groupSteps,
  invertMode,
  planFleetChange,
  type FleetMode,
  type FleetStep,
} from '../../../fleets/utils/fleetChange.ts';
import { fleetName, type VehicleRegisterRow } from './vehicleRegisterRow.ts';

/** A message and where it is shown: in the table's bar or in the details panel. */
export interface FleetStatus extends StatusMessage {
  where: 'table' | 'panel';
  /** The bar's message: the ticked rows it is about (`selectionKey`). */
  about?: string;
}

/** The ticked rows as one value, to tell whether a message is about them. */
export const selectionKey = (rows: readonly { id: string }[]) => rows.map(r => r.id).join();

interface Options {
  rows: readonly VehicleRegisterRow[];
  /** Read the lists again after a change; failures are the page's, not this hook's. */
  refetch: () => Promise<unknown>;
}

/**
 * The fleet changes of the register.
 *
 * @param {Options} options the rows, and how to read the lists again
 * @returns {{ status: FleetStatus | null, clearStatus: () => void, change: Function }} the last
 *   message, how to clear it, and the change to ask for
 */
export function useFleetChanges({ rows, refetch }: Options) {
  const { t, i18n } = useTranslation();
  const { applicationBaseUrl } = useConfig();
  const { getAccessToken } = useAuth();
  const [status, setStatus] = useState<FleetStatus | null>(null);
  const seq = useRef(0);
  const busy = useRef(false);
  const announce = useCallback(
    (next: Omit<FleetStatus, 'id'>) => setStatus({ ...next, id: ++seq.current }),
    []
  );

  /** "BR 40211" for one vehicle, "3 vehicles" for more. */
  const whoText = useCallback(
    (ids: readonly string[]) =>
      ids.length === 1
        ? ((rows.find(r => r.id === ids[0])?.registrationNumber || ids[0]) as string)
        : t('register.picker.vehicleCount', { count: ids.length }),
    [rows, t]
  );
  const listText = useCallback(
    (names: readonly string[]) =>
      new Intl.ListFormat(i18n.language, { type: 'conjunction' }).format(names),
    [i18n.language]
  );

  // Undo is a send too: the message's closure reaches the latest one through this.
  const sendRef = useRef<typeof send | null>(null);
  /** Send steps, read the lists again, say what happened. */
  const send = useCallback(
    async (
      mode: FleetMode,
      steps: readonly FleetStep[],
      where: FleetStatus['where'],
      about: string | undefined,
      focus: FleetStatus['focus'],
      undoing: boolean
    ) => {
      let result: Awaited<ReturnType<typeof changeFleets>>;
      try {
        const token = await getAccessToken();
        result = await changeFleets(mode, steps, applicationBaseUrl ?? '', token);
      } catch (error) {
        result = { done: [], error };
      }
      // Read again also after a failure: the steps before it went through. If that fails, the
      // table is stale: the message says so, with the change's own outcome, instead of
      // presenting it as a refreshed success. Undo stays: the change itself went through.
      let refreshError: unknown;
      await refetch().catch((e: unknown) => {
        refreshError = e;
      });
      const stale = (text: string) =>
        refreshError === undefined
          ? text
          : t('register.change.refreshFailed', { text, error: graphqlErrMsg(refreshError) });
      const { done, error } = result;
      // One sentence per set of vehicles: they did not all go into every fleet named.
      const doneText = groupSteps(done)
        .map(g =>
          t(mode === 'add' ? 'register.change.added' : 'register.change.removed', {
            who: whoText(g.vehicleIds),
            fleets: listText(g.fleetNames),
          })
        )
        .join(' ');
      if (error) {
        const reason = graphqlErrMsg(error);
        announce({
          text: stale(
            done.length
              ? t('register.change.partial', { done: doneText, error: reason })
              : t('register.change.failed', { error: reason })
          ),
          where,
          about,
          // The panel's message sits where the user was; the bar's likewise.
          focus: 'text',
          undo: done.length
            ? () => void sendRef.current?.(invertMode(mode), done, where, about, 'text', true)
            : undefined,
        });
        return;
      }
      announce(
        undoing
          ? { text: stale(t('register.change.undone')), where, about, focus: 'text' }
          : {
              text: stale(doneText),
              where,
              about,
              focus,
              undo: () =>
                void sendRef.current?.(invertMode(mode), done, where, about, 'text', true),
            }
      );
    },
    [announce, applicationBaseUrl, getAccessToken, listText, refetch, t, whoText]
  );

  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  /**
   * Put the chosen vehicles in, or take them out of, the chosen fleets. A vehicle already in (or
   * not in) a fleet is left as it is.
   *
   * @param {FleetMode} mode add or remove
   * @param {readonly VehicleRegisterRow[]} chosen the vehicles
   * @param {readonly Fleet[]} fleets the fleets
   * @param {'table' | 'panel'} where where the message is shown
   * @param {FleetStatus['focus']} [focus] where focus goes after (see {@link StatusMessage})
   * @returns {Promise<void>} resolves when the lists are read again and the message is up
   */
  const change = useCallback(
    async (
      mode: FleetMode,
      chosen: readonly VehicleRegisterRow[],
      fleets: readonly Fleet[],
      where: FleetStatus['where'],
      focus?: FleetStatus['focus']
    ) => {
      if (busy.current) return;
      busy.current = true;
      try {
        const about = where === 'table' ? selectionKey(chosen) : undefined;
        const steps = planFleetChange(
          mode,
          chosen.map(v => ({ id: v.id, fleetIds: v.fleets.map(f => f.id) })),
          fleets.map(f => ({ id: f.id, name: fleetName(f) }))
        );
        if (steps.length === 0) {
          announce({ text: t('register.change.nothing'), where, about });
          return;
        }
        await send(mode, steps, where, about, focus, false);
      } finally {
        busy.current = false;
      }
    },
    [announce, send, t]
  );

  const clearStatus = useCallback(() => setStatus(null), []);
  return { status, clearStatus, change, announce };
}
