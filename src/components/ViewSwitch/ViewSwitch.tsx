import React from 'react';
import type { ViewState } from '../../utils/viewState';
import { ChoiceGroup } from '../ChoiceGroup';
import * as styles from './ViewSwitch.css';

export type Props = {
  state: ViewState;
  onChange: (changes: Partial<ViewState>) => void;
};

const views = [
  { value: 'overview', label: 'Overview' },
  { value: 'list', label: 'List' },
];

const shows = [
  { value: '3up', label: '3up' },
  { value: 'diff', label: 'Diff only' },
];

const parts = [
  { value: 'whole', label: 'Whole image' },
  { value: 'changed', label: 'Changed part' },
];

const columns = { gridTemplateColumns: 'repeat(2, auto)' };

/** The choice between the views and, for the list, of what a row shows. */
export const ViewSwitch = ({ state, onChange }: Props) => (
  <div className={styles.wrapper}>
    <div className={styles.group}>
      <ChoiceGroup
        aria-label="View"
        style={columns}
        options={views}
        value={state.view}
        onChange={(value) => onChange({ view: value as ViewState['view'] })}
      />
    </div>
    {state.view === 'list' && (
      <>
        <div className={styles.group}>
          <ChoiceGroup
            aria-label="Images"
            style={columns}
            options={shows}
            value={state.show}
            onChange={(value) => onChange({ show: value as ViewState['show'] })}
          />
        </div>
        <div className={styles.group}>
          <ChoiceGroup
            aria-label="Part of the images"
            style={columns}
            options={parts}
            value={state.part}
            onChange={(value) => onChange({ part: value as ViewState['part'] })}
          />
        </div>
      </>
    )}
  </div>
);
