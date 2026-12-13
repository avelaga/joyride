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
// `filled` icons (the delta triangles, the status dot, a filled star) are solid shapes: filling
// is part of their meaning, not decoration.
function createIcon(name: string, d: string, filled = false) {
  const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ size = 'md', label, ...rest }, ref) {
    const px = typeof size === 'number' ? size : SIZES[size];
    return (
      <svg
        ref={ref}
        width={px}
        height={px}
        viewBox="0 0 16 16"
        fill={filled ? 'currentColor' : 'none'}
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

/** Back: a link to the previous page or level. */
export const ArrowLeftIcon = createIcon('ArrowLeftIcon', 'M13.5 8.5H2.5M6.5 4.5 2.5 8.5 6.5 12.5');
/** Back to top; sort ascending. */
export const ArrowUpIcon = createIcon('ArrowUpIcon', 'M8.5 13.5V2.5M4.5 6.5 8.5 2.5 12.5 6.5');
/** Sort descending; jump down. */
export const ArrowDownIcon = createIcon('ArrowDownIcon', 'M8.5 2.5V13.5M4.5 9.5 8.5 13.5 12.5 9.5');
/** A rise, in a delta. Filled, so it reads at 12px. */
export const TriangleUpIcon = createIcon('TriangleUpIcon', 'M8 4 13 11.5H3Z', true);
/** A fall, in a delta. */
export const TriangleDownIcon = createIcon('TriangleDownIcon', 'M3 4.5H13L8 12Z', true);
/** Light mode. */
export const SunIcon = createIcon('SunIcon', 'M8 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M8 1.5V3M8 13V14.5M1.5 8H3M13 8H14.5M3.4 3.4 4.5 4.5M11.5 11.5 12.6 12.6M3.4 12.6 4.5 11.5M11.5 4.5 12.6 3.4');
/** Dark mode. */
export const MoonIcon = createIcon('MoonIcon', 'M13 10.5A5.5 5.5 0 0 1 5.5 3a5.5 5.5 0 1 0 7.5 7.5Z');
/** Search fields. */
export const SearchIcon = createIcon('SearchIcon', 'M7 2.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9M10.5 10.5 14 14');
/** Date and month fields. */
export const CalendarIcon = createIcon('CalendarIcon', 'M2.5 3.5H13.5V13.5H2.5ZM2.5 6.5H13.5M5.5 1.5V4.5M10.5 1.5V4.5');
/** File drop and upload. */
export const UploadIcon = createIcon('UploadIcon', 'M8.5 10.5V2.5M5 6 8.5 2.5 12 6M2.5 10.5V13.5H14.5V10.5');
/** Download an original or an export. */
export const DownloadIcon = createIcon('DownloadIcon', 'M8.5 2.5V10.5M5 7 8.5 10.5 12 7M2.5 10.5V13.5H14.5V10.5');
/** Delete. Always confirm first. */
export const TrashIcon = createIcon('TrashIcon', 'M2.5 4.5H13.5M6.5 4.5V2.5H9.5V4.5M3.5 4.5 4.5 14.5H11.5L12.5 4.5M6.5 7.5V11.5M9.5 7.5V11.5');
/** Edit, rename. */
export const EditIcon = createIcon('EditIcon', 'M10.5 2.5 13.5 5.5 5.5 13.5H2.5V10.5ZM8.5 4.5 11.5 7.5');
/** Show; visible; reveal a password. */
export const EyeIcon = createIcon('EyeIcon', 'M1.5 8.5C3.5 4.5 12.5 4.5 14.5 8.5C12.5 12.5 3.5 12.5 1.5 8.5ZM8.5 6.5a2 2 0 1 0 0 4a2 2 0 1 0 0-4');
/** Hide; hidden or private. */
export const EyeOffIcon = createIcon('EyeOffIcon', 'M1.5 8.5C3.5 4.5 12.5 4.5 14.5 8.5C12.5 12.5 3.5 12.5 1.5 8.5ZM8.5 6.5a2 2 0 1 0 0 4a2 2 0 1 0 0-4M2.5 2.5 14.5 14.5');
/** Locked, private. */
export const LockIcon = createIcon('LockIcon', 'M3.5 7.5H12.5V14.5H3.5ZM5.5 7.5V5a2.5 2.5 0 0 1 5 0V7.5');
/** Unlocked. */
export const UnlockIcon = createIcon('UnlockIcon', 'M3.5 7.5H12.5V14.5H3.5ZM5.5 7.5V5a2.5 2.5 0 0 1 5 0');
/** Favourite, off. */
export const StarIcon = createIcon('StarIcon', 'M8 1.8 9.9 5.8 14.2 6.3 11 9.3 11.9 13.6 8 11.4 4.1 13.6 5 9.3 1.8 6.3 6.1 5.8Z');
/** Favourite, on. */
export const StarFilledIcon = createIcon('StarFilledIcon', 'M8 1.8 9.9 5.8 14.2 6.3 11 9.3 11.9 13.6 8 11.4 4.1 13.6 5 9.3 1.8 6.3 6.1 5.8Z', true);
/** Rescan, rebuild, reload. Spins with .jr-spin while running. */
export const RefreshIcon = createIcon('RefreshIcon', 'M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5V5.5H10.5');
/** Warning status, beside the word. */
export const WarningIcon = createIcon('WarningIcon', 'M8 1.8 14.5 13.5H1.5ZM8 6V9.5M8 11V12');
/** Info status; more about this. */
export const InfoIcon = createIcon('InfoIcon', 'M8 1.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M8 7V11.5M8 4.5V5.5');
/** Filters. */
export const FilterIcon = createIcon('FilterIcon', 'M1.5 2.5H14.5L9.5 8.5V13.5L6.5 12V8.5Z');
/** Insert or copy a link. */
export const LinkIcon = createIcon('LinkIcon', 'M6.5 9.5 9.5 6.5M7 4.5 8.5 3a2.8 2.8 0 0 1 4 4L11 8.5M9 11.5 7.5 13a2.8 2.8 0 0 1-4-4L5 7.5');
/** Copy to clipboard. */
export const CopyIcon = createIcon('CopyIcon', 'M5.5 5.5H13.5V13.5H5.5ZM10.5 5.5V2.5H2.5V10.5H5.5');
/** Log out. */
export const LogoutIcon = createIcon('LogoutIcon', 'M6.5 2.5H2.5V13.5H6.5M10.5 4.5 14 8 10.5 11.5M14 8H5.5');
/** Open navigation, where a word won't fit. */
export const MenuIcon = createIcon('MenuIcon', 'M2.5 4.5H13.5M2.5 8.5H13.5M2.5 12.5H13.5');
/** More actions: a row's menu. */
export const MoreIcon = createIcon('MoreIcon', 'M3 7.2a1 1 0 1 0 0 2a1 1 0 1 0 0-2M8 7.2a1 1 0 1 0 0 2a1 1 0 1 0 0-2M13 7.2a1 1 0 1 0 0 2a1 1 0 1 0 0-2', true);
/** A status dot. The system's one round shape. */
export const DotIcon = createIcon('DotIcon', 'M8 5a3 3 0 1 0 0 6a3 3 0 1 0 0-6', true);
/** Bold, in an editor toolbar. */
export const BoldIcon = createIcon('BoldIcon', 'M4.5 2.5H9a2.75 2.75 0 0 1 0 5.5H4.5ZM4.5 8H9.5a2.75 2.75 0 0 1 0 5.5H4.5Z');
/** Italic. */
export const ItalicIcon = createIcon('ItalicIcon', 'M7.5 2.5H12.5M3.5 13.5H8.5M10 2.5 6 13.5');
/** Heading. */
export const HeadingIcon = createIcon('HeadingIcon', 'M3.5 2.5V13.5M12.5 2.5V13.5M3.5 8H12.5');
/** Bulleted list. */
export const ListIcon = createIcon('ListIcon', 'M5.5 4.5H14.5M5.5 8.5H14.5M5.5 12.5H14.5M2 4.5H2.5M2 8.5H2.5M2 12.5H2.5');
/** Code; raw HTML. */
export const CodeIcon = createIcon('CodeIcon', 'M5.5 4.5 1.5 8.5 5.5 12.5M10.5 4.5 14.5 8.5 10.5 12.5');
/** Block quote. */
export const QuoteIcon = createIcon('QuoteIcon', 'M3.5 4.5V11.5M6.5 5.5H13.5M6.5 8.5H13.5M6.5 11.5H11.5');
/** Insert an image; an image file. */
export const ImageIcon = createIcon('ImageIcon', 'M1.5 2.5H14.5V13.5H1.5ZM1.5 11.5 5.5 7.5 9.5 11.5M9 10 11 8 14.5 11.5M10.5 5.5H11.5');
/** Large tiles: two across. */
export const Grid2Icon = createIcon('Grid2Icon', 'M1.5 1.5h5.5v5.5h-5.5ZM9.0 1.5h5.5v5.5h-5.5ZM1.5 9.0h5.5v5.5h-5.5ZM9.0 9.0h5.5v5.5h-5.5Z');
/** Medium tiles: three across. */
export const Grid3Icon = createIcon('Grid3Icon', 'M1.5 1.5h3.5v3.5h-3.5ZM6.5 1.5h3.5v3.5h-3.5ZM11.5 1.5h3.5v3.5h-3.5ZM1.5 6.5h3.5v3.5h-3.5ZM6.5 6.5h3.5v3.5h-3.5ZM11.5 6.5h3.5v3.5h-3.5ZM1.5 11.5h3.5v3.5h-3.5ZM6.5 11.5h3.5v3.5h-3.5ZM11.5 11.5h3.5v3.5h-3.5Z');
/** Small tiles: four across. */
export const Grid4Icon = createIcon('Grid4Icon', 'M1.5 1.5h2v2h-2ZM5.0 1.5h2v2h-2ZM8.5 1.5h2v2h-2ZM12.0 1.5h2v2h-2ZM1.5 5.0h2v2h-2ZM5.0 5.0h2v2h-2ZM8.5 5.0h2v2h-2ZM12.0 5.0h2v2h-2ZM1.5 8.5h2v2h-2ZM5.0 8.5h2v2h-2ZM8.5 8.5h2v2h-2ZM12.0 8.5h2v2h-2ZM1.5 12.0h2v2h-2ZM5.0 12.0h2v2h-2ZM8.5 12.0h2v2h-2ZM12.0 12.0h2v2h-2Z');
