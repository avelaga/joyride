import * as RadixPopover from '@radix-ui/react-popover';
import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { cx } from '../utils';

export interface PopoverProps {
  /** The element that opens it, usually a Button or Link. */
  trigger: ReactElement;
  /** A Label at the top of the panel. Also names it for screen readers. */
  title?: ReactNode;
  /** The content: a few lines, a small form, a list of links. */
  children: ReactNode;
  /** Which side of the trigger it opens on. Flips when there's no room. Default `bottom`. */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Alignment along that side. Default `start`, so it shares the trigger's left edge. */
  align?: 'start' | 'center' | 'end';
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * A small panel attached to its trigger, for content a person asks for and then dismisses:
 * a size guide, share links. It doesn't hold focus like a Dialog does; Escape or a click
 * outside closes it.
 *
 * @example
 * <Popover trigger={<Button>Size guide</Button>} title="Size guide">Chest, laid flat: S 50cm, M 53cm, L 56cm.</Popover>
 */
export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover(
  { trigger, title, children, side = 'bottom', align = 'start', open, defaultOpen, onOpenChange, className },
  ref,
) {
  return (
    <RadixPopover.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <RadixPopover.Trigger asChild>{trigger}</RadixPopover.Trigger>
      <RadixPopover.Portal>
        <RadixPopover.Content
          ref={ref}
          side={side}
          align={align}
          sideOffset={8}
          collisionPadding={16}
          className={cx('jr-popover', className)}
          aria-label={typeof title === 'string' ? title : undefined}
        >
          {title && <div className="jr-label jr-popover-title">{title}</div>}
          {children}
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
});

/** Wraps a button inside a Popover so it closes it. */
export const PopoverClose = RadixPopover.Close;
