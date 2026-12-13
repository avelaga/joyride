import * as RadixCheckbox from '@radix-ui/react-checkbox';
import { forwardRef, useId, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../utils';
import { CheckIcon, MinusIcon } from './Icon';

export interface CheckboxProps extends Omit<ComponentPropsWithoutRef<typeof RadixCheckbox.Root>, 'children'> {
  /** Beside the box, in body text. Clicking it toggles the box. */
  label: ReactNode;
  /** One line under the label. */
  hint?: ReactNode;
  /**
   * Shown under the label only while checked: settings that only matter once the box is on
   * ("Schedule for later" reveals a date field). Keep it short, and don't put the box's
   * meaning in it: it's hidden when unchecked.
   */
  details?: ReactNode;
}

/**
 * A square box beside its label. Checked fills with the `accent` colour and a tick, at once:
 * checking is a direct action, so it doesn't fade. `checked="indeterminate"` shows a dash,
 * for a box that stands for a partly checked group.
 *
 * @example
 * <Checkbox label="Email me when it ships" defaultChecked />
 */
export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  { label, hint, details, id, className, checked, defaultChecked, onCheckedChange, ...rest },
  ref,
) {
  const generated = useId();
  const boxId = id ?? generated;
  const hintId = `${boxId}-hint`;
  const detailsId = `${boxId}-details`;
  // Track the state ourselves only to know when to show `details`, controlled or not
  const [ownChecked, setOwnChecked] = useState(defaultChecked ?? false);
  const isChecked = (checked ?? ownChecked) === true;
  return (
    <div className={cx('jr-choice', className)}>
      <RadixCheckbox.Root
        {...rest}
        ref={ref}
        id={boxId}
        className="jr-checkbox"
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={(value) => {
          setOwnChecked(value);
          onCheckedChange?.(value);
        }}
        aria-describedby={hint ? hintId : undefined}
        aria-controls={details != null && isChecked ? detailsId : undefined}
      >
        <RadixCheckbox.Indicator className="jr-checkbox-indicator">
          <CheckIcon size="sm" className="jr-checkbox-check" />
          <MinusIcon size="sm" className="jr-checkbox-dash" />
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      <div className="jr-choice-text">
        <label htmlFor={boxId} className="jr-choice-label">
          {label}
        </label>
        {hint && (
          <span id={hintId} className="jr-field-hint">
            {hint}
          </span>
        )}
        {details != null && isChecked && (
          <div id={detailsId} className="jr-choice-details">
            {details}
          </div>
        )}
      </div>
    </div>
  );
});
