import { forwardRef, Fragment, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  /**
   * A key combination, one key per entry: `['Shift', 'K']` renders "Shift + K". Each key is
   * its own `<kbd>` inside an outer one, which is how HTML marks up a combination.
   */
  keys?: string[];
  /** A single key, when `keys` isn't given. */
  children?: ReactNode;
}

/**
 * A keyboard key, for shortcut hints: a small dotted box in monospace. Show shortcuts next
 * to the action they trigger, never instead of it.
 *
 * @example
 * <Kbd>J</Kbd> <Kbd keys={['Shift', 'K']} />
 */
export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd({ keys, children, className, ...rest }, ref) {
  if (keys && keys.length > 0) {
    return (
      <kbd {...rest} ref={ref} className={cx('jr-kbd-combo', className)}>
        {keys.map((k, i) => (
          <Fragment key={`${k}-${i}`}>
            {i > 0 && <span className="jr-kbd-plus"> + </span>}
            <kbd className="jr-kbd">{k}</kbd>
          </Fragment>
        ))}
      </kbd>
    );
  }
  return (
    <kbd {...rest} ref={ref} className={cx('jr-kbd', className)}>
      {children}
    </kbd>
  );
});
