// @vitest-environment jsdom
import { beforeEach, describe, expect, test } from 'vitest';
import { readViewState, withParams, writeViewState } from '../viewState';

beforeEach(() => {
  window.localStorage.clear();
});

describe('withParams', () => {
  test('replaces, adds and removes parameters, and leaves the others as they are written', () => {
    expect(withParams('?id=a%20b&view=list', { view: 'overview' })).toBe(
      '?id=a%20b&view=overview',
    );
    expect(withParams('', { id: 'changed-a&b' })).toBe('?id=changed-a%26b');
    expect(withParams('?id=a', { id: null })).toBe('');
  });
});

describe('view state', () => {
  test('is the overview with whole three-up images on the first visit', () => {
    expect(readViewState('')).toEqual({
      view: 'overview',
      show: '3up',
      part: 'whole',
      page: 1,
    });
  });

  test('reads the search, and ignores values it does not know', () => {
    expect(
      readViewState('?view=list&show=diff&part=changed&page=3'),
    ).toMatchObject({ view: 'list', show: 'diff', part: 'changed', page: 3 });
    expect(readViewState('?view=x&show=&part=y&page=-1')).toEqual(
      readViewState(''),
    );
    expect(readViewState('?page=1.5').page).toBe(1);
  });

  test('writes the whole state of the list, and only the name of the overview', () => {
    const list = writeViewState('?id=a', { view: 'list', page: 2 });
    expect(list).toBe('?id=a&view=list&show=3up&part=whole&page=2');
    expect(writeViewState(list, { view: 'overview' })).toBe(
      '?id=a&view=overview',
    );
  });

  test('remembers the choices, not the page, for a search that does not name them', () => {
    writeViewState('', { view: 'list', show: 'diff', page: 4 });
    expect(readViewState('')).toEqual({
      view: 'list',
      show: 'diff',
      part: 'whole',
      page: 1,
    });
    expect(readViewState('?view=overview').view).toBe('overview');
  });
});
