import { clsx } from 'clsx';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useThreeUpLayout } from '../../../../states/entity';
import { Color, Duration } from '../../../../styles/variables.css';
import { typography } from '../../../../styles/variables.css';
import type { Matching, RegEntity } from '../../../../types/reg';
import { readPreference, writePreference } from '../../../../utils/preference';
import { ChoiceGroup } from '../../../ChoiceGroup';
import { Image } from '../../../Image';
import { Slider } from '../../../Slider';
import { Switch } from '../../../Switch';
import { FrameLeftHalfIcon } from '../../../icons/FrameLeftHalfIcon';
import { FrameRightHalfIcon } from '../../../icons/FrameRightHalfIcon';
import { SwitchTransition } from '../../../internal/SwitchTransition';
import { Blend } from './Blend';
import * as styles from './ComparisonView.css';
import { Diff } from './Diff';
import { Slide } from './Slide';
import { ThreeUp } from './ThreeUp';
import { Toggle } from './Toggle';
import { TwoUp } from './TwoUp';
import { useScrollToFocus } from './useScrollToFocus';

const modes = [
  {
    value: 'diff',
    label: 'Diff',
  },
  {
    value: 'slide',
    label: 'Slide',
  },
  {
    value: '2up',
    label: '2up',
  },
  {
    value: 'blend',
    label: 'Blend',
  },
  {
    value: 'toggle',
    label: 'Toggle',
  },
];

const threeUpModes = [{ value: '3up', label: '3up' }, ...modes];

/** The name under which the browser remembers the mode of the reader. */
const MODE = 'viewer-mode';

export type Props = {
  entity: RegEntity;
  matching: Matching | null;
  defaultMode?: string;
  /** Hears of the mode when the view opens and on every change. */
  onModeChange?: (mode: string) => void;
};

export const ComparisonView = ({
  entity,
  matching,
  defaultMode,
  onModeChange,
}: Props) => {
  const threeUpLayout = useThreeUpLayout();
  const options = threeUpLayout ? threeUpModes : modes;
  const [mode, setMode] = useState(
    () =>
      defaultMode ??
      (threeUpLayout
        ? (readPreference(
            MODE,
            options.map(({ value }) => value),
          ) ?? '3up')
        : 'slide'),
  );
  useEffect(() => onModeChange?.(mode), [onModeChange, mode]);

  const scrollerRef = useRef<HTMLDivElement>(null);
  useScrollToFocus(scrollerRef, entity.focus, `${entity.id} ${mode}`);
  const [slideValue, setSlideValue] = useState(50);
  const [blendValue, setBlendValue] = useState(0.5);
  const [toggleValue, setToggleValue] = useState(false);

  const handleSlideChange = useCallback((value: number) => {
    setSlideValue(value);
  }, []);

  const handleBlendChange = useCallback((value: number) => {
    setBlendValue(value);
  }, []);

  const handleToggleChange = useCallback(() => {
    setToggleValue(!toggleValue);
  }, [toggleValue]);

  const handleModeChange = useCallback(
    (value: string) => {
      setMode(value);
      if (threeUpLayout) {
        writePreference(MODE, value);
      }
    },
    [threeUpLayout],
  );

  // The buttons use the arrow keys to change the mode while they have the focus. After a click with
  // the mouse, a reader expects the arrow keys to page through the items, so the Viewer gets it back.
  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.detail > 0) {
      e.currentTarget
        .closest<HTMLElement>('[role="dialog"]')
        ?.focus({ preventScroll: true });
    }
  }, []);

  return (
    <div className={styles.wrapper}>
      <div ref={scrollerRef} className={styles.comparisonImage}>
        <div className={styles.comparisonImageInnerV}>
          <div className={styles.comparisonImageInnerH}>
            {entity.variant === 'changed' && (
              <>
                {mode === '3up' && (
                  <ThreeUp
                    before={entity.before}
                    diff={entity.diff}
                    after={entity.after}
                  />
                )}
                {mode === 'diff' && <Diff src={entity.diff} />}
                {mode === 'slide' && (
                  <Slide
                    before={entity.before}
                    after={entity.after}
                    value={slideValue}
                    matching={matching}
                    onChange={handleSlideChange}
                  />
                )}
                {mode === '2up' && (
                  <TwoUp
                    before={entity.before}
                    after={entity.after}
                    matching={matching}
                  />
                )}
                {mode === 'blend' && (
                  <Blend
                    before={entity.before}
                    after={entity.after}
                    value={blendValue}
                    matching={matching}
                  />
                )}
                {mode === 'toggle' && (
                  <Toggle
                    before={entity.before}
                    after={entity.after}
                    checked={toggleValue}
                    matching={matching}
                  />
                )}
              </>
            )}

            {(entity.variant === 'new' || entity.variant === 'passed') && (
              <Image src={entity.after} />
            )}

            {entity.variant === 'deleted' && <Image src={entity.before} />}
          </div>
        </div>
      </div>

      {entity.variant === 'changed' && (
        <div
          className={clsx(
            styles.comparisonMode,
            threeUpLayout && styles.comparisonModeWide,
          )}
          onClickCapture={handleClick}
        >
          <SwitchTransition
            transitionKey={mode}
            classNames="control"
            timeout={{
              enter: Duration.FADE_IN,
              exit: Duration.FADE_OUT,
            }}
          >
            {(className) => (
              <div className={clsx(styles.controlWrapper, className)}>
                {mode === 'slide' && (
                  <div className={clsx(styles.control, styles.info)}>
                    <span className={styles.infoSide}>
                      <FrameLeftHalfIcon fill={Color.TEXT_SUB} aria-hidden />
                      <span className={typography.subTitle3}>Before</span>
                    </span>
                    <span className={styles.infoHint}>
                      Drag the image to compare
                    </span>
                    <span className={styles.infoSide}>
                      <span className={typography.subTitle3}>After</span>
                      <FrameRightHalfIcon fill={Color.TEXT_SUB} aria-hidden />
                    </span>
                  </div>
                )}

                {mode === 'blend' && (
                  <div className={styles.control}>
                    <span>Before</span>
                    <span className={styles.controlSlider}>
                      <Slider
                        min={0}
                        max={1}
                        step={0.01}
                        value={blendValue}
                        onChange={handleBlendChange}
                      />
                    </span>
                    <span>After</span>
                  </div>
                )}

                {mode === 'toggle' && (
                  <div className={styles.control}>
                    <Switch
                      id="toggle-switch"
                      prepend="Before"
                      append="After"
                      checked={toggleValue}
                      onChange={handleToggleChange}
                    />
                  </div>
                )}
              </div>
            )}
          </SwitchTransition>

          <ChoiceGroup
            options={options}
            value={mode}
            onChange={handleModeChange}
          />
        </div>
      )}
    </div>
  );
};
