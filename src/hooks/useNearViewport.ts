import type React from 'react';
import { useEffect, useState } from 'react';

/** Whether the element is on the screen or at most `margin` px away from it. */
export const useNearViewport = (
  ref: React.RefObject<Element | null>,
  margin: number,
) => {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const { current: element } = ref;
    if (element == null) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => setNear(entries[entries.length - 1].isIntersecting),
      { rootMargin: `${margin}px 0px` },
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, [ref, margin]);

  return near;
};
