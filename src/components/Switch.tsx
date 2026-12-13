import * as RadixSwitch from '@radix-ui/react-switch';
import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../utils';

export interface SwitchProps extends Omit<ComponentPropsWithoutRef<typeof RadixSwitch.Root>, 'children'> {
  /** Beside the switch. Name the setting, not the state: "Autoplay", not "Autoplay on". */
  label: ReactNode;
  /** One line under the label. */
  hint?: ReactNode;
}

/**
 * An on/off setting that takes effect immediately. Use a Checkbox instead when the choice
 * is only applied on submit. On fills the track with `accent`; the square thumb slides over.
 *
 * @example
 * <Switch label="Autoplay video" defaultChecked />
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch({ label, hint, id, className, ...rest }, ref) {
  const generated = useId();
  const switchId = id ?? generated;
  const hintId = `${switchId}-hint`;
  return (
    <div className={cx('jr-choice', className)}>
      <RadixSwitch.Root {...rest} ref={ref} id={switchId} className="jr-switch" aria-describedby={hint ? hintId : undefined}>
        <RadixSwitch.Thumb className="jr-switch-thumb" />
      </RadixSwitch.Root>
      <div className="jr-choice-text">
        <label htmlFor={switchId} className="jr-choice-label">
          {label}
        </label>
        {hint && (
          <span id={hintId} className="jr-field-hint">
            {hint}
          </span>
        )}
      </div>
    </div>
  );
});
