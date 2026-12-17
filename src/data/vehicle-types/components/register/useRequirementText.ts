import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { Requirement } from './contractualRegisterRow.ts';

/** "EURO6" → "Euro 6"; any other class as Sobek has it. */
const euroText = (code: string) => code.replace(/^euro[\s_]?(\w+)$/i, 'Euro $1');

/**
 * The text of one requirement: "Lavgulv", "minst 40 sitteplasser", "Euro VI eller bedre".
 *
 * @returns {(r: Requirement) => string} the text, in the current language
 */
export function useRequirementText() {
  const { t } = useTranslation();
  return useCallback(
    (r: Requirement) =>
      t(`register.contractual.req.${r.key}`, {
        value: r.key === 'euro' ? euroText(String(r.value)) : r.value,
      }),
    [t]
  );
}
