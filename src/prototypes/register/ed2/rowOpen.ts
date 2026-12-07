/**
 * Which row the details panel shows, shared with the cells that open it. A context, so the
 * views' column configs stay static at module level and a cell still knows its row is open.
 */
import { createContext, useContext } from 'react';

export interface RowOpen {
  /** The open row's id, or null when the panel is closed. */
  openId: string | null;
  /** The panel's element id, for the open button's `aria-controls`. */
  panelId: string;
  open: (id: string) => void;
  /** The panel takes focus as it shows a record: not when the row was opened from the table
   *  beside it, so the keyboard can go on to the next row (master–detail). */
  panelTakesFocus: boolean;
}

export const RowOpenContext = createContext<RowOpen | null>(null);

/** The open row and how to open one; null outside a page with a details panel. */
export const useRowOpen = () => useContext(RowOpenContext);

/** The open-row button of a row, found by its id: focus goes back to it when the panel closes. */
export const openButtonSelector = (id: string) => `[data-open-id="${CSS.escape(id)}"]`;
