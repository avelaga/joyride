import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { RichTextEditor } from './index';

afterEach(cleanup);

// jsdom lacks the layout APIs ProseMirror and Radix measure with
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  const rect = { x: 0, y: 0, top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0, toJSON: () => ({}) };
  const rects = Object.assign([rect], { item: () => rect }) as unknown as DOMRectList;
  Range.prototype.getClientRects ??= () => rects;
  Range.prototype.getBoundingClientRect ??= () => rect as DOMRect;
  Element.prototype.getClientRects ??= () => rects;
  document.elementFromPoint ??= () => null;
  Element.prototype.scrollIntoView ??= () => {};
});

describe('RichTextEditor', () => {
  it('renders a labelled editing area and a formatting toolbar', async () => {
    render(<RichTextEditor label="Body" defaultValue="<p>Hello</p>" />);
    const area = await screen.findByRole('textbox', { name: 'Body' });
    expect(area.getAttribute('contenteditable')).toBe('true');
    expect(screen.getByRole('toolbar', { name: 'Formatting' })).toBeTruthy();
    // No upload handler: no image button
    expect(screen.queryByRole('button', { name: /image/i })).toBeNull();
  });

  it('a toggle reports its state, and pressing it applies the format', async () => {
    const onChange = vi.fn();
    render(<RichTextEditor label="Body" defaultValue="<p>Hello</p>" onChange={onChange} />);
    await screen.findByRole('textbox', { name: 'Body' });
    const bold = screen.getByRole('button', { name: /^Bold/ });
    expect(bold.getAttribute('aria-pressed')).toBe('false');

    // Select all, then bold it
    const heading = screen.getByRole('button', { name: /^Heading 2/ });
    await act(async () => {
      fireEvent.click(heading);
    });
    await waitFor(() => expect(heading.getAttribute('aria-pressed')).toBe('true'));
    // Tiptap v3 keeps a trailing empty paragraph after a heading, so the cursor can leave it
    expect(onChange.mock.lastCall?.[0]).toMatch(/^<h2>Hello<\/h2>/);
  });

  it('switches to HTML mode, showing the markup in a textarea, and back', async () => {
    render(<RichTextEditor label="Body" defaultValue="<p>Hello</p>" />);
    await screen.findByRole('textbox', { name: 'Body' });
    await act(async () => {
      fireEvent.click(screen.getByRole('radio', { name: 'HTML' }));
    });
    const textarea = screen.getByRole('textbox', { name: 'Body' }) as HTMLTextAreaElement;
    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea.value).toBe('<p>Hello</p>');
    expect(screen.queryByRole('toolbar')).toBeNull();

    fireEvent.change(textarea, { target: { value: '<p>Edited</p>' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('radio', { name: 'Rich text' }));
    });
    const area = await screen.findByRole('textbox', { name: 'Body' });
    await waitFor(() => expect(area.textContent).toBe('Edited'));
  });

  it('lockMode keeps the switch from changing', async () => {
    render(<RichTextEditor label="Body" defaultMode="html" lockMode />);
    expect((screen.getByRole('radio', { name: 'Rich text' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('shows the image button when uploads are possible', async () => {
    render(<RichTextEditor label="Body" onImageUpload={async () => 'x.png'} />);
    await screen.findByRole('textbox', { name: 'Body' });
    expect(screen.getByRole('button', { name: 'Insert image' })).toBeTruthy();
  });
});
