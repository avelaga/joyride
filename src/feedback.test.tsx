import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  AppHeader,
  Banner,
  Combobox,
  ConfirmDialog,
  DescriptionList,
  DialogsProvider,
  FileDrop,
  FileResults,
  Pager,
  PageHeader,
  PromptDialog,
  RelativeTime,
  SectionHeader,
  StatusIndicator,
  formatRelative,
  useConfirm,
  usePrompt,
} from './feedback';

afterEach(cleanup);

// jsdom gaps that Radix relies on
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;
Element.prototype.scrollIntoView ??= function () {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => {};

describe('Banner and StatusIndicator', () => {
  it('urgent tones are alerts; others are statuses', () => {
    render(
      <>
        <Banner tone="danger" title="The archive is locked" />
        <Banner tone="info" title="Indexing" />
      </>,
    );
    expect(screen.getByRole('alert').textContent).toContain('The archive is locked');
    expect(screen.getByRole('status').textContent).toContain('Indexing');
  });

  it('a dismissible banner has a named close button', () => {
    const onDismiss = vi.fn();
    render(<Banner title="Saved" onDismiss={onDismiss} />);
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalled();
  });

  it('StatusIndicator says its state in words, and announces when live', () => {
    render(
      <StatusIndicator live pulse progress="3/40">
        Categorizing
      </StatusIndicator>,
    );
    const status = screen.getByRole('status');
    expect(status.textContent).toBe('Categorizing3/40');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.querySelector('.jr-pulse')).not.toBeNull();
  });
});

describe('ConfirmDialog and PromptDialog', () => {
  it('a destructive confirm focuses Cancel, and confirm runs the action and closes', async () => {
    const onConfirm = vi.fn();
    render(<ConfirmDialog defaultOpen destructive title="Delete this account?" confirmLabel="Delete account" onConfirm={onConfirm} />);
    const dialog = await screen.findByRole('dialog', { name: 'Delete this account?' });
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Cancel'));
    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    await waitFor(() => expect(dialog.isConnected).toBe(false));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('a rejected action keeps the dialog open and shows why', async () => {
    render(<ConfirmDialog defaultOpen title="Delete?" confirmLabel="Delete" onConfirm={() => Promise.reject(new Error('The server is offline.'))} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    expect((await screen.findByRole('alert')).textContent).toBe('The server is offline.');
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('PromptDialog validates, then submits the value', async () => {
    const onSubmit = vi.fn();
    render(
      <PromptDialog
        defaultOpen
        title="Rename merchant"
        label="Name"
        defaultValue=""
        confirmLabel="Rename"
        validate={(v) => (v.trim() ? null : 'Give it a name.')}
        onSubmit={onSubmit}
      />,
    );
    const field = await screen.findByLabelText('Name');
    fireEvent.click(screen.getByRole('button', { name: 'Rename' }));
    expect(await screen.findByText('Give it a name.')).toBeTruthy();
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.change(field, { target: { value: 'Amazon' } });
    fireEvent.click(screen.getByRole('button', { name: 'Rename' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('Amazon'));
  });

  it('useConfirm resolves true on confirm and false on cancel; usePrompt resolves the value', async () => {
    const results: unknown[] = [];
    function Page() {
      const confirm = useConfirm();
      const prompt = usePrompt();
      return (
        <>
          <button onClick={async () => results.push(await confirm({ title: 'Delete tag?', confirmLabel: 'Delete tag' }))}>ask</button>
          <button onClick={async () => results.push(await prompt({ title: 'Rename', label: 'Name', defaultValue: 'Old' }))}>name</button>
        </>
      );
    }
    render(
      <DialogsProvider>
        <Page />
      </DialogsProvider>,
    );
    fireEvent.click(screen.getByText('ask'));
    fireEvent.click(await screen.findByRole('button', { name: 'Delete tag' }));
    await waitFor(() => expect(results).toEqual([true]));

    fireEvent.click(screen.getByText('ask'));
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(results).toEqual([true, false]));

    fireEvent.click(screen.getByText('name'));
    const field = await screen.findByLabelText('Name');
    fireEvent.change(field, { target: { value: 'New' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(results).toEqual([true, false, 'New']));
  });

  it('useConfirm outside a provider says how to fix it', () => {
    function Bad() {
      useConfirm();
      return null;
    }
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Bad />)).toThrow(/DialogsProvider/);
    spy.mockRestore();
  });
});

describe('FileDrop and FileResults', () => {
  const pdf = new File(['%PDF'], 'chase-2026-04.pdf', { type: 'application/pdf' });
  const png = new File(['x'], 'photo.png', { type: 'image/png' });

  it('takes dropped files, filtering by type', () => {
    const onFiles = vi.fn();
    const onReject = vi.fn();
    render(<FileDrop accept=".pdf" onFiles={onFiles} onReject={onReject} />);
    fireEvent.drop(screen.getByRole('button'), { dataTransfer: { files: [pdf, png] } });
    expect(onFiles).toHaveBeenCalledWith([pdf]);
    expect(onReject).toHaveBeenCalledWith([{ file: png, reason: 'type' }]);
  });

  it('takes files from the browse input, and rejects ones over maxSize', () => {
    const onFiles = vi.fn();
    const onReject = vi.fn();
    const { container } = render(<FileDrop maxSize={2} onFiles={onFiles} onReject={onReject} />);
    const input = container.querySelector('input[type=file]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [png, pdf] } });
    expect(onFiles).toHaveBeenCalledWith([png]);
    expect(onReject).toHaveBeenCalledWith([{ file: pdf, reason: 'size' }]);
  });

  it('a disabled drop zone ignores drops', () => {
    const onFiles = vi.fn();
    render(<FileDrop disabled onFiles={onFiles} />);
    const zone = screen.getByRole('button');
    expect(zone.getAttribute('aria-disabled')).toBe('true');
    fireEvent.drop(zone, { dataTransfer: { files: [pdf] } });
    expect(onFiles).not.toHaveBeenCalled();
  });

  it('FileResults names each file and its status in words', () => {
    render(
      <FileResults
        onRemove={() => {}}
        files={[
          { id: '1', name: 'a.pdf', status: 'done', statusText: 'Imported' },
          { id: '2', name: 'b.pdf', status: 'duplicate' },
        ]}
      />,
    );
    expect(screen.getByText('Imported')).toBeTruthy();
    expect(screen.getByText('Duplicate')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Remove b.pdf' })).toBeTruthy();
  });
});

describe('structure', () => {
  it('Pager is a named nav with prev and next links', () => {
    render(<Pager label="Rolls" prev={{ label: 'Roll 41', title: 'Portra 400', href: '/41' }} next={{ label: 'Roll 43', href: '/43' }} />);
    const nav = screen.getByRole('navigation', { name: 'Rolls' });
    const [prev, next] = Array.from(nav.querySelectorAll('a'));
    expect(prev.getAttribute('rel')).toBe('prev');
    expect(prev.textContent).toContain('Portra 400');
    expect(next.getAttribute('href')).toBe('/43');
  });

  it('DescriptionList pairs terms and details in a dl', () => {
    const { container } = render(<DescriptionList items={[{ term: 'Camera', details: 'Nikon FM2' }, { term: 'Frames', details: 36 }]} />);
    expect(container.querySelector('dl')).not.toBeNull();
    expect(Array.from(container.querySelectorAll('dt')).map((d) => d.textContent)).toEqual(['Camera', 'Frames']);
    expect(container.querySelectorAll('dd')[1].textContent).toBe('36');
  });

  it('headers render their landmark and heading', () => {
    render(
      <>
        <AppHeader brand="Dime" actions={<button>Log out</button>} />
        <PageHeader back={{ label: 'Posts', href: '/' }} title="Night drives" />
        <SectionHeader title="Roll 42" />
      </>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Night drives' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Roll 42' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Posts' }).getAttribute('href')).toBe('/');
  });
});

describe('Combobox', () => {
  const options = [
    { value: 'groceries', label: 'Groceries', group: 'Food' },
    { value: 'dining', label: 'Dining out', group: 'Food' },
    { value: 'gas', label: 'Gas', group: 'Transport' },
    { value: 'parking', label: 'Parking', group: 'Transport', disabled: true },
  ];

  function Controlled({ onChange }: { onChange: (v: string | null) => void }) {
    const [value, setValue] = useState<string | null>(null);
    return (
      <Combobox
        label="Category"
        options={options}
        value={value}
        onChange={(v) => {
          setValue(v);
          onChange(v);
        }}
      />
    );
  }

  it('filters as you type and chooses with the keyboard', async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    const input = screen.getByRole('combobox', { name: 'Category' });
    expect(input.getAttribute('aria-expanded')).toBe('false');

    fireEvent.change(input, { target: { value: 'g' } });
    expect(input.getAttribute('aria-expanded')).toBe('true');
    const listbox = await screen.findByRole('listbox');
    const names = Array.from(listbox.querySelectorAll('[role=option]')).map((o) => o.textContent);
    expect(names).toEqual(['Groceries', 'Dining out', 'Gas', 'Parking']);

    // The first match is highlighted and announced through aria-activedescendant
    const activeText = () => document.getElementById(input.getAttribute('aria-activedescendant')!)?.textContent;
    await waitFor(() => expect(activeText()).toBe('Groceries'));
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(activeText()).toBe('Gas');
    // Parking is disabled, so ArrowDown wraps past it to the top
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(activeText()).toBe('Groceries');
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    expect(activeText()).toBe('Gas');
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('gas');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect((input as HTMLInputElement).value).toBe('Gas');
  });

  it('shows "No matches", and Escape closes and puts the field back', async () => {
    render(<Combobox label="Category" options={options} defaultValue="dining" />);
    const input = screen.getByRole('combobox') as HTMLInputElement;
    expect(input.value).toBe('Dining out');
    fireEvent.change(input, { target: { value: 'zzz' } });
    expect(await screen.findByText('No matches')).toBeTruthy();
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.value).toBe('Dining out');
  });

  it('clears the value', () => {
    const onChange = vi.fn();
    render(<Combobox label="Category" options={options} defaultValue="gas" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenCalledWith(null);
    expect((screen.getByRole('combobox') as HTMLInputElement).value).toBe('');
  });
});

describe('RelativeTime', () => {
  const now = Date.UTC(2026, 11, 13, 12, 0, 0);

  it('says how long ago, with the full date in the markup', () => {
    render(<RelativeTime date={now - 3 * 60_000} now={now} locale="en" />);
    const time = document.querySelector('time')!;
    expect(time.textContent).toBe('3 minutes ago');
    expect(time.getAttribute('dateTime')).toBe(new Date(now - 3 * 60_000).toISOString());
    expect(time.getAttribute('title')).toBeTruthy();
  });

  it('handles the future, just now, and falls back to the date past maxDays', () => {
    expect(formatRelative(new Date(now + 12 * 86_400_000), now, 'en')).toBe('in 12 days');
    expect(formatRelative(new Date(now - 10_000), now, 'en')).toBe('just now');
    render(<RelativeTime date={now - 90 * 86_400_000} now={now} locale="en" />);
    expect(document.querySelector('time')!.textContent).toMatch(/2026/);
  });

  it('updates on its tick', () => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
    render(<RelativeTime date={now - 60_000} tick={30_000} locale="en" />);
    expect(document.querySelector('time')!.textContent).toBe('1 minute ago');
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(document.querySelector('time')!.textContent).toBe('2 minutes ago');
    vi.useRealTimers();
  });
});
