import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useHistory } from '../../hooks/useHistory';
import {
  useDefaultItems,
  useEntities,
  useSetHighlightedId,
  useThreeUpLayout,
} from '../../states/entity';
import { useWorkerClient } from '../../states/worker';
import type { WorkerEventDataPayload } from '../../types/event';
import { WorkerEventType } from '../../types/event';
import type { Matching, RegEntity } from '../../types/reg';
import type { Location } from '../../utils/history';
import { findPermalinkEntity, readPermalinkId } from '../../utils/permalink';
import { readViewState, withParams } from '../../utils/viewState';
import { Viewer as Component } from './Viewer';
import { MARKER_MODES } from './constants';

type Current = {
  entity: RegEntity | null;
  matching: Matching | null;
};

const defaultCurrent: Current = {
  entity: null,
  matching: null,
};

export type Props = {};

const Renderer = () => {
  const history = useHistory();
  const { allItems: shownItems, isFiltered } = useEntities();
  const threeUpLayout = useThreeUpLayout();
  const defaultItems = useDefaultItems();
  const setHighlightedId = useSetHighlightedId();
  const worker = useWorkerClient();

  // The history listener is registered once, so it reads the items through a ref.
  const defaultItemsRef = useRef(defaultItems);
  defaultItemsRef.current = defaultItems;

  const seqRef = useRef(0);
  const [current, setCurrent] = useState<Current>(defaultCurrent);
  const [markersEnabled, setMarkersEnabled] = useState(true);
  const [mode, setMode] = useState<string | null>(null);
  const markersInMode = mode != null && MARKER_MODES.includes(mode);

  useEffect(() => {
    const { entity } = current;
    const needsCalc =
      entity != null &&
      markersEnabled &&
      markersInMode &&
      current.matching == null &&
      entity.variant === 'changed';

    // Nobody shows the markers of an earlier request any more: drop it, and ignore its result.
    if (!needsCalc) {
      worker.cancelCalc();
      seqRef.current = 0;
    }

    if (entity == null || markersEnabled === false) {
      return;
    }

    const listener = (
      payload: WorkerEventDataPayload<WorkerEventType.RESULT_CALC>,
    ) => {
      if (seqRef.current === payload.seq) {
        setCurrent({
          ...current,
          matching: payload.result,
        });
      }
    };

    worker.subscribe(WorkerEventType.RESULT_CALC, listener);

    if (needsCalc) {
      seqRef.current = worker.requestCalc({
        raw: entity.name,
        actualSrc: entity.after,
        expectedSrc: entity.before,
      });
    }

    return () => worker.unsubscribe(WorkerEventType.RESULT_CALC, listener);
  }, [worker, current, markersEnabled, markersInMode]);

  useEffect(() => {
    const sync = (location: Location) => {
      const id = readPermalinkId(location.search);

      if (id != null) {
        const entity = findPermalinkEntity(id, defaultItemsRef.current);
        if (entity != null) {
          setCurrent({ entity, matching: null });
        }
      } else {
        setCurrent(defaultCurrent);
      }
    };

    sync(history.location);

    return history.listen(sync);
  }, [history]);

  const open = useCallback(
    (id: string) => {
      history.push({ search: withParams(history.location.search, { id }) });
    },
    [history],
  );

  // With the three-up layout, a reader pages through the items to review and does not run on into
  // the passed ones, which are most of a report. From a passed item, the passed ones follow.
  const inPassed = current.entity?.variant === 'passed';
  const allItems = useMemo(
    () =>
      threeUpLayout
        ? shownItems.filter(
            ({ variant }) => (variant === 'passed') === inPassed,
          )
        : shownItems,
    [threeUpLayout, shownItems, inPassed],
  );

  // Derived from the shown items, so that previous / next follow the order the filter shows.
  const index =
    current.entity == null
      ? -1
      : allItems.findIndex((item) => item.id === current.entity?.id);

  useEffect(() => {
    if (isFiltered && current.entity != null) {
      setHighlightedId(current.entity.id);
    }
  }, [isFiltered, current.entity, setHighlightedId]);

  const handleNext = useCallback(() => {
    if (allItems.length === 0) {
      return;
    }
    const next = index + 1;
    if (next < allItems.length) {
      open(allItems[next].id);
    } else {
      open(allItems[0].id);
    }
  }, [open, allItems, index]);

  const handlePrevious = useCallback(() => {
    if (allItems.length === 0) {
      return;
    }
    const previous = index - 1;
    if (previous >= 0) {
      open(allItems[previous].id);
    } else {
      open(allItems[allItems.length - 1].id);
    }
  }, [open, allItems, index]);

  const handleClose = useCallback(() => {
    history.push({ search: withParams(history.location.search, { id: null }) });
  }, [history]);

  const handleMarkersToggle = useCallback(() => {
    const value = !markersEnabled;
    setMarkersEnabled(value);

    if (!value && current.matching != null) {
      setCurrent((cur) => ({
        ...cur,
        matching: null,
      }));
    }
  }, [markersEnabled, current]);

  // From the list with the diffs only, an item opens as its diff.
  const { view, show } = readViewState(history.location.search);
  const defaultMode =
    threeUpLayout && view === 'list' && show === 'diff' ? 'diff' : undefined;

  return (
    <Component
      total={allItems.length}
      current={index < 0 ? null : index + 1}
      entity={current.entity}
      matching={current.matching}
      markersAvailable={worker.ximgdiffEnabled}
      markersEnabled={markersEnabled}
      markersInMode={markersInMode}
      defaultMode={defaultMode}
      onModeChange={setMode}
      onNext={handleNext}
      onPrevious={handlePrevious}
      onRequestClose={handleClose}
      onMarkersToggle={handleMarkersToggle}
    />
  );
};

export const Viewer = () => <Renderer />;
