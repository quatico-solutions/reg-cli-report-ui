import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useThreeUpLayout } from '../../states/entity';
import { Color } from '../../styles/variables.css';
import type { RegEntity, RegFocus } from '../../types/reg';
import { toPermalink } from '../../utils/permalink';
import { IconButton } from '../IconButton';
import { Image } from '../Image';
import { Menu } from '../Menu';
import { Sign } from '../Sign';
import { MoreIcon } from '../icons/MoreIcon';
import { BaseButton } from '../internal/BaseButton';
import { Ellipsis } from '../internal/Ellipsis';
import { Transparent } from '../internal/Transparent';
import * as styles from './Card.css';

// A card the list mounts during fast scrolling would otherwise queue its image request in front of
// the cards that stay on screen. Measured at 1280x800, a card stays mounted about 85 ms at 400 px
// per frame and 115 ms at 300; 100 ms let the slower of those through. Setting src only after
// scrolling stops was rejected: no image would load while scrolling slowly.
const CARD_SRC_DELAY = 150;

const imageSrc = (entity: RegEntity) => {
  switch (entity.variant) {
    case 'changed':
      return entity.diff;
    case 'new':
    case 'passed':
      return entity.after;
    case 'deleted':
      return entity.before;
  }
};

/**
 * Where a cell of `cellHeight` px shows an image of `drawn` px, in px from the top
 * of the drawn image. It is centred on the middle of the rows `top` to `bottom`
 * (scaled by `scale`) and clamped to the image. Rows higher than the cell
 * start at the top edge of the rows.
 */
export const focusOffset = (
  focus: RegFocus,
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

type CellProps = { src: string; focus?: RegFocus };

/**
 * One image of the three-up row. With a focus, the image moves up so that the
 * cell shows the changed rows, and the title of the cell names the visible
 * rows. The three cells of an item use the same rows, so they stay aligned.
 * Without a focus, the cell shows the top of the image.
 */
const ThreeUpCell = ({ src, focus }: CellProps) => {
  const cell = useRef<HTMLDivElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!focus || !img) {
      return;
    }

    const place = () => {
      const { current: box } = cell;
      if (!box) {
        return;
      }
      // The placeholder of an image that is not in the report shows whole.
      if (
        img.hasAttribute('data-dt-not-archived') ||
        !img.naturalWidth ||
        !img.naturalHeight
      ) {
        img.style.transform = '';
        box.removeAttribute('title');
        return;
      }
      const cellHeight = box.clientHeight;
      const scale = Math.min(1, img.clientWidth / img.naturalWidth);
      const drawn = img.naturalHeight * scale;
      const offset = focusOffset(focus, scale, drawn, cellHeight);
      img.style.transform = offset > 0 ? `translateY(${-offset}px)` : '';
      const first = Math.floor(offset / scale);
      const last = Math.min(
        img.naturalHeight,
        Math.ceil((offset + cellHeight) / scale),
      );
      box.title = `rows ${first}\u2013${last} of ${img.naturalHeight}`;
    };

    place();
    img.addEventListener('load', place);
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null;
    observer?.observe(img);
    return () => {
      img.removeEventListener('load', place);
      observer?.disconnect();
      img.style.transform = '';
    };
  }, [img, focus, src]);

  return (
    <div ref={cell} className={styles.imageThreeUp}>
      <span className={styles.imageInner}>
        <Image
          ref={setImg}
          lazy={true}
          srcDelay={CARD_SRC_DELAY}
          src={src}
          width="100%"
          height="100%"
          fit="scale-down"
        />
      </span>
      <Transparent />
    </div>
  );
};

export type Props = {
  href: string;
  entity: RegEntity;
  menus: { label: string; href: string }[];
  onCopy: () => void;
  /** The clipboard refused the link, or is missing outside a secure context. */
  onCopyError: () => void;
};

export const Card = ({ href, entity, menus, onCopy, onCopyError }: Props) => {
  const anchor = useRef<HTMLButtonElement>(null);
  // Not derived from `entity.id`: an id may contain spaces, which split an `aria-controls` list.
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const threeUpLayout = useThreeUpLayout();

  const handleMenuOpen = useCallback(
    (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setOpen(true);
    },
    [],
  );

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  const handleOpenClick = useCallback(() => {
    setOpen(false);
  }, []);

  const handleCopyClick = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      const { origin, pathname } = window.location;
      try {
        await window.navigator.clipboard.writeText(
          `${origin}${pathname}${toPermalink(entity.id)}`,
        );
      } catch {
        onCopyError();
        return;
      }
      onCopy();
    },
    [entity.id, onCopy, onCopyError],
  );

  const is3up = threeUpLayout && entity.variant === 'changed';

  return (
    <div id={entity.id} className={styles.wrapper}>
      <BaseButton
        className={styles.inner}
        href={href}
        onClick={handleOpenClick}
      >
        <div className={styles.sign}>
          <Sign variant={entity.variant} />
        </div>

        {is3up ? (
          <div className={styles.imageRow}>
            <ThreeUpCell src={entity.before} focus={entity.focus} />
            <ThreeUpCell src={entity.diff} focus={entity.focus} />
            <ThreeUpCell src={entity.after} focus={entity.focus} />
          </div>
        ) : (
          <div className={styles.image}>
            <span className={styles.imageInner}>
              <Image
                lazy={true}
                srcDelay={CARD_SRC_DELAY}
                src={imageSrc(entity)}
                width="100%"
                height="100%"
                fit="scale-down"
              />
            </span>
            <Transparent />
          </div>
        )}

        <div title={entity.name} className={styles.title}>
          <Ellipsis line={2}>{entity.name}</Ellipsis>
        </div>
      </BaseButton>

      <div className={styles.menu}>
        <IconButton
          ref={anchor}
          aria-label="Open menu"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={handleMenuOpen}
        >
          <MoreIcon fill={Color.TEXT_BASE} />
        </IconButton>

        <Menu
          id={menuId}
          placement="bottom-left"
          anchor={anchor}
          open={open}
          onRequestClose={handleClose}
        >
          <Menu.Item href={href} onClick={handleOpenClick}>
            Open
          </Menu.Item>

          <Menu.Item onClick={handleCopyClick}>Copy Link</Menu.Item>

          {menus.map(({ label, href }, i) => (
            <Menu.Item key={i} href={href}>
              {label}
            </Menu.Item>
          ))}
        </Menu>
      </div>
    </div>
  );
};
