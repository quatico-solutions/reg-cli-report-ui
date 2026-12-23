import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ViewState } from '../utils/viewState';
import { readViewState, writeViewState } from '../utils/viewState';
import { useHistory } from './useHistory';

/** The search of the page, which changes with every link and every step through the history. */
export const useSearch = () => {
  const history = useHistory();
  const [search, setSearch] = useState(history.location.search);

  useEffect(() => {
    setSearch(history.location.search);
    return history.listen((location) => setSearch(location.search));
  }, [history]);

  return search;
};

export const useViewState = () => {
  const history = useHistory();
  const search = useSearch();
  const state = useMemo(() => readViewState(search), [search]);

  const change = useCallback(
    (changes: Partial<ViewState>) => {
      history.push({
        search: writeViewState(history.location.search, changes),
      });
    },
    [history],
  );

  return [state, change] as const;
};
