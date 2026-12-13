import { forwardRef, useId, useMemo, useState, type InputHTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../utils';
import { Chip } from './Chip';

export interface TagInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'defaultValue'> {
  /** Above the field, as a Label. */
  label: ReactNode;
  /** The tags. Controlled: pair with `onChange`. */
  value: string[];
  /** Called with the whole new list after an add or a remove. */
  onChange: (tags: string[]) => void;
  /** Tags to offer as you type, filtered by what's typed. Optional. */
  suggestions?: string[];
  /** One line under the field. */
  hint?: ReactNode;
  /** Replaces the hint, turns the outline solid and sets `aria-invalid`. */
  error?: ReactNode;
  /** Ties the label, input and hint together. Generated when omitted. */
  id?: string;
  className?: string;
}

/** Splits pasted or typed text on commas and newlines, trimming and dropping empties. */
export function splitTags(text: string): string[] {
  return text
    .split(/[,\n]/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/**
 * A field that collects tags as chips. Enter or a comma adds what's typed; Backspace in an
 * empty field removes the last tag; pasting "film, night, coast" adds all three. Duplicates
 * are ignored (case-insensitively). With `suggestions`, matching tags list under the field.
 *
 * @example
 * <TagInput label="Tags" value={tags} onChange={setTags} suggestions={['film', 'night']} />
 */
export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(function TagInput(
  { label, value, onChange, suggestions, hint, error, id, className, placeholder, disabled, onKeyDown, onPaste, onBlur, ...rest },
  ref,
) {
  const generated = useId();
  const inputId = id ?? generated;
  const messageId = `${inputId}-message`;
  const listId = `${inputId}-suggestions`;
  const message = error ?? hint;
  const [text, setText] = useState('');
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);

  const add = (incoming: string[]) => {
    const seen = new Set(value.map((t) => t.toLowerCase()));
    const next = [...value];
    for (const tag of incoming) {
      if (!seen.has(tag.toLowerCase())) {
        seen.add(tag.toLowerCase());
        next.push(tag);
      }
    }
    if (next.length !== value.length) onChange(next);
    setText('');
    setActive(-1);
  };
  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));

  const matches = useMemo(() => {
    if (!suggestions || !text.trim()) return [];
    const q = text.trim().toLowerCase();
    const taken = new Set(value.map((t) => t.toLowerCase()));
    return suggestions.filter((s) => s.toLowerCase().includes(q) && !taken.has(s.toLowerCase())).slice(0, 8);
  }, [suggestions, text, value]);
  const listOpen = open && matches.length > 0;

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    if (listOpen && e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (a + 1) % matches.length);
    } else if (listOpen && e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a <= 0 ? matches.length - 1 : a - 1));
    } else if (e.key === 'Escape' && listOpen) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'Enter' || e.key === ',') {
      const chosen = listOpen && active >= 0 ? matches[active] : null;
      if (chosen || text.trim()) {
        e.preventDefault();
        add(chosen ? [chosen] : splitTags(text));
      } else if (e.key === ',') {
        e.preventDefault();
      }
    } else if (e.key === 'Backspace' && text === '' && value.length > 0) {
      remove(value.length - 1);
    }
  };

  return (
    <div className={cx('jr-field', error != null && 'jr-field--error', className)}>
      <label htmlFor={inputId} className="jr-label">
        {label}
      </label>
      <div className={cx('jr-field-input', 'jr-tag-input', disabled && 'jr-tag-input--disabled')}>
        {value.map((tag, i) => (
          <Chip key={tag} onRemove={disabled ? undefined : () => remove(i)}>
            {tag}
          </Chip>
        ))}
        <input
          {...rest}
          ref={ref}
          id={inputId}
          className="jr-tag-input-text"
          value={text}
          placeholder={value.length === 0 ? placeholder : undefined}
          disabled={disabled}
          role={suggestions ? 'combobox' : undefined}
          aria-autocomplete={suggestions ? 'list' : undefined}
          aria-expanded={suggestions ? listOpen : undefined}
          aria-controls={suggestions ? listId : undefined}
          aria-activedescendant={listOpen && active >= 0 ? `${listId}-${active}` : undefined}
          aria-invalid={error != null ? true : undefined}
          aria-describedby={message != null ? messageId : undefined}
          onChange={(e) => {
            const v = e.target.value;
            if (v.includes(',')) {
              const parts = v.split(',');
              add(splitTags(parts.slice(0, -1).join(',')));
              setText(parts[parts.length - 1]);
            } else {
              setText(v);
            }
            setOpen(true);
            setActive(-1);
          }}
          onKeyDown={handleKey}
          onPaste={(e) => {
            onPaste?.(e);
            if (e.defaultPrevented) return;
            const pasted = e.clipboardData.getData('text');
            if (/[,\n]/.test(pasted)) {
              e.preventDefault();
              add(splitTags(text + pasted));
            }
          }}
          onBlur={(e) => {
            onBlur?.(e);
            setOpen(false);
          }}
        />
      </div>
      {suggestions && (
        <ul id={listId} role="listbox" aria-label={typeof label === 'string' ? `${label} suggestions` : 'Suggestions'} className="jr-tag-suggestions" hidden={!listOpen}>
          {matches.map((s, i) => (
            <li
              key={s}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className="jr-tag-suggestion"
              data-highlighted={i === active ? '' : undefined}
              // mousedown, so the input keeps focus and doesn't blur the list away first
              onMouseDown={(e) => {
                e.preventDefault();
                add([s]);
              }}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
      {message != null && (
        <span id={messageId} className="jr-field-hint">
          {message}
        </span>
      )}
    </div>
  );
});
