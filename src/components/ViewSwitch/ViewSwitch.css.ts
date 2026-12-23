import { style } from '@vanilla-extract/css';
import { Space, tokens } from '../../styles/variables.css';

/** Stays at the top while the list scrolls, so a choice is always at hand. */
export const wrapper = style({
  position: 'sticky',
  top: Space * 1,
  zIndex: 20,
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  gap: Space * 1,
  pointerEvents: 'none',
});

export const group = style({
  pointerEvents: 'auto',
  border: `1px solid ${tokens.color.border}`,
  borderRadius: 27,
});
