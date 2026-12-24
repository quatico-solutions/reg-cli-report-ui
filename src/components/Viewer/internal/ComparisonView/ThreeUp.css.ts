import { style } from '@vanilla-extract/css';
import {
  BreakPoint,
  Space,
  tokens,
  typography,
} from '../../../../styles/variables.css';

export const wrapper = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gridGap: Space * 1,
  alignItems: 'start',
  '@media': {
    [`(min-width: ${BreakPoint.MEDIUM}px)`]: {
      gridGap: Space * 2,
    },
  },
});

export const view = style({
  margin: 0,
});

export const label = style([
  typography.subTitle3,
  {
    marginBottom: Space * 1,
    color: tokens.color.textSub,
    textAlign: 'center',
  },
]);

export const image = style({
  margin: '0 auto',
});
