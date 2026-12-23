import { readPreference, writePreference } from './preference';

/** The choices of the reader on how the report shows its items. */
export type ViewState = {
  /** The cards of every item, or the items to review below each other. */
  view: 'overview' | 'list';
  /** In the list: all images of a changed item, or its diff alone. */
  show: '3up' | 'diff';
  /** In the list: whole images, or the part of each that changed. */
  part: 'whole' | 'changed';
  /** In the list: the page, from 1. */
  page: number;
};

const choices = {
  view: ['overview', 'list'],
  show: ['3up', 'diff'],
  part: ['whole', 'changed'],
} as const;

type Choice = keyof typeof choices;

const choiceKeys = Object.keys(choices) as Choice[];

const split = (search: string) =>
  search.replace(/^\?/, '').split('&').filter(Boolean);

const nameOf = (parameter: string) => parameter.split('=')[0];

/** `search` with the given parameters replaced. The others stay as they are written, and null removes one. */
export const withParams = (
  search: string,
  changes: { [name: string]: string | null },
) => {
  const kept = split(search).filter((p) => !(nameOf(p) in changes));
  const added = Object.entries(changes).flatMap(([name, value]) =>
    value == null ? [] : [`${name}=${encodeURIComponent(value)}`],
  );
  const parameters = [...kept, ...added];

  return parameters.length > 0 ? `?${parameters.join('&')}` : '';
};

const readParam = (search: string, name: string) =>
  split(search)
    .find((p) => nameOf(p) === name)
    ?.slice(name.length + 1);

/** The state a search names. What it leaves out is the last choice of the reader, or the default. */
export const readViewState = (search: string): ViewState => {
  const read = <K extends Choice>(name: K): ViewState[K] => {
    const allowed: readonly string[] = choices[name];
    const value = readParam(search, name);
    return (
      value != null && allowed.includes(value)
        ? value
        : (readPreference(name, allowed) ?? allowed[0])
    ) as ViewState[K];
  };
  const page = Number(readParam(search, 'page'));

  return {
    view: read('view'),
    show: read('show'),
    part: read('part'),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
};

/** The search of a state: the changes on `search`, so that a copied link shows the same. */
export const writeViewState = (
  search: string,
  changes: Partial<ViewState>,
): string => {
  const next = { ...readViewState(search), ...changes };
  choiceKeys.forEach((name) => {
    if (name in changes) {
      writePreference(name, next[name]);
    }
  });

  const list = next.view === 'list';
  return withParams(search, {
    view: next.view,
    show: list ? next.show : null,
    part: list ? next.part : null,
    page: list && next.page > 1 ? String(next.page) : null,
  });
};
