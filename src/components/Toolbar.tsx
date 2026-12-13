import {
  forwardRef,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from '../utils';
import { Tooltip } from './Tooltip';

/* --------------------------------------------------------------- Toolbar */

export interface ToolbarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'aria-label'> {
  /** What the toolbar is for: "Formatting", "Selection". Required: a toolbar is a landmark-like group. */
  'aria-label': string;
  /** Which arrow keys move between items. Default `horizontal` (left and right). */
  orientation?: 'horizontal' | 'vertical';
  children: ReactNode;
}

/**
 * A row of controls that acts as one stop in the tab order: Tab enters and leaves it, and
 * the arrow keys (plus Home and End) move between its buttons. Group related buttons with
 * ToolbarGroup and divide groups with ToolbarSeparator.
 *
 * @example
 * <Toolbar aria-label="Formatting">
 *   <ToolbarGroup>
 *     <ToggleButton label="Bold" pressed={bold} onPressedChange={setBold}><BoldIcon /></ToggleButton>
 *     <ToggleButton label="Italic"><ItalicIcon /></ToggleButton>
 *   </ToolbarGroup>
 *   <ToolbarSeparator />
 *   <ToolbarGroup><ToggleButton label="Code"><CodeIcon /></ToggleButton></ToolbarGroup>
 * </Toolbar>
 */
export const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
  { orientation = 'horizontal', className, children, onKeyDown, onFocus, ...rest },
  forwarded,
) {
  const local = useRef<HTMLDivElement | null>(null);
  const activeIndex = useRef(0);

  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      local.current = node;
      if (typeof forwarded === 'function') forwarded(node);
      else if (forwarded) forwarded.current = node;
    },
    [forwarded],
  );

  const items = () => {
    const root = local.current;
    if (!root) return [] as HTMLElement[];
    // Every focusable descendant, including ones we've already set to tabindex -1
    return Array.from(root.querySelectorAll<HTMLElement>('button, a[href], input, select, [tabindex], [data-jr-toolbar-item]')).filter(
      (el) => !(el as HTMLButtonElement).disabled && el.closest('[role="toolbar"]') === root,
    );
  };

  // Roving tabindex: only the active item is in the tab order
  useLayoutEffect(() => {
    const list = items();
    if (list.length === 0) return;
    if (activeIndex.current >= list.length) activeIndex.current = list.length - 1;
    list.forEach((el, i) => el.setAttribute('tabindex', i === activeIndex.current ? '0' : '-1'));
  });

  const focusAt = (index: number) => {
    const list = items();
    if (list.length === 0) return;
    const next = (index + list.length) % list.length;
    activeIndex.current = next;
    list.forEach((el, i) => el.setAttribute('tabindex', i === next ? '0' : '-1'));
    list[next].focus();
  };

  const handleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const prev = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
    const next = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
    const list = items();
    const current = list.indexOf(document.activeElement as HTMLElement);
    if (current === -1) return;
    // Leave text inputs' own arrow keys alone
    if ((e.target as HTMLElement).tagName === 'INPUT' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
    if (e.key === next) focusAt(current + 1);
    else if (e.key === prev) focusAt(current - 1);
    else if (e.key === 'Home') focusAt(0);
    else if (e.key === 'End') focusAt(list.length - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div
      {...rest}
      ref={setRef}
      role="toolbar"
      aria-orientation={orientation}
      className={cx('jr-toolbar', orientation === 'vertical' && 'jr-toolbar--vertical', className)}
      onKeyDown={handleKey}
      onFocus={(e) => {
        onFocus?.(e);
        const i = items().indexOf(e.target as HTMLElement);
        if (i !== -1) activeIndex.current = i;
      }}
    >
      {children}
    </div>
  );
});

/* ---------------------------------------------------------- ToolbarGroup */

export interface ToolbarGroupProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** A cluster of related toolbar buttons, held close together. */
export const ToolbarGroup = forwardRef<HTMLDivElement, ToolbarGroupProps>(function ToolbarGroup({ className, children, ...rest }, ref) {
  return (
    <div {...rest} ref={ref} role="group" className={cx('jr-toolbar-group', className)}>
      {children}
    </div>
  );
});

/* ------------------------------------------------------ ToolbarSeparator */

/** A dotted rule between toolbar groups. */
export const ToolbarSeparator = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function ToolbarSeparator(
  { className, ...rest },
  ref,
) {
  return <div {...rest} ref={ref} role="separator" aria-orientation="vertical" className={cx('jr-toolbar-separator', className)} />;
});

/* ---------------------------------------------------------- ToggleButton */

export interface ToggleButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'children'> {
  /** On or off. Controlled; pair with `onPressedChange`. */
  pressed?: boolean;
  /** Starting state when uncontrolled. */
  defaultPressed?: boolean;
  /** Called with the new state on click. */
  onPressedChange?: (pressed: boolean) => void;
  /** What it does: "Bold". The accessible name, and the tooltip. */
  label: string;
  /** An icon, or very short text ("H2"). */
  children: ReactNode;
  /** `small` for dense toolbars. */
  size?: 'default' | 'small';
}

/**
 * A button that stays on or off: bold, italic, a view mode. On inverts, at once, and sets
 * `aria-pressed`. With an icon it's square, like IconButton; its label shows as a tooltip.
 *
 * @example
 * <ToggleButton label="Bold" pressed={isBold} onPressedChange={toggleBold}><BoldIcon /></ToggleButton>
 */
export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
  { pressed, defaultPressed = false, onPressedChange, label, children, size = 'default', className, onClick, type = 'button', ...rest },
  ref,
) {
  const [inner, setInner] = useState(defaultPressed);
  const isOn = pressed ?? inner;
  const iconOnly = typeof children !== 'string' && typeof children !== 'number';
  return (
    <Tooltip content={label}>
      <button
        {...rest}
        ref={ref}
        type={type}
        aria-label={label}
        aria-pressed={isOn}
        className={cx(
          'jr-button',
          'jr-button--secondary',
          'jr-toggle-button',
          iconOnly && 'jr-toggle-button--icon',
          size === 'small' && 'jr-toggle-button--small',
          className,
        )}
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          if (pressed === undefined) setInner(!isOn);
          onPressedChange?.(!isOn);
        }}
      >
        {children}
      </button>
    </Tooltip>
  );
});

/* --------------------------------------------------------- BulkActionBar */

export interface BulkActionBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** How many items are selected. The bar shows only when this is above 0. */
  count: number;
  /** The actions: Buttons that act on the selection. */
  children?: ReactNode;
  /** Clears the selection. Shows a "Clear selection" button. */
  onClear?: () => void;
  /** Where it sticks. Default `bottom`. */
  position?: 'top' | 'bottom';
  /** Accessible name for the toolbar. Default "Selection". */
  label?: string;
}

/**
 * A bar that appears while items are selected: the count, the actions, and a way to clear.
 * It sticks to the bottom (or top) of its scroll area and fades in.
 *
 * @example
 * <BulkActionBar count={selected.length} onClear={clear}>
 *   <Button>Hide</Button><Button variant="primary">Delete</Button>
 * </BulkActionBar>
 */
export const BulkActionBar = forwardRef<HTMLDivElement, BulkActionBarProps>(function BulkActionBar(
  { count, children, onClear, position = 'bottom', label = 'Selection', className, ...rest },
  ref,
) {
  if (count <= 0) return null;
  return (
    <div
      {...rest}
      ref={ref}
      role="toolbar"
      aria-label={label}
      className={cx('jr-bulk-bar', `jr-bulk-bar--${position}`, className)}
    >
      <span className="jr-bulk-bar-count" aria-live="polite">
        <span className="jr-tabular">{count}</span> selected
      </span>
      <div className="jr-bulk-bar-actions">
        {children}
        {onClear && (
          <button type="button" className="jr-button jr-button--secondary" onClick={onClear}>
            Clear selection
          </button>
        )}
      </div>
    </div>
  );
});
