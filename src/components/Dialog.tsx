import * as RadixDialog from '@radix-ui/react-dialog';
import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { cx } from '../utils';
import { CloseIcon } from './Icon';
import { IconButton } from './IconButton';

interface OverlayBaseProps {
  /** Controlled open state. Leave it out and use `trigger` for an uncontrolled overlay. */
  open?: boolean;
  /** Open on first render, uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the overlay opens or closes: the trigger, Escape, the close button, or a click outside. */
  onOpenChange?: (open: boolean) => void;
  /** The element that opens it, usually a Button. Focus returns here on close. */
  trigger?: ReactElement;
  /** Required: names the overlay for screen readers. Set in the display face, in capitals. */
  title: ReactNode;
  /** One or two sentences under the title, read out when it opens. */
  description?: ReactNode;
  /** The content. */
  children?: ReactNode;
  /** Buttons along the bottom, primary last (rightmost). Wrap a cancel button in `DialogClose`. */
  actions?: ReactNode;
  className?: string;
}

export interface DialogProps extends OverlayBaseProps {
  /** `default` 560px wide, `wide` 880px, both capped to the window. Ignored when `bare`. */
  size?: 'default' | 'wide';
  /**
   * - `panel` (default): the dotted panel with a title bar and actions.
   * - `bare`: no panel. The content sits on its own, centred over an opaque veil, for a
   *   lightbox or a full-screen photo. The title is still required but visually hidden;
   *   a click on the veil, Escape or the close button in the corner closes it.
   */
  variant?: 'panel' | 'bare';
}

export interface SheetProps extends OverlayBaseProps {
  /** The edge it slides in from. `right` (default) suits a cart; `bottom` suits phones. */
  side?: 'right' | 'left' | 'bottom';
}

const BareBody = ({ title, description, children }: Pick<OverlayBaseProps, 'title' | 'description' | 'children'>) => (
  <>
    <RadixDialog.Title className="jr-visually-hidden">{title}</RadixDialog.Title>
    {description && <RadixDialog.Description className="jr-visually-hidden">{description}</RadixDialog.Description>}
    <RadixDialog.Close asChild>
      <IconButton label="Close" tooltip={false} className="jr-dialog-bare-close">
        <CloseIcon />
      </IconButton>
    </RadixDialog.Close>
    {children}
  </>
);

const Body = ({ title, description, children, actions }: Pick<OverlayBaseProps, 'title' | 'description' | 'children' | 'actions'>) => (
  <>
    <div className="jr-dialog-header">
      <RadixDialog.Title className="jr-type-title jr-dialog-title">{title}</RadixDialog.Title>
      <RadixDialog.Close asChild>
        <IconButton label="Close" tooltip={false}>
          <CloseIcon />
        </IconButton>
      </RadixDialog.Close>
    </div>
    {description && <RadixDialog.Description className="jr-type-body-long jr-dialog-description">{description}</RadixDialog.Description>}
    {children != null && <div className="jr-dialog-body">{children}</div>}
    {actions && <div className="jr-dialog-actions">{actions}</div>}
  </>
);

/**
 * A panel over the page that holds focus until it's dismissed: a confirmation, a short form.
 * It separates from the page by its solid fill, dotted outline and a veil over everything
 * behind it, never by a shadow. Escape, the close button and a click on the veil all close
 * it, and focus returns to the trigger.
 *
 * @example
 * <Dialog trigger={<Button>Remove</Button>} title="Remove from cart?"
 *   description="The print goes back on the shelf."
 *   actions={<><DialogClose asChild><Button>Keep it</Button></DialogClose><Button variant="primary">Remove</Button></>} />
 */
export const Dialog = forwardRef<HTMLDivElement, DialogProps>(function Dialog(
  { open, defaultOpen, onOpenChange, trigger, size = 'default', variant = 'panel', className, ...body },
  ref,
) {
  const bare = variant === 'bare';
  return (
    <RadixDialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
      <RadixDialog.Portal>
        <RadixDialog.Overlay className={cx('jr-overlay', bare && 'jr-overlay--bare')} />
        <RadixDialog.Content
          ref={ref}
          className={cx(bare ? 'jr-dialog-bare' : 'jr-dialog', !bare && size === 'wide' && 'jr-dialog--wide', className)}
          {...(body.description ? {} : { 'aria-describedby': undefined })}
        >
          {bare ? <BareBody {...body} /> : <Body {...body} />}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
});

/**
 * A Dialog that slides in from an edge and runs the full height (or width): the cart, a
 * filter panel, a phone menu. Same behaviour as Dialog: focus held, Escape closes, focus returns.
 *
 * @example
 * <Sheet trigger={<Button>Cart (2)</Button>} title="Cart" actions={<Button variant="primary">Check out</Button>}>
 *   …items
 * </Sheet>
 */
export const Sheet = forwardRef<HTMLDivElement, SheetProps>(function Sheet(
  { open, defaultOpen, onOpenChange, trigger, side = 'right', className, ...body },
  ref,
) {
  return (
    <RadixDialog.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <RadixDialog.Trigger asChild>{trigger}</RadixDialog.Trigger>}
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="jr-overlay" />
        <RadixDialog.Content
          ref={ref}
          className={cx('jr-dialog', 'jr-sheet', `jr-sheet--${side}`, className)}
          {...(body.description ? {} : { 'aria-describedby': undefined })}
        >
          <Body {...body} />
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
});

/** Wraps a button inside a Dialog or Sheet so it closes it: `<DialogClose asChild><Button>Cancel</Button></DialogClose>`. */
export const DialogClose = RadixDialog.Close;
