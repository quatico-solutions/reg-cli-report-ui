import { style } from '@vanilla-extract/css';
import {
  ScrollMargin,
  Space,
  tokens,
  typography,
} from '../../styles/variables.css';

export const list = style({
  display: 'grid',
  gap: Space * 4,
  margin: 0,
  padding: 0,
  listStyle: 'none',
});

export const row = style({
  scrollMarginTop: ScrollMargin,
});

export const link = style({
  display: 'block',
  width: '100%',
  borderWidth: 0,
  borderRadius: 6,
  background: tokens.color.white,
  boxShadow: tokens.shadow.lv3,
  color: tokens.color.textBase,
  textAlign: 'left',
  textDecoration: 'none',
  cursor: 'pointer',
  ':hover': {
    boxShadow: tokens.shadow.lv1,
  },
  ':focus-visible': {
    boxShadow: tokens.state.focus,
  },
});

export const head = style({
  display: 'flex',
  alignItems: 'center',
  gap: Space * 1.5,
  padding: Space * 1.5,
});

export const name = style([
  typography.subTitle3,
  {
    flex: '1 1 auto',
    overflowWrap: 'anywhere',
  },
]);

export const note = style({
  flex: 'none',
  color: tokens.color.textSub,
  fontSize: tokens.fontSize.body3,
});

export const images = style({
  display: 'grid',
  gap: Space * 1,
  alignItems: 'start',
  padding: `0 ${Space * 1.5}px ${Space * 1.5}px`,
});

export const cell = style({
  minWidth: 0,
});

/** The place of an image. It has the size of the image before the image loads, and keeps it when the image is dropped. */
export const frame = style({
  position: 'relative',
  overflow: 'hidden',
  margin: '0 auto',
  outline: `1px solid ${tokens.color.border}`,
  background: tokens.color.white,
});

export const frameWithoutSize = style({
  minHeight: 160,
  textAlign: 'center',
});

export const image = style({
  display: 'block',
  width: '100%',
});

export const imageWithoutSize = style({
  maxWidth: '100%',
});

export const pages = style({
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  alignItems: 'center',
  gap: Space * 0.5,
  margin: `${Space * 4}px 0`,
});

export const pageButton = style([
  typography.button,
  {
    minWidth: 40,
    height: 40,
    fontFamily: 'inherit',
    padding: `0 ${Space * 1}px`,
    borderWidth: 0,
    borderRadius: 20,
    background: 'transparent',
    color: tokens.color.textBase,
    cursor: 'pointer',
    ':hover': {
      background: tokens.color.hoverBlack,
    },
    ':focus-visible': {
      boxShadow: tokens.state.focus,
    },
    ':disabled': {
      opacity: 0.4,
      cursor: 'default',
    },
    selectors: {
      '&[aria-current="page"]': {
        background: tokens.color.brandPrimary,
        color: tokens.color.white,
      },
    },
  },
]);

export const range = style({
  margin: `0 ${Space * 2}px`,
  color: tokens.color.textSub,
  fontSize: tokens.fontSize.body2,
});
