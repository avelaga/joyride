import {
  Children,
  forwardRef,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../utils';
import { CloseIcon } from './Icon';

/* ------------------------------------------------------------------ Chip */

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  /** The chip's words: a tag, a filter, a facet value. */
  children: ReactNode;
  /** A number after the label, in tabular figures: how many items match. */
  count?: number;
  /** One icon before the label, e.g. `<LockIcon />`. */
  icon?: ReactNode;
  /**
   * Shows a small close button after the label. Its accessible name is "Remove {removeLabel}",
   * so give `removeLabel` when the children aren't plain text.
   */
  onRemove?: () => void;
  /** The words the remove button names. Defaults to the children when they're a string. */
  removeLabel?: string;
}

/**
 * A small labelled box: a tag, an active filter, a facet value. Static by default; with
 * `onRemove` it gets a close button, as for "Merchant: Trader Joe's ✕".
 *
 * @example
 * <Chip count={128}>Portra 400</Chip>
 * <Chip onRemove={() => clear('merchant')}>Merchant: Trader Joe's</Chip>
 */
export const Chip = forwardRef<HTMLSpanElement, ChipProps>(function Chip(
  { children, count, icon, onRemove, removeLabel, className, ...rest },
  ref,
) {
  const name = removeLabel ?? (typeof children === 'string' ? children : 'item');
  return (
    <span {...rest} ref={ref} className={cx('jr-chip', onRemove && 'jr-chip--removable', className)}>
      {icon && <span className="jr-chip-icon">{icon}</span>}
      <span className="jr-chip-label">{children}</span>
      {count != null && <span className="jr-chip-count">{count}</span>}
      {onRemove && (
        <button type="button" className="jr-chip-remove" aria-label={`Remove ${name}`} onClick={onRemove}>
          <CloseIcon size="sm" />
        </button>
      )}
    </span>
  );
});

/* ------------------------------------------------------------ ToggleChip */

export interface ToggleChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  /** On or off. Controlled; pair with `onPressedChange`. */
  pressed?: boolean;
  /** Starting state when uncontrolled. */
  defaultPressed?: boolean;
  /** Called with the new state on click. */
  onPressedChange?: (pressed: boolean) => void;
  /** A number after the label: how many items this filter matches. */
  count?: number;
  /** One icon before the label. */
  icon?: ReactNode;
  children: ReactNode;
}

/**
 * A chip that turns on and off: a facet in a filter row. On inverts, at once. A chip with
 * nothing to match should be `disabled`, which fades it and stops clicks.
 *
 * @example
 * <ToggleChip count={412} pressed={on} onPressedChange={setOn}>35mm</ToggleChip>
 */
export const ToggleChip = forwardRef<HTMLButtonElement, ToggleChipProps>(function ToggleChip(
  { pressed, defaultPressed = false, onPressedChange, count, icon, children, className, onClick, type = 'button', ...rest },
  ref,
) {
  const [inner, setInner] = useState(defaultPressed);
  const isOn = pressed ?? inner;
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      aria-pressed={isOn}
      className={cx('jr-chip', 'jr-chip--toggle', className)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (pressed === undefined) setInner(!isOn);
        onPressedChange?.(!isOn);
      }}
    >
      {icon && <span className="jr-chip-icon">{icon}</span>}
      <span className="jr-chip-label">{children}</span>
      {count != null && <span className="jr-chip-count">{count}</span>}
    </button>
  );
});

/* ------------------------------------------------------------- ChipGroup */

/**
 * How many items fit on the first row, given each item's top offset in order, keeping room
 * for a "+N" chip when some don't fit. Exported for testing.
 */
export function countFitting(tops: number[]): number {
  if (tops.length === 0) return 0;
  const first = tops[0];
  const onFirstRow = tops.findIndex((t) => t > first + 1);
  if (onFirstRow === -1) return tops.length;
  // Give up the last visible slot to the "+N" chip, but always show at least one
  return Math.max(1, onFirstRow - 1);
}

export interface ChipGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Names the group, shown before the chips as a Label: "Format", "Film". */
  label: ReactNode;
  /** The chips, usually ToggleChips. */
  children: ReactNode;
  /**
   * Keeps the group to one row: chips that don't fit fold into a "+N" chip, which unfolds
   * them all, and a "Less" chip folds them back. For long facet lists.
   */
  collapse?: boolean;
  /** Shows a "Clear all" chip at the end when given. */
  onClear?: () => void;
  /** Hide the "Clear all" chip, e.g. when nothing in the group is on. */
  clearDisabled?: boolean;
}

/**
 * A labelled row of chips that wraps, like a row of Spool's filters. With `collapse` it
 * holds to one row and folds the rest into "+N".
 *
 * @example
 * <ChipGroup label="Film" collapse onClear={clearFilm}>
 *   {films.map((f) => <ToggleChip key={f.name} count={f.count}>{f.name}</ToggleChip>)}
 * </ChipGroup>
 */
export const ChipGroup = forwardRef<HTMLDivElement, ChipGroupProps>(function ChipGroup(
  { label, children, collapse = false, onClear, clearDisabled = false, className, ...rest },
  ref,
) {
  const labelId = useId();
  const items = Children.toArray(children);
  const listRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  // null: show everything (and measure); a number: show that many and fold the rest
  const [visible, setVisible] = useState<number | null>(null);
  const lastWidth = useRef(0);

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const slots = Array.from(list.querySelectorAll<HTMLElement>(':scope > .jr-chip-slot'));
    setVisible(countFitting(slots.map((s) => s.offsetTop)));
  }, []);

  // Measure with every chip shown, then fold
  useLayoutEffect(() => {
    if (!collapse || expanded || visible !== null) return;
    measure();
  }, [collapse, expanded, visible, measure, items.length]);

  // Re-measure when the row's width changes (not its height, which folding itself changes)
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!collapse || !list || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const width = Math.round(entries[0]?.contentRect.width ?? 0);
      if (width === lastWidth.current) return;
      lastWidth.current = width;
      setVisible(null);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [collapse]);

  const folding = collapse && !expanded && visible !== null && visible < items.length;
  const shown = folding ? items.slice(0, visible ?? items.length) : items;
  const hidden = items.length - shown.length;

  return (
    <div {...rest} ref={ref} role="group" aria-labelledby={labelId} className={cx('jr-chip-group', className)}>
      <span id={labelId} className="jr-label jr-chip-group-label">
        {label}
      </span>
      <div ref={listRef} className="jr-chip-group-list">
        {shown.map((item, i) => (
          <span key={i} className="jr-chip-slot">
            {item}
          </span>
        ))}
        {folding && hidden > 0 && (
          <span className="jr-chip-slot">
            <button type="button" className="jr-chip jr-chip--more" aria-expanded={false} onClick={() => setExpanded(true)}>
              +{hidden}
              <span className="jr-visually-hidden"> more</span>
            </button>
          </span>
        )}
        {collapse && expanded && (
          <span className="jr-chip-slot">
            <button
              type="button"
              className="jr-chip jr-chip--more"
              aria-expanded
              onClick={() => {
                setExpanded(false);
                setVisible(null);
              }}
            >
              Less
            </button>
          </span>
        )}
        {onClear && !clearDisabled && (
          <span className="jr-chip-slot">
            <button type="button" className="jr-chip jr-chip--clear" onClick={onClear}>
              Clear all
            </button>
          </span>
        )}
      </div>
    </div>
  );
});
