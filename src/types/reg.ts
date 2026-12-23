export type RegVariant = 'passed' | 'new' | 'changed' | 'deleted';

export type XIMGDiffConfig = {
  enabled: boolean;
  workerUrl?: string;
};

/**
 * The rows where the baseline and the actual image differ, in image pixels from
 * the top, both ends included. `height` is the height of the larger image.
 */
export type RegFocus = {
  top: number;
  bottom: number;
  height: number;
  /** The separate changed parts from top to bottom, as first and last row. */
  areas?: [number, number][];
};

/** Width and height of the images of an item, in image pixels. */
export type RegItemSize = {
  before?: [number, number];
  after?: [number, number];
};

export type RegItem = {
  raw: string;
  encoded: string;
  /** Optional. Read by the three-up layout of a changed item. */
  focus?: RegFocus;
  /** Optional. Gives an image of the list its place before it loads. */
  size?: RegItemSize;
};

export type RegLink = {
  href: string;
  label: string;
};

export type RegData = {
  type: 'success' | 'danger';
  actualDir: string;
  expectedDir: string;
  diffDir: string;
  hasNew: boolean;
  hadPassed: boolean;
  hasFailed: boolean;
  hasDeleted: boolean;
  newItems: RegItem[];
  passedItems: RegItem[];
  failedItems: RegItem[];
  deletedItems: RegItem[];
  ximgdiffConfig?: XIMGDiffConfig;
  links?: RegLink[];
  /** The format of the diff images, as reg-cli spells the field (sic). */
  diffImageExtention?: 'webp' | 'png';
  /** The same, spelled right, read too in case reg-cli corrects the name. */
  diffImageExtension?: 'webp' | 'png';
  threeUpLayout?: boolean;
};

export type RegEntity = {
  id: string;
  variant: RegVariant;
  name: string;
  diff: string;
  before: string;
  after: string;
  focus?: RegFocus;
  size?: RegItemSize;
};

export type RegStructualItem = {
  id: string;
  path: string;
  name: string;
  children: RegStructualItem[];
};

export type Rect = {
  width: number;
  height: number;
  x: number;
  y: number;
};

export type Size = {
  width: number;
  height: number;
};

export type DetectMatch = {
  bounding: Rect;
  center: Rect;
  diffMarkers: Rect[];
};

export type Matching = {
  images: Size[];
  matches: DetectMatch[][];
  strayingRects: Rect[][];
};
