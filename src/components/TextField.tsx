import {
  forwardRef,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from 'react';
import { cx } from '../utils';
import { CloseIcon, EyeIcon, EyeOffIcon, SearchIcon } from './Icon';
import { IconButton } from './IconButton';

interface TextFieldOwnProps {
  /** Shown above the field. Always visible: a placeholder is not a label. */
  label: ReactNode;
  /** One line under the field. */
  hint?: ReactNode;
  /**
   * Replaces the hint, turns the outline solid and sets `aria-invalid`. There's no red:
   * say what's wrong and how to fix it.
   */
  error?: ReactNode;
  /** Ties the label, field and hint together. Generated when omitted. */
  id?: string;
  className?: string;
  /** Inside the outline, before the text: `"$"`, `"/"`, an icon. Read with the value, so keep it short. */
  prefix?: ReactNode;
  /** Inside the outline, after the text: `"%"`, `"kg"`. */
  suffix?: ReactNode;
  /** With `maxLength`: shows "12 / 300" under the field, in full text colour at the limit. */
  showCount?: boolean;
  /** Sets the text in the monospace face: code, raw HTML, IDs. */
  mono?: boolean;
  /** `small`: tighter, for table cells and toolbars. */
  size?: 'small' | 'default';
  /**
   * Search fields only (`type="search"`): called by the clear button, which shows while the
   * field has text. An uncontrolled field also empties itself; a controlled one should set
   * its value to `""` here.
   */
  onClear?: () => void;
}

type InputOnly = Omit<InputHTMLAttributes<HTMLInputElement>, keyof TextFieldOwnProps | 'size'> & {
  multiline?: false;
};

type TextareaOnly = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, keyof TextFieldOwnProps> & {
  /** Renders a textarea, 5 rows unless `rows` is set. */
  multiline: true;
  /** Grows with its content instead of scrolling. */
  autoGrow?: boolean;
  /**
   * A title field: one paragraph that wraps but never breaks. Enter is blocked and pasted
   * line breaks become spaces. Implies `autoGrow` and starts at one row.
   */
  singleLine?: boolean;
};

export type TextFieldProps = TextFieldOwnProps & (InputOnly | TextareaOnly);

function lengthOf(v: unknown) {
  return v == null ? 0 : String(v).length;
}

/**
 * A labelled input or textarea in the dotted outline. Hover brightens the line, focus
 * adds the solid ring, an error turns the line solid.
 *
 * Search fields get a search icon and a clear button; password fields get a reveal toggle.
 * `prefix` and `suffix` sit inside the outline. Fields stay 16px on touch screens, so iOS
 * doesn't zoom into them.
 *
 * Added in 1.0: abhi.work V3 has no form. Built from the rule that every box on the
 * site is drawn with the same dotted line.
 *
 * @example
 * <TextField label="Amount" prefix="$" inputMode="decimal" />
 * <TextField label="Title" multiline singleLine maxLength={300} showCount />
 */
export const TextField = forwardRef<HTMLInputElement | HTMLTextAreaElement, TextFieldProps>(function TextField(props, ref) {
  const { label, hint, error, id, className, prefix, suffix, showCount, mono, size = 'default', onClear, ...rest } = props;
  const generated = useId();
  const fieldId = id ?? generated;
  const messageId = `${fieldId}-message`;
  const countId = `${fieldId}-count`;
  const message = error ?? hint;

  const local = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const setRef = useCallback(
    (el: HTMLInputElement | HTMLTextAreaElement | null) => {
      local.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) (ref as { current: typeof el }).current = el;
    },
    [ref],
  );

  const multiline = rest.multiline === true;
  // Our own props never reach the DOM element
  const { autoGrow, singleLine, multiline: _m, ...textareaRest } = multiline ? (rest as TextareaOnly) : ({} as TextareaOnly);
  const { multiline: _mi, ...inputRest } = multiline ? ({} as InputOnly) : (rest as InputOnly);
  const grows = multiline && (autoGrow || singleLine);
  const inputType = multiline ? undefined : (rest as InputOnly).type;
  const isSearch = inputType === 'search';
  const isPassword = inputType === 'password';
  const [revealed, setRevealed] = useState(false);

  // Track the length for the counter and the search clear button, controlled or not
  const controlled = rest.value !== undefined;
  const [typedLength, setTypedLength] = useState(() => lengthOf(rest.defaultValue));
  const length = controlled ? lengthOf(rest.value) : typedLength;

  const grow = useCallback(() => {
    const el = local.current;
    if (!grows || !el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [grows]);
  useLayoutEffect(grow, [grow, rest.value]);

  const onChange = (e: ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => {
    if (singleLine && /[\r\n]/.test(e.target.value)) {
      // Pasted line breaks become spaces: a title is one paragraph
      e.target.value = e.target.value.replace(/\s*[\r\n]+\s*/g, ' ');
    }
    if (!controlled) setTypedLength(e.target.value.length);
    grow();
    (rest.onChange as ((ev: typeof e) => void) | undefined)?.(e);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement & HTMLTextAreaElement>) => {
    if (singleLine && e.key === 'Enter') e.preventDefault();
    (rest.onKeyDown as ((ev: typeof e) => void) | undefined)?.(e);
  };

  const clear = () => {
    const el = local.current;
    if (el && !controlled) {
      el.value = '';
      setTypedLength(0);
    }
    onClear?.();
    el?.focus();
  };

  const describedBy = [message != null ? messageId : null, showCount && rest.maxLength ? countId : null].filter(Boolean).join(' ') || undefined;
  const shared = {
    id: fieldId,
    'aria-invalid': error != null ? true : undefined,
    'aria-describedby': describedBy,
    onChange,
    onKeyDown,
  };

  const lead = prefix ?? (isSearch ? <SearchIcon /> : null);
  const trailingButton = isSearch && length > 0 ? (
    <IconButton label="Clear search" size="small" tooltip={false} onClick={clear} className="jr-field-button">
      <CloseIcon size="sm" />
    </IconButton>
  ) : isPassword ? (
    <IconButton
      label="Show password"
      aria-pressed={revealed}
      size="small"
      tooltip={false}
      onClick={() => setRevealed((r) => !r)}
      className="jr-field-button"
    >
      {revealed ? <EyeOffIcon size="sm" /> : <EyeIcon size="sm" />}
    </IconButton>
  ) : null;
  const boxed = lead != null || suffix != null || trailingButton != null;

  const fieldClass = cx(boxed ? 'jr-field-bare' : 'jr-field-input', mono && 'jr-field--mono', grows && 'jr-field--grow');
  const field = multiline ? (
    <textarea
      rows={singleLine ? 1 : 5}
      {...(textareaRest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
      {...shared}
      className={fieldClass}
      ref={setRef as Ref<HTMLTextAreaElement>}
    />
  ) : (
    <input
      {...(inputRest as InputHTMLAttributes<HTMLInputElement>)}
      {...shared}
      type={isPassword && revealed ? 'text' : inputType}
      className={fieldClass}
      ref={setRef as Ref<HTMLInputElement>}
    />
  );

  return (
    <div className={cx('jr-field', error != null && 'jr-field--error', size === 'small' && 'jr-field--small', className)}>
      <label htmlFor={fieldId} className="jr-label">
        {label}
      </label>
      {boxed ? (
        <div className="jr-field-input jr-field-box">
          {lead != null && (
            <span className="jr-field-affix" aria-hidden={isSearch && prefix == null ? true : undefined}>
              {lead}
            </span>
          )}
          {field}
          {suffix != null && <span className="jr-field-affix">{suffix}</span>}
          {trailingButton}
        </div>
      ) : (
        field
      )}
      {(message != null || (showCount && rest.maxLength)) && (
        <div className="jr-field-foot">
          {message != null && (
            <span id={messageId} className="jr-field-hint">
              {message}
            </span>
          )}
          {showCount && rest.maxLength ? (
            <span
              id={countId}
              className={cx('jr-field-hint', 'jr-field-count', 'jr-tabular', length >= rest.maxLength && 'is-full')}
            >
              {length} / {rest.maxLength}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
});
