import type React from 'react';
import { useEffect } from 'react';
import type { RegFocus } from '../../../../types/reg';

/** Space that stays above the first changed row, so the reader sees where on the page it is. */
const MARGIN = 80;

/**
 * Scrolls to the first changed row as soon as an image of the item is loaded. An item whose changed
 * rows are in view without scrolling, or that has no focus, shows its top.
 */
export const useScrollToFocus = (
  scrollerRef: React.RefObject<HTMLElement | null>,
  focus: RegFocus | undefined,
  /** Changes with every item and mode, which each start at their own position. */
  key: string,
) => {
  useEffect(() => {
    const { current: scroller } = scrollerRef;
    if (scroller == null) {
      return;
    }

    scroller.scrollTop = 0;
    if (focus == null) {
      return;
    }

    const place = () => {
      const img = Array.from(scroller.querySelectorAll('img')).find(
        (i) => i.complete && i.naturalHeight > 0,
      );
      if (img == null) {
        return false;
      }

      const scale = img.clientWidth / img.naturalWidth;
      const top = img.getBoundingClientRect().top;
      const start = top - scroller.getBoundingClientRect().top;
      const last = start + (focus.bottom + 1) * scale;
      if (last > scroller.clientHeight) {
        scroller.scrollTop = Math.max(0, start + focus.top * scale - MARGIN);
      }
      return true;
    };

    if (place()) {
      return;
    }

    // `load` does not bubble, but it can be captured.
    const handleLoad = () => {
      if (place()) {
        scroller.removeEventListener('load', handleLoad, true);
      }
    };
    scroller.addEventListener('load', handleLoad, true);

    return () => scroller.removeEventListener('load', handleLoad, true);
  }, [scrollerRef, focus, key]);
};
