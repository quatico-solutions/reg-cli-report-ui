import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import { useHistory } from '../../hooks/useHistory';
import { useSearch } from '../../hooks/useViewState';
import { useEntities } from '../../states/entity';
import { ScrollMargin } from '../../styles/variables.css';
import { readPermalinkId } from '../../utils/permalink';
import type { ViewState } from '../../utils/viewState';
import { withParams } from '../../utils/viewState';
import * as styles from './ItemList.css';
import { Pages } from './Pages';
import { Row } from './Row';

/** Items per page. A page of changed items holds three images for each. */
export const PAGE_SIZE = 100;

export type Props = {
  state: ViewState;
  onChange: (changes: Partial<ViewState>) => void;
};

const rowOf = (id: string) => document.getElementById(id);

const isOnScreen = (element: Element) => {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > ScrollMargin && top < window.innerHeight;
};

/** The changed, new and deleted items below each other, for a reader who scrolls through all of them. */
export const ItemList = ({ state, onChange }: Props) => {
  const { allItems, input } = useEntities();
  const history = useHistory();
  const search = useSearch();
  const listRef = useRef<HTMLUListElement>(null);

  const items = useMemo(
    () => allItems.filter(({ variant }) => variant !== 'passed'),
    [allItems],
  );
  // The shortcuts to a section jump to its first item, which carries the name of the section.
  const firstOf = useMemo(() => {
    const first = new Map<string, string>();
    items.forEach(({ variant, id }) => {
      if (!first.has(variant)) {
        first.set(variant, id);
      }
    });
    return first;
  }, [items]);
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const page = Math.min(state.page, pages);
  const start = (page - 1) * PAGE_SIZE;
  const shown = items.slice(start, start + PAGE_SIZE);

  /** The row that the next render has to bring to the top. */
  const target = useRef<string | null>(null);

  const goTo = useCallback(
    (id: string) => {
      const index = items.findIndex((item) => item.id === id);
      if (index < 0) {
        return false;
      }
      const next = Math.floor(index / PAGE_SIZE) + 1;
      if (next === page) {
        rowOf(id)?.scrollIntoView();
      } else {
        target.current = id;
        onChange({ page: next });
      }
      return true;
    },
    [items, page, onChange],
  );

  const handlePage = useCallback(
    (next: number) => {
      target.current = items[(next - 1) * PAGE_SIZE]?.id ?? null;
      onChange({ page: next });
    },
    [items, onChange],
  );

  // Other images or another part give the rows other heights. The row at the top of the screen stays there.
  const { show, part } = state;
  const layout = `${show} ${part}`;
  const previousLayout = useRef(layout);
  const top = useRef<string | null>(null);
  useEffect(() => {
    const remember = () => {
      const row = Array.from(listRef.current?.children ?? []).find(
        (li) => li.getBoundingClientRect().bottom > ScrollMargin,
      );
      top.current = row?.firstElementChild?.id ?? null;
    };
    remember();
    document.addEventListener('scroll', remember, { passive: true });
    return () => document.removeEventListener('scroll', remember);
  }, [page]);

  useLayoutEffect(() => {
    let id = target.current;
    target.current = null;
    if (previousLayout.current !== layout) {
      previousLayout.current = layout;
      // The first row needs no help: above it is the head of the report.
      id ??= top.current === shown[0]?.id ? null : top.current;
    }
    if (id != null) {
      rowOf(id)?.scrollIntoView();
    }
  }, [layout, page, shown]);

  // Another filter starts at its first page.
  const previousInput = useRef(input);
  useEffect(() => {
    if (previousInput.current !== input) {
      previousInput.current = input;
      if (state.page !== 1) {
        onChange({ page: 1 });
      }
    }
  }, [input, state.page, onChange]);

  // The sidebar, the shortcuts and links name an item or a section in the hash.
  const loaded = useRef(false);
  useEffect(() => {
    const follow = () => {
      const hash = window.location.hash.slice(1);
      if (hash === '') {
        return;
      }
      const id = firstOf.get(hash) ?? hash;
      if (!goTo(id) && !goTo(decodeURIComponent(id))) {
        // The passed items are in the overview only, which follows the hash itself.
        // The reader did not choose it, so the browser does not remember it.
        history.push({
          search: withParams(history.location.search, {
            view: 'overview',
            show: null,
            part: null,
            page: null,
          }),
        });
        setTimeout(() => {
          window.location.hash = hash;
        });
      }
    };
    if (!loaded.current) {
      loaded.current = true;
      follow();
    }
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, [firstOf, goTo, history]);

  // Back from the Viewer, the list shows the item that the reader saw last.
  const viewed = useRef<string | null>(null);
  useEffect(() => {
    const id = readPermalinkId(search);
    if (id != null) {
      viewed.current = decodeURIComponent(id);
      return;
    }
    const last = viewed.current;
    viewed.current = null;
    if (last != null) {
      const row = rowOf(last);
      if (row == null || !isOnScreen(row)) {
        goTo(last);
      }
    }
  }, [search, goTo]);

  if (items.length === 0) {
    return <p>No changed, new or deleted items.</p>;
  }

  const range = `${start + 1}–${start + shown.length} of ${items.length}`;
  const navigation = (
    <Pages page={page} pages={pages} range={range} onChange={handlePage} />
  );

  return (
    <>
      {navigation}
      <ul ref={listRef} className={styles.list}>
        {shown.map((entity) => (
          <li
            key={entity.id}
            className={styles.row}
            id={
              firstOf.get(entity.variant) === entity.id
                ? entity.variant
                : undefined
            }
          >
            <Row
              entity={entity}
              href={withParams(history.location.search, { id: entity.id })}
              show={show}
              part={part}
            />
          </li>
        ))}
      </ul>
      {navigation}
    </>
  );
};
