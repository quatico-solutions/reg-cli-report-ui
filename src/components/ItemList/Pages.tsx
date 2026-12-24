import React from 'react';
import * as styles from './ItemList.css';

export type Props = {
  page: number;
  pages: number;
  /** Such as "101–200 of 446". */
  range: string;
  onChange: (page: number) => void;
};

/** The first and the last page, and the ones around the current. A gap of one page shows that page. */
export const pageNumbers = (page: number, pages: number): (number | null)[] => {
  const shown = new Set(
    [1, page - 2, page - 1, page, page + 1, page + 2, pages].filter(
      (n) => n >= 1 && n <= pages,
    ),
  );
  const result: (number | null)[] = [];
  let last = 0;
  [...shown]
    .sort((a, b) => a - b)
    .forEach((n) => {
      if (n - last === 2) {
        result.push(n - 1);
      } else if (n - last > 2) {
        result.push(null);
      }
      result.push(n);
      last = n;
    });

  return result;
};

export const Pages = ({ page, pages, range, onChange }: Props) => (
  <nav className={styles.pages} aria-label="Pages">
    <button
      type="button"
      className={styles.pageButton}
      disabled={page <= 1}
      onClick={() => onChange(page - 1)}
    >
      Previous
    </button>
    {pageNumbers(page, pages).map((n, i) =>
      n == null ? (
        // eslint-disable-next-line react/no-array-index-key
        <span key={`gap-${i}`}>…</span>
      ) : (
        <button
          key={n}
          type="button"
          className={styles.pageButton}
          aria-label={`Page ${n}`}
          aria-current={n === page ? 'page' : undefined}
          onClick={() => onChange(n)}
        >
          {n}
        </button>
      ),
    )}
    <button
      type="button"
      className={styles.pageButton}
      disabled={page >= pages}
      onClick={() => onChange(page + 1)}
    >
      Next
    </button>
    <span className={styles.range}>{range}</span>
  </nav>
);
