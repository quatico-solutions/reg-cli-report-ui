/**
 * A choice of the reader that the browser remembers for the next report. Reading or writing it can
 * throw, for example when the browser blocks storage for the page; the choice then lasts as long as the page.
 */
const PREFIX = 'reg-cli-report-ui:';

export const readPreference = <T extends string>(
  name: string,
  allowed: readonly T[],
): T | null => {
  try {
    const value = window.localStorage.getItem(PREFIX + name);
    return allowed.find((item) => item === value) ?? null;
  } catch {
    return null;
  }
};

export const writePreference = (name: string, value: string) => {
  try {
    window.localStorage.setItem(PREFIX + name, value);
  } catch {
    // NOP: the choice is not remembered.
  }
};
