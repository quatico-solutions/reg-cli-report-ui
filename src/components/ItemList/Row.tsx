import { clsx } from 'clsx';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNearViewport } from '../../hooks/useNearViewport';
import type { RegEntity } from '../../types/reg';
import { focusOffset } from '../../utils/focus-offset';
import type { ViewState } from '../../utils/viewState';
import { Sign } from '../Sign';
import { BaseButton } from '../internal/BaseButton';
import * as styles from './ItemList.css';

/** How far from the screen a row has its images, in px. Beyond, it keeps only their place. */
const LOAD_MARGIN = 2000;

/** The share of the window that the changed part of an image takes at most. */
const PART_HEIGHT = 0.7;

type Size = [number, number];
type Picture = { label: string; src: string; size?: Size };

const picturesOf = (
  { variant, before, diff, after, size }: RegEntity,
  show: ViewState['show'],
): Picture[] => {
  const old = { label: 'Before', src: before, size: size?.before };
  const now = { label: 'After', src: after, size: size?.after };
  if (variant === 'deleted') {
    return [old];
  }
  if (variant !== 'changed') {
    return [now];
  }

  // The diff image covers both images.
  const both: Size | undefined =
    size?.before && size.after
      ? [
          Math.max(size.before[0], size.after[0]),
          Math.max(size.before[1], size.after[1]),
        ]
      : undefined;
  const marked = { label: 'Diff', src: diff, size: both };
  return show === 'diff' ? [marked] : [old, marked, now];
};

export type Props = {
  entity: RegEntity;
  href: string;
  show: ViewState['show'];
  part: ViewState['part'];
};

export const Row = ({ entity, href, show, part }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLDivElement>(null);
  const near = useNearViewport(ref, LOAD_MARGIN);
  const [box, setBox] = useState<{ width: number; height: number } | null>(
    null,
  );

  const pictures = picturesOf(entity, show);
  const sized = pictures.every(({ size }) => size != null);
  const widest = Math.max(...pictures.map(({ size }) => size?.[0] ?? 0));
  const highest = Math.max(...pictures.map(({ size }) => size?.[1] ?? 0));
  const { focus } = entity;
  const cropped = part === 'changed' && sized && focus != null;

  const measure = useCallback(() => {
    const { current } = first;
    if (current != null) {
      const { clientWidth: width, clientHeight: height } = current;
      setBox((old) =>
        old?.width === width && old.height === height ? old : { width, height },
      );
    }
  }, []);

  useEffect(() => {
    const { current } = first;
    if (!cropped || current == null) {
      return;
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(current);
    return () => observer.disconnect();
  }, [cropped, measure, show]);

  let offset = 0;
  let outside = 0;
  if (cropped && box != null && box.width > 0) {
    // All images of a row have one scale, so one offset puts the same rows side by side.
    const scale = box.width / (pictures[0].size?.[0] ?? widest);
    offset = focusOffset(focus, scale, highest * scale, box.height);
    const from = offset / scale;
    const to = (offset + box.height) / scale;
    outside = (focus.areas ?? []).filter(
      ([top, bottom]) => bottom < from || top > to,
    ).length;
  }

  return (
    <div ref={ref} id={entity.id} className={styles.row}>
      <BaseButton className={styles.link} href={href}>
        <div className={styles.head}>
          <Sign variant={entity.variant} />
          <span className={styles.name}>{entity.name}</span>
          {outside > 0 && (
            <span className={styles.note}>
              {outside === 1
                ? '1 more change outside this part'
                : `${outside} more changes outside this part`}
            </span>
          )}
        </div>
        <div
          className={styles.images}
          style={{
            gridTemplateColumns: `repeat(${pictures.length}, minmax(0, 1fr))`,
          }}
        >
          {pictures.map(({ label, src, size }, i) => (
            <div key={label} className={styles.cell}>
              <div
                ref={i === 0 ? first : undefined}
                className={clsx(
                  styles.frame,
                  size == null && styles.frameWithoutSize,
                )}
                style={
                  size == null
                    ? undefined
                    : {
                        width: `${(size[0] / widest) * 100}%`,
                        maxWidth: size[0],
                        aspectRatio: `${size[0]} / ${cropped ? highest : size[1]}`,
                        maxHeight: cropped
                          ? `${PART_HEIGHT * 100}vh`
                          : undefined,
                      }
                }
              >
                {near && (
                  <img
                    alt={label}
                    className={
                      size == null ? styles.imageWithoutSize : styles.image
                    }
                    src={src}
                    decoding="async"
                    style={
                      offset > 0
                        ? { transform: `translateY(${-offset}px)` }
                        : undefined
                    }
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </BaseButton>
    </div>
  );
};
