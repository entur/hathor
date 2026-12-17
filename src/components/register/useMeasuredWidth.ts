import { useLayoutEffect, useState, type RefObject } from 'react';

/**
 * An element's width, turned into what the caller needs (a yes/no, the width itself), and
 * kept up to date as it changes. Unmeasured, it counts as endlessly wide.
 *
 * @param {RefObject<HTMLElement | null>} ref the element
 * @param {(px: number) => T} toValue what the width means; a stable function (module level),
 *   so the value only changes, and the caller only re-renders, when the meaning does
 * @param {unknown} watch measures again when this changes (the element was swapped)
 * @returns {T} the current value
 */
export function useMeasuredWidth<T>(
  ref: RefObject<HTMLElement | null>,
  toValue: (px: number) => T,
  watch?: unknown
): T {
  const [value, setValue] = useState(() => toValue(Number.POSITIVE_INFINITY));
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setValue(toValue(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, toValue, watch]);
  return value;
}
