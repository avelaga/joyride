import * as RadixMenu from '@radix-ui/react-dropdown-menu';
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef, type ReactElement, type ReactNode } from 'react';
import { cx } from '../utils';
import { CheckIcon, ChevronRightIcon } from './Icon';

export interface MenuProps {
  /** The element that opens it, usually a Button or IconButton. */
  trigger: ReactElement;
  /** MenuItem, MenuCheckboxItem, MenuRadioGroup, MenuLabel, MenuSeparator, MenuSub. */
  children: ReactNode;
  /** Which side of the trigger it opens on. Default `bottom`. */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Default `start`, sharing the trigger's left edge. */
  align?: 'start' | 'center' | 'end';
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * A list of actions that opens from a trigger: share, copy a link, remove. Use a Select to
 * choose a value instead. Arrow keys move, Enter acts, Escape closes and returns focus, and
 * typing jumps to an item. The highlighted item inverts, like a card title on hover.
 *
 * @example
 * <Menu trigger={<Button>Share</Button>}>
 *   <MenuItem onSelect={copy}>Copy link</MenuItem>
 *   <MenuItem onSelect={email}>Email</MenuItem>
 * </Menu>
 */
export const Menu = forwardRef<HTMLDivElement, MenuProps>(function Menu(
  { trigger, children, side = 'bottom', align = 'start', open, defaultOpen, onOpenChange, className },
  ref,
) {
  return (
    <RadixMenu.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <RadixMenu.Trigger asChild>{trigger}</RadixMenu.Trigger>
      <RadixMenu.Portal>
        <RadixMenu.Content ref={ref} side={side} align={align} sideOffset={4} collisionPadding={16} className={cx('jr-menu', className)}>
          {children}
        </RadixMenu.Content>
      </RadixMenu.Portal>
    </RadixMenu.Root>
  );
});

export interface MenuItemProps extends ComponentPropsWithoutRef<typeof RadixMenu.Item> {
  /**
   * For an action that deletes or can't be undone. Set in `status.danger` (grayscale in
   * Halftone), so the words must carry it: "Remove from cart", not "Remove".
   */
  destructive?: boolean;
}

/** One action. `onSelect` runs it; the menu then closes. */
export const MenuItem = forwardRef<ElementRef<typeof RadixMenu.Item>, MenuItemProps>(function MenuItem(
  { destructive, className, ...rest },
  ref,
) {
  return <RadixMenu.Item {...rest} ref={ref} className={cx('jr-menu-item', destructive && 'jr-menu-item--destructive', className)} />;
});

export type MenuCheckboxItemProps = ComponentPropsWithoutRef<typeof RadixMenu.CheckboxItem>;

/** An on/off option inside a menu, ticked when on. The menu stays open while it's toggled with Space. */
export const MenuCheckboxItem = forwardRef<ElementRef<typeof RadixMenu.CheckboxItem>, MenuCheckboxItemProps>(function MenuCheckboxItem(
  { className, children, ...rest },
  ref,
) {
  return (
    <RadixMenu.CheckboxItem {...rest} ref={ref} className={cx('jr-menu-item', 'jr-menu-item--indented', className)}>
      <RadixMenu.ItemIndicator className="jr-menu-indicator">
        <CheckIcon />
      </RadixMenu.ItemIndicator>
      {children}
    </RadixMenu.CheckboxItem>
  );
});

export type MenuRadioGroupProps = ComponentPropsWithoutRef<typeof RadixMenu.RadioGroup>;

/** Groups MenuRadioItems: one choice, held in `value` / `onValueChange`. */
export const MenuRadioGroup = RadixMenu.RadioGroup;

export type MenuRadioItemProps = ComponentPropsWithoutRef<typeof RadixMenu.RadioItem>;

/** One choice in a MenuRadioGroup, marked with the system's dot when chosen. */
export const MenuRadioItem = forwardRef<ElementRef<typeof RadixMenu.RadioItem>, MenuRadioItemProps>(function MenuRadioItem(
  { className, children, ...rest },
  ref,
) {
  return (
    <RadixMenu.RadioItem {...rest} ref={ref} className={cx('jr-menu-item', 'jr-menu-item--indented', className)}>
      <RadixMenu.ItemIndicator className="jr-menu-indicator">
        <span className="jr-menu-dot" />
      </RadixMenu.ItemIndicator>
      {children}
    </RadixMenu.RadioItem>
  );
});

export type MenuLabelProps = ComponentPropsWithoutRef<typeof RadixMenu.Label>;

/** Names the group of items below it, in Label style. Not selectable. */
export const MenuLabel = forwardRef<ElementRef<typeof RadixMenu.Label>, MenuLabelProps>(function MenuLabel({ className, ...rest }, ref) {
  return <RadixMenu.Label {...rest} ref={ref} className={cx('jr-label', 'jr-menu-label', className)} />;
});

export type MenuSeparatorProps = ComponentPropsWithoutRef<typeof RadixMenu.Separator>;

/** A soft dotted rule between groups of items. */
export const MenuSeparator = forwardRef<ElementRef<typeof RadixMenu.Separator>, MenuSeparatorProps>(function MenuSeparator(
  { className, ...rest },
  ref,
) {
  return <RadixMenu.Separator {...rest} ref={ref} className={cx('jr-menu-separator', className)} />;
});

export interface MenuSubProps {
  /** The item that opens the submenu. A chevron is added. */
  label: ReactNode;
  /** Items in the submenu. */
  children: ReactNode;
  disabled?: boolean;
}

/** A nested menu, opened from an item with the right arrow key or by hovering. Use sparingly: one level at most. */
export function MenuSub({ label, children, disabled }: MenuSubProps) {
  return (
    <RadixMenu.Sub>
      <RadixMenu.SubTrigger className="jr-menu-item jr-menu-subtrigger" disabled={disabled}>
        {label}
        <ChevronRightIcon className="jr-menu-chevron" />
      </RadixMenu.SubTrigger>
      <RadixMenu.Portal>
        <RadixMenu.SubContent sideOffset={0} alignOffset={-5} collisionPadding={16} className="jr-menu">
          {children}
        </RadixMenu.SubContent>
      </RadixMenu.Portal>
    </RadixMenu.Sub>
  );
}
