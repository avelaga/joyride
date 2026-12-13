import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type Ref, type TextareaHTMLAttributes } from 'react';
import { cx } from '../utils';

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
}

export type TextFieldProps =
  | (TextFieldOwnProps & Omit<InputHTMLAttributes<HTMLInputElement>, keyof TextFieldOwnProps> & { multiline?: false })
  | (TextFieldOwnProps &
      Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, keyof TextFieldOwnProps> & {
        /** Renders a textarea, 5 rows unless `rows` is set. */
        multiline: true;
      });

/**
 * A labelled input or textarea in the dotted outline. Hover brightens the line, focus
 * adds the solid ring, an error turns the line solid.
 *
 * Added in 1.0: abhi.work V3 has no form. Built from the rule that every box on the
 * site is drawn with the same dotted line.
 */
export const TextField = forwardRef<HTMLInputElement | HTMLTextAreaElement, TextFieldProps>(function TextField(
  { label, hint, error, id, className, multiline, ...rest },
  ref,
) {
  const generated = useId();
  const fieldId = id ?? generated;
  const messageId = `${fieldId}-message`;
  const message = error ?? hint;
  const shared = {
    id: fieldId,
    className: 'jr-field-input',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': message ? messageId : undefined,
  };

  return (
    <div className={cx('jr-field', error != null && 'jr-field--error', className)}>
      <label htmlFor={fieldId} className="jr-label">
        {label}
      </label>
      {multiline ? (
        <textarea
          rows={5}
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
          {...shared}
          ref={ref as Ref<HTMLTextAreaElement>}
        />
      ) : (
        <input {...(rest as InputHTMLAttributes<HTMLInputElement>)} {...shared} ref={ref as Ref<HTMLInputElement>} />
      )}
      {message != null && (
        <span id={messageId} className="jr-field-hint">
          {message}
        </span>
      )}
    </div>
  );
});
