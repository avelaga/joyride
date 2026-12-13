import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Chip,
  ChipGroup,
  Kbd,
  TagInput,
  ToggleButton,
  ToggleChip,
  Toolbar,
  ToolbarGroup,
  BulkActionBar,
  countFitting,
  splitTags,
  useHotkeys,
  useLocalPreference,
  useMode,
  modeScript,
} from './controls';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

// Radix and ChipGroup measure with ResizeObserver, which jsdom doesn't have
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

describe('Chip', () => {
  it('names its remove button after the chip', () => {
    const onRemove = vi.fn();
    render(<Chip onRemove={onRemove}>Merchant: Trader Joe's</Chip>);
    fireEvent.click(screen.getByRole('button', { name: "Remove Merchant: Trader Joe's" }));
    expect(onRemove).toHaveBeenCalled();
  });

  it('ToggleChip reports aria-pressed and toggles', () => {
    const onChange = vi.fn();
    render(
      <ToggleChip count={412} onPressedChange={onChange}>
        35mm
      </ToggleChip>,
    );
    const chip = screen.getByRole('button', { name: /35mm/ });
    expect(chip.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(chip);
    expect(chip.getAttribute('aria-pressed')).toBe('true');
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('ChipGroup is a group named by its label, with Clear all', () => {
    const onClear = vi.fn();
    render(
      <ChipGroup label="Format" onClear={onClear}>
        <ToggleChip>35mm</ToggleChip>
        <ToggleChip>120</ToggleChip>
      </ChipGroup>,
    );
    expect(screen.getByRole('group', { name: 'Format' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(onClear).toHaveBeenCalled();
  });

  it('countFitting keeps room for the +N chip', () => {
    expect(countFitting([0, 0, 0])).toBe(3);
    expect(countFitting([0, 0, 0, 30, 30])).toBe(2);
    expect(countFitting([0, 30])).toBe(1);
    expect(countFitting([])).toBe(0);
  });
});

describe('TagInput', () => {
  function Harness({ suggestions }: { suggestions?: string[] }) {
    const [tags, setTags] = useState(['design']);
    return <TagInput label="Tags" value={tags} onChange={setTags} suggestions={suggestions} hint="Enter adds." />;
  }

  it('adds on Enter and comma, removes on Backspace, and dedupes', () => {
    render(<Harness />);
    const input = screen.getByLabelText('Tags');
    fireEvent.change(input, { target: { value: 'film' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByText('film')).toBeTruthy();
    fireEvent.change(input, { target: { value: 'night,' } });
    expect(screen.getByText('night')).toBeTruthy();
    fireEvent.change(input, { target: { value: 'Design' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.queryAllByText(/^design$/i)).toHaveLength(1);
    fireEvent.keyDown(input, { key: 'Backspace' });
    expect(screen.queryByText('night')).toBeNull();
  });

  it('splits pasted lists', () => {
    render(<Harness />);
    const input = screen.getByLabelText('Tags');
    fireEvent.paste(input, { clipboardData: { getData: () => 'react, tokens, design' } });
    expect(screen.getByText('react')).toBeTruthy();
    expect(screen.getByText('tokens')).toBeTruthy();
    expect(screen.queryAllByText('design')).toHaveLength(1);
    expect(splitTags(' a, b ,\nc,, ')).toEqual(['a', 'b', 'c']);
  });

  it('removes a tag from its chip and describes the field with its hint', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove design' }));
    expect(screen.queryByText('design')).toBeNull();
    const input = screen.getByLabelText('Tags');
    expect(document.getElementById(input.getAttribute('aria-describedby')!)?.textContent).toBe('Enter adds.');
  });

  it('offers suggestions as a listbox, picked with the keyboard', () => {
    render(<Harness suggestions={['film', 'photography', 'react']} />);
    const input = screen.getByRole('combobox', { name: 'Tags' });
    fireEvent.change(input, { target: { value: 'ph' } });
    expect(input.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByRole('button', { name: 'Remove photography' })).toBeTruthy();
  });
});

describe('Toolbar', () => {
  it('is a toolbar with one tab stop, and arrow keys move between items', () => {
    render(
      <Toolbar aria-label="Formatting">
        <ToolbarGroup>
          <ToggleButton label="Bold">B</ToggleButton>
          <ToggleButton label="Italic">I</ToggleButton>
          <ToggleButton label="Code">C</ToggleButton>
        </ToolbarGroup>
      </Toolbar>,
    );
    const toolbar = screen.getByRole('toolbar', { name: 'Formatting' });
    const [bold, italic, code] = screen.getAllByRole('button');
    expect(bold.getAttribute('tabindex')).toBe('0');
    expect(italic.getAttribute('tabindex')).toBe('-1');
    bold.focus();
    fireEvent.keyDown(toolbar, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(italic);
    fireEvent.keyDown(toolbar, { key: 'End' });
    expect(document.activeElement).toBe(code);
    fireEvent.keyDown(toolbar, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(bold);
    expect(bold.getAttribute('tabindex')).toBe('0');
    expect(code.getAttribute('tabindex')).toBe('-1');
  });

  it('ToggleButton sets aria-pressed and is named by its label', () => {
    const onChange = vi.fn();
    render(
      <ToggleButton label="Bold" onPressedChange={onChange}>
        B
      </ToggleButton>,
    );
    const button = screen.getByRole('button', { name: 'Bold' });
    fireEvent.click(button);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('BulkActionBar shows only with a selection', () => {
    const { rerender } = render(<BulkActionBar count={0} onClear={() => {}} />);
    expect(screen.queryByRole('toolbar')).toBeNull();
    rerender(<BulkActionBar count={3} onClear={() => {}} />);
    expect(screen.getByRole('toolbar', { name: 'Selection' }).textContent).toContain('3 selected');
  });
});

describe('Kbd', () => {
  it('renders a key, and a combination as nested keys', () => {
    const { container } = render(
      <>
        <Kbd>J</Kbd>
        <Kbd keys={['Shift', 'K']} />
      </>,
    );
    expect(container.querySelectorAll('kbd')).toHaveLength(4);
    expect(container.textContent).toContain('Shift + K');
  });
});

describe('useHotkeys', () => {
  it('fires on its key, respects Shift, and ignores typing in fields', () => {
    const next = vi.fn();
    const shifted = vi.fn();
    const bracket = vi.fn();
    renderHook(() => useHotkeys({ j: next, 'shift+k': shifted, '[': bracket, Escape: next }));
    fireEvent.keyDown(window, { key: 'j' });
    expect(next).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(window, { key: 'J', shiftKey: true });
    expect(next).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(window, { key: 'K', shiftKey: true });
    expect(shifted).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(window, { key: '[' });
    expect(bracket).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(window, { key: 'j', metaKey: true });
    expect(next).toHaveBeenCalledTimes(1);
    const input = document.createElement('input');
    document.body.appendChild(input);
    fireEvent.keyDown(input, { key: 'j' });
    expect(next).toHaveBeenCalledTimes(1);
    input.remove();
  });
});

describe('mode', () => {
  it('useMode applies data-jr-mode and remembers it', () => {
    const { result } = renderHook(() => useMode());
    expect(document.documentElement.getAttribute('data-jr-mode')).toBe('dark');
    act(() => result.current.setMode('light'));
    expect(result.current.mode).toBe('light');
    expect(document.documentElement.getAttribute('data-jr-mode')).toBe('light');
    expect(localStorage.getItem('jr-mode')).toBe('"light"');
  });

  it('modeScript applies a stored mode', () => {
    localStorage.setItem('jr-mode', '"auto"');
    document.documentElement.removeAttribute('data-jr-mode');
    new Function(modeScript)();
    expect(document.documentElement.getAttribute('data-jr-mode')).toBe('auto');
  });

  it('useLocalPreference shares one value between hooks', () => {
    const a = renderHook(() => useLocalPreference('spool-density', 'medium'));
    const b = renderHook(() => useLocalPreference('spool-density', 'medium'));
    expect(a.result.current[0]).toBe('medium');
    act(() => a.result.current[1]('large'));
    expect(b.result.current[0]).toBe('large');
  });
});
