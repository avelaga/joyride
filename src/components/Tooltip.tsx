import * as RadixTooltip from '@radix-ui/react-tooltip';
import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { cx } from '../utils';

export interface TooltipProps {
  /** The trigger: one focusable element, usually an IconButton. */
  children: ReactElement;
  /** A few words. Plain text only: nothing in a tooltip can be clicked. */
  content: ReactNode;
  /** Which side of the trigger it shows on. Default `top`. */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Milliseconds of hover before it shows. Default 400, so passing the pointer over doesn't flash it. Focus shows it at once. */
  delayDuration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * A short label shown on hover and keyboard focus, for controls whose icon is their only
 * text. Inverted (light on dark, dark on light), the system's one move for "this is on top".
 * It repeats the IconButton's `label`; never put information only in a tooltip, since touch
 * screens can't hover.
 *
 * Works on its own. Wrap an app in TooltipProvider only to share one delay across tooltips.
 *
 * @example
 * <Tooltip content="Next photo"><IconButton label="Next photo"><ChevronRightIcon /></IconButton></Tooltip>
 */
export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(function Tooltip(
  { children, content, side = 'top', delayDuration = 400, open, defaultOpen, onOpenChange, className },
  ref,
) {
  return (
    <RadixTooltip.Provider delayDuration={delayDuration}>
      <RadixTooltip.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content ref={ref} side={side} sideOffset={6} collisionPadding={8} className={cx('jr-tooltip', className)}>
            {content}
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
});

/** Optional: shares one delay across every tooltip inside it, so moving between them shows the next at once. */
export const TooltipProvider = RadixTooltip.Provider;
