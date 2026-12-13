import * as RadixPopover from '@radix-ui/react-popover';
import { forwardRef, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../utils';
import { CheckIcon, ChevronDownIcon, CloseIcon } from './Icon';
import { IconButton } from './IconButton';

export interface ComboboxOption {
  value: string;
  /** Shown and searched. Plain text, so typing can match it. */
  label: string;
  /** Options with the same group are listed together under its name. */
  group?: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  /** Above the field, as a Label. */
  label: ReactNode;
  options: ComboboxOption[];
  /** The chosen value. With `onChange`, makes it controlled. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with the chosen value, or `null` when cleared. */
  onChange?: (value: string | null) => void;
  /** Shown in the empty field: "Search categories". */
  placeholder?: string;
  /** One line under the field. */
  hint?: ReactNode;
  /** Replaces the hint and turns the outline solid. */
  error?: ReactNode;
  /** Shown when nothing matches. Default "No matches". */
  emptyText?: ReactNode;
  /** Shows a clear button while something is chosen. Default `true`. */
  clearable?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}

/**
 * A select you can type into: for long lists, like fifty spending categories, where scrolling
 * a Select is slow. Typing filters the list (anywhere in the label, any case); arrow keys move,
 * Enter chooses, Escape closes and puts the field back. Groups keep related options together.
 *
 * For under a dozen options, a Select is simpler.
 *
 * @example
 * <Combobox label="Category" placeholder="Search categories" value={category} onChange={setCategory}
 *   options={[{ value: 'groceries', label: 'Groceries', group: 'Food' }, { value: 'dining', label: 'Dining out', group: 'Food' }]} />
 */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  {
    label,
    options,
    value: controlledValue,
    defaultValue = null,
    onChange,
    placeholder,
    hint,
    error,
    emptyText = 'No matches',
    clearable = true,
    disabled,
    id,
    className,
  },
  ref,
) {
  const generated = useId();
  const inputId = id ?? generated;
  const listId = `${inputId}-list`;
  const messageId = `${inputId}-message`;
  const message = error ?? hint;

  const [innerValue, setInnerValue] = useState<string | null>(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : innerValue;
  const selected = options.find((o) => o.value === value) ?? null;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [typing, setTyping] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const filtered = useMemo(() => {
    const q = typing ? query.trim().toLowerCase() : '';
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query, typing]);

  // Groups, in first-seen order, holding their options' indexes into `filtered`
  const groups = useMemo(() => {
    const out: { name?: string; items: { option: ComboboxOption; index: number }[] }[] = [];
    filtered.forEach((option, index) => {
      let g = out.find((x) => x.name === option.group);
      if (!g) out.push((g = { name: option.group, items: [] }));
      g.items.push({ option, index });
    });
    return out;
  }, [filtered]);
  const ordered = groups.flatMap((g) => g.items);

  const optionId = (index: number) => `${inputId}-option-${index}`;
  const enabled = (index: number) => index >= 0 && index < filtered.length && !filtered[index].disabled;

  const step = (from: number, dir: 1 | -1) => {
    const order = ordered.map((x) => x.index);
    let pos = order.indexOf(from);
    for (let i = 0; i < order.length; i++) {
      pos = pos === -1 ? (dir === 1 ? 0 : order.length - 1) : (pos + dir + order.length) % order.length;
      if (enabled(order[pos])) return order[pos];
    }
    return -1;
  };

  const openList = () => {
    if (disabled) return;
    setOpen(true);
    const current = filtered.findIndex((o) => o.value === value);
    setActive(current >= 0 ? current : step(-1, 1));
  };

  const close = () => {
    setOpen(false);
    setTyping(false);
    setQuery('');
    setActive(-1);
  };

  const choose = (option: ComboboxOption) => {
    if (option.disabled) return;
    if (controlledValue === undefined) setInnerValue(option.value);
    onChange?.(option.value);
    close();
  };

  const clear = () => {
    if (controlledValue === undefined) setInnerValue(null);
    onChange?.(null);
    close();
    inputRef.current?.focus();
  };

  // While typing, highlight the first enabled match in the order it's shown
  useEffect(() => {
    if (typing) setActive(step(-1, 1));
  }, [query, typing]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the highlighted option in view
  useEffect(() => {
    if (!open || active < 0) return;
    const el = document.getElementById(optionId(active));
    el?.scrollIntoView?.({ block: 'nearest' });
  }, [active, open]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return openList();
      setActive((a) => step(a, e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter') {
      if (open && enabled(active)) {
        e.preventDefault();
        choose(filtered[active]);
      }
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        close();
      }
    } else if (e.key === 'Home' && open) {
      e.preventDefault();
      setActive(step(-1, 1));
    } else if (e.key === 'End' && open) {
      e.preventDefault();
      setActive(step(-1, -1));
    }
  };

  const shown = typing ? query : (selected?.label ?? '');
  const describedBy = message != null ? messageId : undefined;

  return (
    <div className={cx('jr-field', 'jr-combobox', error != null && 'jr-field--error', className)}>
      <label htmlFor={inputId} className="jr-label">
        {label}
      </label>
      <RadixPopover.Root open={open} onOpenChange={(next) => (next ? openList() : close())}>
        <RadixPopover.Anchor asChild>
          <div className={cx('jr-field-input', 'jr-combobox-box', disabled && 'jr-combobox-box--disabled')}>
            <input
              ref={(el) => {
                inputRef.current = el;
                if (typeof ref === 'function') ref(el);
                else if (ref) ref.current = el;
              }}
              id={inputId}
              type="text"
              role="combobox"
              className="jr-combobox-input"
              autoComplete="off"
              spellCheck={false}
              disabled={disabled}
              placeholder={placeholder}
              value={shown}
              aria-expanded={open}
              aria-controls={open ? listId : undefined}
              aria-autocomplete="list"
              aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
              aria-invalid={error != null ? true : undefined}
              aria-describedby={describedBy}
              onChange={(e) => {
                setQuery(e.target.value);
                setTyping(true);
                if (!open) setOpen(true);
              }}
              onKeyDown={onKeyDown}
              onClick={() => (open ? undefined : openList())}
              onBlur={(e) => {
                if (!listRef.current?.contains(e.relatedTarget as Node)) close();
              }}
            />
            {clearable && selected && !disabled && (
              <IconButton label="Clear" size="small" tooltip={false} className="jr-field-button" onClick={clear}>
                <CloseIcon size="sm" />
              </IconButton>
            )}
            <ChevronDownIcon className="jr-combobox-chevron" />
          </div>
        </RadixPopover.Anchor>
        <RadixPopover.Portal>
          <RadixPopover.Content
            className="jr-select-content jr-combobox-content"
            side="bottom"
            align="start"
            sideOffset={4}
            collisionPadding={16}
            onOpenAutoFocus={(e) => e.preventDefault()}
            onCloseAutoFocus={(e) => e.preventDefault()}
            onInteractOutside={(e) => {
              if (inputRef.current?.parentElement?.contains(e.target as Node)) e.preventDefault();
            }}
          >
            <ul ref={listRef} id={listId} role="listbox" aria-labelledby={undefined} aria-label={typeof label === 'string' ? label : undefined} className="jr-select-viewport jr-combobox-list">
              {filtered.length === 0 && (
                <li className="jr-combobox-empty" role="presentation">
                  {emptyText}
                </li>
              )}
              {groups.map((group, g) => {
                const items = group.items.map(({ option, index }) => (
                  <li
                    key={option.value}
                    id={optionId(index)}
                    role="option"
                    aria-selected={option.value === value}
                    aria-disabled={option.disabled || undefined}
                    data-highlighted={index === active ? '' : undefined}
                    data-disabled={option.disabled ? '' : undefined}
                    className="jr-select-item"
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseMove={() => !option.disabled && setActive(index)}
                    onClick={() => choose(option)}
                  >
                    <span>{option.label}</span>
                    {option.value === value && <CheckIcon className="jr-select-check" />}
                  </li>
                ));
                if (!group.name) return items;
                const groupId = `${inputId}-group-${g}`;
                return (
                  <li key={groupId} role="presentation" className="jr-combobox-group">
                    <div id={groupId} className="jr-label jr-combobox-group-label" role="presentation">
                      {group.name}
                    </div>
                    <ul role="group" aria-labelledby={groupId}>
                      {items}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </RadixPopover.Content>
        </RadixPopover.Portal>
      </RadixPopover.Root>
      {message != null && (
        <span id={messageId} className="jr-field-hint">
          {message}
        </span>
      )}
    </div>
  );
});
