import type { RegFocus } from '../types/reg';

/**
 * Where a cell of `cellHeight` px shows an image of `drawn` px, in px from the top
 * of the drawn image. It is centred on the middle of the rows `top` to `bottom`
 * (scaled by `scale`) and clamped to the image. Rows higher than the cell
 * start at the top edge of the rows.
 */
export const focusOffset = (
  focus: Pick<RegFocus, 'top' | 'bottom'>,
  scale: number,
  drawn: number,
  cellHeight: number,
): number => {
  const max = Math.max(0, drawn - cellHeight);
  const rows = (focus.bottom - focus.top + 1) * scale;
  const start =
    rows > cellHeight
      ? focus.top * scale
      : ((focus.top + focus.bottom + 1) / 2) * scale - cellHeight / 2;
  return Math.min(max, Math.max(0, start));
};
