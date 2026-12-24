// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import React from 'react';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
  vi,
} from 'vitest';
import { Viewer } from '..';
import { MainAppId } from '../../../constants';
import { HistoryContext } from '../../../context/HistoryContext';
import { initializeEntityState } from '../../../states/entity';
import { initializeWorkerState } from '../../../states/worker';
import type { RegData } from '../../../types/reg';
import { createBrowserHistory } from '../../../utils/history';
import { toPermalink } from '../../../utils/permalink';
import { WorkerClient } from '../../../worker-client';

// jsdom has no layout, so focus-trap would find no tabbable node and throw.
vi.mock('focus-trap', () => ({
  createFocusTrap: () => ({ activate: vi.fn(), deactivate: vi.fn() }),
}));

beforeAll(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('matchMedia', (query: string): Partial<MediaQueryList> => ({
    matches: false,
    media: query,
    addListener: () => {},
    removeListener: () => {},
  }));
});

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
});

const item = (raw: string) => ({ raw, encoded: raw });

const data: RegData = {
  type: 'danger',
  actualDir: 'actual',
  expectedDir: 'expected',
  diffDir: 'diff',
  hasNew: true,
  hadPassed: true,
  hasFailed: true,
  hasDeleted: false,
  newItems: [item('new.png')],
  passedItems: [item('p1.png'), item('p2.png')],
  failedItems: [item('a.png'), item('b.png')],
  deletedItems: [],
};

const requestCalc = vi.fn(() => 1);

const open = (id: string, threeUpLayout?: boolean) => {
  const app = document.createElement('div');
  app.id = MainAppId;
  document.body.appendChild(app);
  window.history.replaceState(null, '', `/${toPermalink(id)}`);

  const worker = new WorkerClient();
  requestCalc.mockClear();
  worker.requestCalc = requestCalc;
  vi.spyOn(worker, 'ximgdiffEnabled', 'get').mockReturnValue(true);
  const store = createStore();
  initializeWorkerState(store, worker);
  initializeEntityState(store, { ...data, threeUpLayout }, worker);

  render(
    <Provider store={store}>
      <HistoryContext.Provider value={createBrowserHistory()}>
        <Viewer />
      </HistoryContext.Provider>
    </Provider>,
    { container: app },
  );
};

const dialog = () => screen.getByRole('dialog');
const images = () =>
  Array.from(dialog().querySelectorAll('img'), (img) =>
    img.getAttribute('src'),
  );
const shown = () => dialog().textContent?.match(/\w+\.png/)?.[0];
const page = (key: string) => {
  fireEvent.keyDown(dialog(), { key });
  return shown();
};

describe('Viewer with threeUpLayout', () => {
  test('opens a changed item with the before, diff and after images side by side', () => {
    open('changed-a.png', true);

    expect(images()).toEqual(['expected/a.png', 'diff/a.png', 'actual/a.png']);
  });

  test('keeps the mode of the reader for the next item and the next report', () => {
    open('changed-a.png', true);
    fireEvent.click(screen.getByText('Diff', { selector: 'button *, button' }));
    expect(images()).toEqual(['diff/a.png']);

    page('ArrowRight');
    expect(images()).toEqual(['diff/b.png']);

    cleanup();
    document.body.innerHTML = '';
    open('changed-a.png', true);
    expect(images()).toEqual(['diff/a.png']);
  });

  test('calculates markers only in a mode that draws them', () => {
    open('changed-a.png', true);
    page('ArrowRight');
    fireEvent.click(screen.getByText('Diff', { selector: 'button *, button' }));
    expect(requestCalc).not.toHaveBeenCalled();
    expect(screen.getByRole('checkbox')).toHaveProperty('disabled', true);

    fireEvent.click(screen.getByText('2up', { selector: 'button *, button' }));
    expect(requestCalc).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('checkbox')).toHaveProperty('disabled', false);
  });

  test('ignores a remembered mode that does not exist', () => {
    window.localStorage.setItem('reg-cli-report-ui:viewer-mode', 'gone');
    open('changed-a.png', true);

    expect(images()).toHaveLength(3);
  });

  test('pages through the items to review only, and from a passed item through the passed ones', () => {
    open('changed-a.png', true);
    expect([
      page('ArrowRight'),
      page('ArrowRight'),
      page('ArrowRight'),
    ]).toEqual(['b.png', 'new.png', 'a.png']);
    expect(page('ArrowLeft')).toBe('new.png');

    cleanup();
    document.body.innerHTML = '';
    open('passed-p1.png', true);
    expect([page('ArrowRight'), page('ArrowRight')]).toEqual([
      'p2.png',
      'p1.png',
    ]);
  });

  test('the arrow keys page on after a mode was chosen with the mouse', () => {
    open('changed-a.png', true);
    const button = screen.getByText('Diff', {
      selector: 'button *, button',
    });
    button.closest('button')!.focus();
    fireEvent.click(button, { detail: 1 });

    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
    expect(shown()).toBe('b.png');
    expect(images()).toEqual(['diff/b.png']);
  });
});

describe('Viewer without threeUpLayout', () => {
  test('opens in the mode Slide, offers no 3up, and pages through every item', () => {
    window.localStorage.setItem('reg-cli-report-ui:viewer-mode', 'diff');
    open('changed-a.png');

    expect(new Set(images())).toEqual(
      new Set(['expected/a.png', 'actual/a.png']),
    );
    expect(screen.queryByText('3up')).toBeNull();
    expect(requestCalc).toHaveBeenCalled();
    expect([
      page('ArrowRight'),
      page('ArrowRight'),
      page('ArrowRight'),
    ]).toEqual(['b.png', 'new.png', 'p1.png']);
  });
});
