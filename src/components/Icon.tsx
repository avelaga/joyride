import { forwardRef, type SVGProps } from 'react';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  /** `sm` 12px (inside small controls), `md` 16px (default), `lg` 24px, or a number of pixels. */
  size?: 'sm' | 'md' | 'lg' | number;
  /**
   * What the icon means, for screen readers. Leave it out when the icon sits beside words
   * that say the same thing: it's then hidden from assistive tech.
   */
  label?: string;
}

const SIZES = { sm: 12, md: 16, lg: 24 } as const;

// Every icon is drawn on a 16px grid in 1px strokes, square ends and mitred corners, like the
// rest of the line work. Straight lines sit on half pixels so they land crisp at 16px, and the
// stroke stays 1px at any size (vector-effect: non-scaling-stroke).
function createIcon(name: string, d: string) {
  const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ size = 'md', label, ...rest }, ref) {
    const px = typeof size === 'number' ? size : SIZES[size];
    return (
      <svg
        ref={ref}
        width={px}
        height={px}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="square"
        strokeLinejoin="miter"
        focusable="false"
        {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
        {...rest}
      >
        <path d={d} vectorEffect="non-scaling-stroke" />
      </svg>
    );
  });
  Icon.displayName = name;
  return Icon;
}

/** A tick: checked checkboxes, selected menu items, success. */
export const CheckIcon = createIcon('CheckIcon', 'M3.5 8.5 6.5 11.5 12.5 4.5');
/** Opens downward: selects, accordions, menus. */
export const ChevronDownIcon = createIcon('ChevronDownIcon', 'M4.5 6.5 8 10 11.5 6.5');
/** Points up: an open accordion, sort ascending. */
export const ChevronUpIcon = createIcon('ChevronUpIcon', 'M4.5 9.5 8 6 11.5 9.5');
/** Next: pagination, a submenu. */
export const ChevronRightIcon = createIcon('ChevronRightIcon', 'M6.5 4.5 10 8 6.5 11.5');
/** Previous: pagination. */
export const ChevronLeftIcon = createIcon('ChevronLeftIcon', 'M9.5 4.5 6 8 9.5 11.5');
/** Close: dialogs, sheets, toasts, removing a tag. */
export const CloseIcon = createIcon('CloseIcon', 'M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5');
/** Add, expand. */
export const PlusIcon = createIcon('PlusIcon', 'M8.5 3.5V13.5M3.5 8.5H13.5');
/** Remove, collapse, an indeterminate checkbox. */
export const MinusIcon = createIcon('MinusIcon', 'M3.5 8.5H13.5');
/** Go: a link that stays on the site, when its words alone don't say where it goes. */
export const ArrowRightIcon = createIcon('ArrowRightIcon', 'M2.5 8.5H13.5M9.5 4.5 13.5 8.5 9.5 12.5');
/**
 * Leaves the site. In running text prefer the EXTERNAL_ARROW character, which matches the
 * type; use this where an icon is needed, as in an icon button.
 */
export const ArrowUpRightIcon = createIcon('ArrowUpRightIcon', 'M4.5 11.5 11.5 4.5M5.5 4.5H11.5V10.5');
