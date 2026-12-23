import React, { useCallback, useState } from 'react';
import { Image } from '../../../Image';
import * as styles from './ThreeUp.css';

export type Props = {
  before: string;
  diff: string;
  after: string;
};

/**
 * The before, diff and after images side by side. An image narrower than the widest one is drawn
 * narrower too, so all three have the same scale and the same rows stand side by side.
 */
export const ThreeUp = ({ before, diff, after }: Props) => {
  const [widths, setWidths] = useState<{ [src: string]: number }>({});
  const widest = Math.max(
    0,
    ...[before, diff, after].map((s) => widths[s] ?? 0),
  );

  const handleLoad = useCallback((e: React.SyntheticEvent<HTMLDivElement>) => {
    const { target, currentTarget } = e;
    const src = currentTarget.dataset.src;
    if (src == null || !(target instanceof HTMLImageElement)) {
      return;
    }
    const { naturalWidth } = target;
    setWidths((all) =>
      all[src] === naturalWidth ? all : { ...all, [src]: naturalWidth },
    );
  }, []);

  const view = (label: string, src: string) => {
    const width = widths[src];

    return (
      <figure className={styles.view}>
        <figcaption className={styles.label}>{label}</figcaption>
        <div
          className={styles.image}
          data-src={src}
          onLoad={handleLoad}
          style={
            width == null || widest === 0
              ? undefined
              : { width: `${(width / widest) * 100}%`, maxWidth: width }
          }
        >
          <Image src={src} />
        </div>
      </figure>
    );
  };

  return (
    <div className={styles.wrapper}>
      {view('Before', before)}
      {view('Diff', diff)}
      {view('After', after)}
    </div>
  );
};
