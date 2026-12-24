import { style } from '@vanilla-extract/css';
import { ScrollMargin, Size, Space, tokens } from '../../styles/variables.css';

export const wrapper = style({
  height: Size.PASSED_ROW_HEIGHT,
  scrollMarginTop: ScrollMargin,
});

export const inner = style({
  display: 'flex',
  alignItems: 'center',
  gap: Space * 2,
  width: '100%',
  height: '100%',
  padding: `0 ${Space * 1}px`,
  borderWidth: 0,
  borderRadius: 4,
  background: 'none',
  color: tokens.color.textBase,
  fontSize: tokens.fontSize.body2,
  textAlign: 'left',
  textDecoration: 'none',
  cursor: 'pointer',
  ':hover': {
    background: tokens.color.white,
  },
  ':focus-visible': {
    boxShadow: tokens.state.focus,
  },
});

export const state = style({
  flex: 'none',
  color: tokens.color.textSub,
});

export const name = style({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});
