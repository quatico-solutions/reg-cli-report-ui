import React from 'react';
import type { RegEntity } from '../../types/reg';
import { BaseButton } from '../internal/BaseButton';
import * as styles from './PassedRow.css';

export type Props = {
  href: string;
  entity: RegEntity;
};

/** A passed item as one line without an image. The line opens the item in the Viewer. */
export const PassedRow = ({ href, entity }: Props) => (
  <div id={entity.id} className={styles.wrapper}>
    <BaseButton className={styles.inner} href={href}>
      <span className={styles.state}>unchanged</span>
      <span title={entity.name} className={styles.name}>
        {entity.name}
      </span>
    </BaseButton>
  </div>
);
