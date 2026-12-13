import * as RadixRadio from '@radix-ui/react-radio-group';
import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../utils';

export interface RadioOption {
  value: string;
  label: ReactNode;
  /** One line under the option's label (list variant only). */
  hint?: ReactNode;
  /** Can't be chosen. In the segmented variant it's also struck through, like a sold-out size. */
  disabled?: boolean;
}

export interface RadioGroupProps extends Omit<ComponentPropsWithoutRef<typeof RadixRadio.Root>, 'children'> {
  /** Names the group, above it, as a Label. */
  label: ReactNode;
  /** One line under the group. */
  hint?: ReactNode;
  options: RadioOption[];
  /**
   * - `list` (default): a square box per option, with the round dot when chosen. For options
   *   that need words.
   * - `segmented`: a row of dotted boxes, the chosen one inverted. For short values like
   *   sizes (S, M, L).
   */
  variant?: 'list' | 'segmented';
}

/**
 * One choice from a few. Arrow keys move between options. The chosen option is marked by
 * the system's one round shape, the dot, or in the segmented variant by inverting.
 *
 * @example
 * <RadioGroup label="Size" variant="segmented" defaultValue="m"
 *   options={[{ value: 's', label: 'S' }, { value: 'm', label: 'M' }, { value: 'xl', label: 'XL', disabled: true }]} />
 */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  { label, hint, options, variant = 'list', className, ...rest },
  ref,
) {
  const id = useId();
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const segmented = variant === 'segmented';

  return (
    <div className={cx('jr-field', className)}>
      <span id={labelId} className="jr-label">
        {label}
      </span>
      <RadixRadio.Root
        orientation={segmented ? 'horizontal' : 'vertical'}
        {...rest}
        ref={ref}
        aria-labelledby={labelId}
        aria-describedby={hint ? hintId : undefined}
        className={segmented ? 'jr-segmented' : 'jr-radio-list'}
      >
        {options.map((option) => {
          const optionId = `${id}-${option.value}`;
          if (segmented) {
            return (
              <RadixRadio.Item key={option.value} value={option.value} disabled={option.disabled} className="jr-segment">
                {option.label}
              </RadixRadio.Item>
            );
          }
          return (
            <div key={option.value} className="jr-choice">
              <RadixRadio.Item
                id={optionId}
                value={option.value}
                disabled={option.disabled}
                className="jr-radio"
                aria-describedby={option.hint ? `${optionId}-hint` : undefined}
              >
                <RadixRadio.Indicator className="jr-radio-dot" />
              </RadixRadio.Item>
              <div className="jr-choice-text">
                <label htmlFor={optionId} className="jr-choice-label">
                  {option.label}
                </label>
                {option.hint && (
                  <span id={`${optionId}-hint`} className="jr-field-hint">
                    {option.hint}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </RadixRadio.Root>
      {hint && (
        <span id={hintId} className="jr-field-hint">
          {hint}
        </span>
      )}
    </div>
  );
});
