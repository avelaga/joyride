import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from './components/Button';
import { Dialog, DialogClose, Menu, MenuItem, MenuLabel, Popover, Sheet, ToastProvider, Tooltip, useToast } from './overlays';

afterEach(cleanup);

// jsdom gaps Radix relies on
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => {};
Element.prototype.scrollIntoView ??= () => {};
globalThis.DOMRect ??= class {
  x = 0; y = 0; width = 0; height = 0; top = 0; right = 0; bottom = 0; left = 0;
  static fromRect() { return new DOMRect(); }
  toJSON() { return {}; }
} as unknown as typeof DOMRect;

describe('Dialog', () => {
  it('opens from its trigger as a named, described dialog with a close button', () => {
    render(<Dialog trigger={<Button>Remove</Button>} title="Remove from cart?" description="The print goes back on the shelf." />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    const dialog = screen.getByRole('dialog', { name: 'Remove from cart?' });
    const describedBy = dialog.getAttribute('aria-describedby')!;
    expect(document.getElementById(describedBy)?.textContent).toBe('The print goes back on the shelf.');
    expect(screen.getByRole('button', { name: 'Close' })).toBeTruthy();
  });

  it('holds focus inside, closes on Escape and returns focus to the trigger', async () => {
    render(<Dialog trigger={<Button>Remove</Button>} title="Remove from cart?" />);
    const trigger = screen.getByRole('button', { name: 'Remove' });
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog');
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    // Radix returns focus once the dialog has unmounted, a tick later
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it('DialogClose closes it and reports the change', () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog
        defaultOpen
        onOpenChange={onOpenChange}
        title="Notify me"
        actions={
          <DialogClose asChild>
            <Button>Cancel</Button>
          </DialogClose>
        }
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('has no aria-describedby when there is no description', () => {
    render(<Dialog defaultOpen title="Size guide" />);
    expect(screen.getByRole('dialog').hasAttribute('aria-describedby')).toBe(false);
  });
});

describe('Sheet', () => {
  it('is a dialog named by its title, on the side it was given', () => {
    render(<Sheet defaultOpen title="Cart" side="bottom" />);
    const sheet = screen.getByRole('dialog', { name: 'Cart' });
    expect(sheet.className).toContain('jr-sheet--bottom');
  });
});

describe('Popover', () => {
  it('opens from its trigger and closes on Escape', () => {
    render(
      <Popover trigger={<Button>Size guide</Button>} title="Size guide">
        S 50cm, M 53cm
      </Popover>,
    );
    const trigger = screen.getByRole('button', { name: 'Size guide' });
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const panel = screen.getByRole('dialog', { name: 'Size guide' });
    fireEvent.keyDown(panel, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Tooltip', () => {
  it('shows its content as a tooltip that describes the trigger', () => {
    render(
      <Tooltip content="Next photo" defaultOpen>
        <Button>Next</Button>
      </Tooltip>,
    );
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.textContent).toBe('Next photo');
    const trigger = screen.getByRole('button', { name: 'Next' });
    expect(trigger.getAttribute('aria-describedby')).toBe(tooltip.id);
  });
});

describe('Menu', () => {
  it('opens from the keyboard as a menu of items; a disabled item is marked', () => {
    const onCopy = vi.fn();
    render(
      <Menu trigger={<Button>Share</Button>}>
        <MenuLabel>Share</MenuLabel>
        <MenuItem onSelect={onCopy}>Copy link</MenuItem>
        <MenuItem disabled>Text message</MenuItem>
      </Menu>,
    );
    const trigger = screen.getByRole('button', { name: 'Share' });
    fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(screen.getByRole('menu')).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: 'Text message' }).getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(screen.getByRole('menuitem', { name: 'Copy link' }));
    expect(onCopy).toHaveBeenCalled();
    expect(screen.queryByRole('menu')).toBeNull();
  });
});

describe('Toast', () => {
  function Trigger() {
    const { toast } = useToast();
    return <Button onClick={() => toast({ title: 'message received :)', status: 'success', description: 'Thanks for saying hi.' })}>Say hi</Button>;
  }

  it('shows the status as a word before the title, with a close button', () => {
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Say hi' }));
    });
    expect(screen.getByText('message received :)')).toBeTruthy();
    expect(screen.getByText(/Done/)).toBeTruthy();
    expect(screen.getByText('Thanks for saying hi.')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Close' }).length).toBeGreaterThan(0);
  });

  it('useToast outside a provider explains the fix', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Trigger />)).toThrow('useToast must be used inside a ToastProvider.');
    spy.mockRestore();
  });
});
