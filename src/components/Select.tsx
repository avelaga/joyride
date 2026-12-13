import * as RadixSelect from '@radix-ui/react-select';
import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from '../utils';
import { CheckIcon, ChevronDownIcon } from './Icon';

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

/** A labelled group of options, like an HTML `optgroup`: categories, then their subcategories. */
export interface SelectGroup {
  group: string;
  options: SelectOption[];
}

export interface SelectProps extends Omit<ComponentPropsWithoutRef<typeof RadixSelect.Root>, 'children'> {
  /** Above the field, as a Label. */
  label: ReactNode;
  /** Options, or labelled groups of options (`{ group, options }`), in the order shown. */
  options: Array<SelectOption | SelectGroup>;
  /** `small`: tighter, for table cells and toolbars. */
  size?: 'small' | 'default';
  /** Shown until something is chosen. Not a substitute for the label. */
  placeholder?: ReactNode;
  /** One line under the field. */
  hint?: ReactNode;
  /** Replaces the hint and turns the outline solid. Say what's wrong and how to fix it. */
  error?: ReactNode;
  /** The trigger's id. Generated when omitted. */
  id?: string;
  className?: string;
}

/**
 * One choice from a longer list, in a field that matches TextField. The list opens below
 * the field in the dotted outline; the highlighted option inverts, the chosen one is ticked.
 * Type to jump to an option. Options may come in labelled groups. For five or fewer short options, a RadioGroup shows them all at once.
 *
 * The list renders in a portal on <body>, so it takes the mode set on <html>.
 *
 * @example
 * <Select label="Shipping" placeholder="Choose a country" options={[{ value: 'us', label: 'United States' }]} />
 */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  { label, options, placeholder, hint, error, id, size = 'default', className, ...rest },
  ref,
) {
  const generated = useId();
  const triggerId = id ?? generated;
  const messageId = `${triggerId}-message`;
  const message = error ?? hint;
  const renderItem = (option: SelectOption) => (
    <RadixSelect.Item key={option.value} value={option.value} disabled={option.disabled} className="jr-select-item">
      <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
      <RadixSelect.ItemIndicator className="jr-select-check">
        <CheckIcon />
      </RadixSelect.ItemIndicator>
    </RadixSelect.Item>
  );

  return (
    <div className={cx('jr-field', error != null && 'jr-field--error', size === 'small' && 'jr-field--small', className)}>
      <label htmlFor={triggerId} className="jr-label">
        {label}
      </label>
      <RadixSelect.Root {...rest}>
        <RadixSelect.Trigger
          ref={ref}
          id={triggerId}
          className="jr-field-input jr-select-trigger"
          aria-invalid={error != null ? true : undefined}
          aria-describedby={message != null ? messageId : undefined}
        >
          <RadixSelect.Value placeholder={placeholder} />
          <RadixSelect.Icon className="jr-select-icon">
            <ChevronDownIcon />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>
        <RadixSelect.Portal>
          <RadixSelect.Content className="jr-select-content" position="popper" sideOffset={4}>
            <RadixSelect.Viewport className="jr-select-viewport">
              {options.map((entry, i) =>
                'group' in entry ? (
                  <RadixSelect.Group key={`group-${entry.group}`} className="jr-select-group">
                    {i > 0 && <RadixSelect.Separator className="jr-select-separator" />}
                    <RadixSelect.Label className="jr-select-label jr-label">{entry.group}</RadixSelect.Label>
                    {entry.options.map(renderItem)}
                  </RadixSelect.Group>
                ) : (
                  renderItem(entry)
                ),
              )}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
      {message != null && (
        <span id={messageId} className="jr-field-hint">
          {message}
        </span>
      )}
    </div>
  );
});
