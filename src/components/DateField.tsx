import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils';
import { CalendarIcon } from './Icon';

interface DateFieldOwnProps {
  /** Above the field, as a Label. */
  label: ReactNode;
  /** One line under the field. */
  hint?: ReactNode;
  /** Replaces the hint and turns the outline solid. Say what's wrong and how to fix it. */
  error?: ReactNode;
  /** Generated when omitted. */
  id?: string;
  className?: string;
}

export type DateFieldProps = DateFieldOwnProps & Omit<InputHTMLAttributes<HTMLInputElement>, keyof DateFieldOwnProps | 'type'>;

// The browser's own date and month pickers, dressed as a TextField: native pickers are
// keyboard- and screen-reader-ready on every platform, and on phones they open the system wheel.
function makeField(type: 'date' | 'month', displayName: string) {
  const Field = forwardRef<HTMLInputElement, DateFieldProps>(function Field({ label, hint, error, id, className, ...rest }, ref) {
    const generated = useId();
    const fieldId = id ?? generated;
    const messageId = `${fieldId}-message`;
    const message = error ?? hint;
    return (
      <div className={cx('jr-field', error != null && 'jr-field--error', className)}>
        <label htmlFor={fieldId} className="jr-label">
          {label}
        </label>
        <div className="jr-date">
          <input
            {...rest}
            ref={ref}
            id={fieldId}
            type={type}
            className="jr-field-input jr-date-input"
            aria-invalid={error != null ? true : undefined}
            aria-describedby={message != null ? messageId : undefined}
          />
          <CalendarIcon className="jr-date-icon" />
        </div>
        {message != null && (
          <span id={messageId} className="jr-field-hint">
            {message}
          </span>
        )}
      </div>
    );
  });
  Field.displayName = displayName;
  return Field;
}

/**
 * A date, with the browser's own picker, in TextField's look. Values are ISO strings ("2026-05-14").
 *
 * @example
 * <DateField label="Paid on" defaultValue="2026-05-14" />
 */
export const DateField = makeField('date', 'DateField');

/**
 * A month, with the browser's own picker. Values are "2026-05". (Safari on the desktop shows a
 * plain text field for month inputs; the value format is the same.)
 *
 * @example
 * <MonthField label="Statement month" defaultValue="2026-05" />
 */
export const MonthField = makeField('month', 'MonthField');

export interface DateRangeValue {
  from: string;
  until: string;
}

export interface DateRangeFieldProps {
  /** Names the pair, above it. */
  label: ReactNode;
  /** `date` (default) or `month`. */
  type?: 'date' | 'month';
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  onChange?: (value: DateRangeValue) => void;
  /** Bounds for both fields. */
  min?: string;
  max?: string;
  /** Labels of the two fields. Default "From" and "Until". */
  fromLabel?: ReactNode;
  untilLabel?: ReactNode;
  hint?: ReactNode;
  className?: string;
}

/**
 * A start and an end, side by side. When the end comes before the start, the end field says
 * so; the value is still reported, so the caller decides what to do.
 *
 * @example
 * <DateRangeField label="Period" type="month" defaultValue={{ from: '2026-01', until: '2026-05' }} />
 */
export function DateRangeField({
  label,
  type = 'date',
  value,
  defaultValue = { from: '', until: '' },
  onChange,
  min,
  max,
  fromLabel = 'From',
  untilLabel = 'Until',
  hint,
  className,
}: DateRangeFieldProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const set = (next: DateRangeValue) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  // ISO strings sort in date order, so a string comparison is a date comparison
  const backwards = current.from !== '' && current.until !== '' && current.until < current.from;
  const Field = type === 'month' ? MonthField : DateField;
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId} className={cx('jr-field', className)}>
      <span id={labelId} className="jr-label">
        {label}
      </span>
      <div className="jr-date-range">
        <Field label={fromLabel} value={current.from} min={min} max={max} onChange={(e) => set({ ...current, from: e.target.value })} />
        <Field
          label={untilLabel}
          value={current.until}
          min={current.from || min}
          max={max}
          error={backwards ? 'Ends before it starts. Choose a later end.' : undefined}
          onChange={(e) => set({ ...current, until: e.target.value })}
        />
      </div>
      {hint != null && <span className="jr-field-hint">{hint}</span>}
    </div>
  );
}
