import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  EmptyState,
  Grid3Icon,
  Grid4Icon,
  IconButton,
  Image,
  Pagination,
  PlusIcon,
  RadioGroup,
  Select,
  Table,
  TextField,
  TrashIcon,
} from './index';

afterEach(cleanup);

// Radix measures with ResizeObserver and uses pointer capture, neither of which jsdom has
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => {};

describe('Button', () => {
  it('takes a small size, a danger tone, and decorative icons', () => {
    render(
      <Button size="small" tone="danger" icon={<TrashIcon />}>
        Delete post
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Delete post' });
    expect(button.className).toContain('jr-button--small');
    expect(button.className).toContain('jr-button--danger');
    expect(button.querySelector('.jr-button-icon')?.getAttribute('aria-hidden')).toBe('true');
  });
});

describe('IconButton', () => {
  it('wraps itself in a tooltip by default, and not when told', () => {
    render(
      <>
        <IconButton label="Add one more">
          <PlusIcon />
        </IconButton>
        <IconButton label="Close" tooltip={false}>
          <PlusIcon />
        </IconButton>
      </>,
    );
    // A Radix tooltip trigger carries data-state; a bare button doesn't
    expect(screen.getByRole('button', { name: 'Add one more' }).getAttribute('data-state')).toBe('closed');
    expect(screen.getByRole('button', { name: 'Close' }).hasAttribute('data-state')).toBe(false);
  });
});

describe('TextField', () => {
  it('puts a prefix and suffix inside the outline', () => {
    const { container } = render(<TextField label="Rate" prefix="$" suffix="%" />);
    const box = container.querySelector('.jr-field-box')!;
    expect(box.textContent).toContain('$');
    expect(box.textContent).toContain('%');
    expect(within(box as HTMLElement).getByLabelText('Rate')).toBeTruthy();
  });

  it('search: the clear button empties an uncontrolled field and calls onClear', () => {
    const onClear = vi.fn();
    render(<TextField label="Search" type="search" defaultValue="mia" onClear={onClear} />);
    const input = screen.getByLabelText('Search') as HTMLInputElement;
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(input.value).toBe('');
    expect(onClear).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  it('password: the reveal toggle switches the type and reports its state', () => {
    render(<TextField label="Password" type="password" />);
    const input = screen.getByLabelText('Password') as HTMLInputElement;
    const toggle = screen.getByRole('button', { name: 'Show password' });
    expect(input.type).toBe('password');
    fireEvent.click(toggle);
    expect(input.type).toBe('text');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
  });

  it('shows a character count tied to the field', () => {
    render(<TextField label="Title" maxLength={300} showCount defaultValue="Miami" />);
    const input = screen.getByLabelText('Title');
    fireEvent.change(input, { target: { value: 'Miami Vice' } });
    const count = document.getElementById(input.getAttribute('aria-describedby')!.split(' ').at(-1)!)!;
    expect(count.textContent).toBe('10 / 300');
  });

  it('singleLine: Enter is blocked and line breaks become spaces', () => {
    const onChange = vi.fn();
    render(<TextField label="Title" multiline singleLine onChange={onChange} />);
    const area = screen.getByLabelText('Title') as HTMLTextAreaElement;
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    area.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    fireEvent.change(area, { target: { value: 'Miami\nVice' } });
    expect(area.value).toBe('Miami Vice');
    expect(onChange).toHaveBeenCalled();
  });
});

describe('Select', () => {
  it('renders labelled option groups', () => {
    render(
      <Select
        label="Category"
        defaultOpen
        options={[
          { group: 'Food', options: [{ value: 'groceries', label: 'Groceries' }, { value: 'dining', label: 'Dining' }] },
          { group: 'Travel', options: [{ value: 'flights', label: 'Flights' }] },
        ]}
      />,
    );
    expect(screen.getAllByRole('group')).toHaveLength(2);
    expect(screen.getByText('Travel')).toBeTruthy();
    expect(screen.getByRole('option', { name: 'Flights' })).toBeTruthy();
  });
});

describe('RadioGroup', () => {
  it('iconOnly segments are named by their labels', () => {
    render(
      <RadioGroup
        label="Density"
        variant="segmented"
        iconOnly
        defaultValue="3"
        options={[
          { value: '3', label: 'Medium tiles', icon: <Grid3Icon /> },
          { value: '4', label: 'Small tiles', icon: <Grid4Icon /> },
        ]}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Small tiles' })).toBeTruthy();
    expect(screen.queryByText('Small tiles')).toBeNull();
  });
});

describe('Checkbox', () => {
  it('shows details only while checked', () => {
    render(<Checkbox label="Schedule for later" details={<p>Date field</p>} />);
    expect(screen.queryByText('Date field')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox'));
    expect(screen.getByText('Date field')).toBeTruthy();
    expect(screen.getByRole('checkbox').getAttribute('aria-controls')).toBeTruthy();
  });
});

describe('Badge, EmptyState, Pagination, Dialog, Image', () => {
  it('Badge count is tabular and boxed', () => {
    render(<Badge variant="count">{3}</Badge>);
    expect(screen.getByText('3').className).toContain('jr-badge--count');
  });

  it('EmptyState inline is one sentence, no heading', () => {
    render(<EmptyState inline title="None found." />);
    expect(screen.getByText('None found.').tagName).toBe('P');
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('Pagination compact says where you are and disables the ends', () => {
    render(<Pagination variant="compact" page={1} pageCount={12} onPageChange={() => {}} />);
    expect(screen.getByText('Page 1 of 12')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Previous page' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('Dialog bare is still a named dialog with a close button', () => {
    render(
      <Dialog variant="bare" defaultOpen title="Photo 12 of 36">
        <img src="data:," alt="A parking garage at night" />
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Photo 12 of 36' });
    expect(dialog.className).toContain('jr-dialog-bare');
    expect(within(dialog).getByRole('button', { name: 'Close' })).toBeTruthy();
  });

  it('Image shows a placeholder colour, a low-res copy and an overlay', () => {
    const { container } = render(
      <Image src="/full.jpg" lowSrc="/thumb.jpg" placeholder="rgb(40, 30, 20)" overlay={<span>★</span>} alt="Roll 12, frame 4" />,
    );
    const frame = container.querySelector('.jr-image-frame') as HTMLElement;
    expect(frame.style.background).toContain('rgb(40, 30, 20)');
    expect(container.querySelector('.jr-image-low')?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('.jr-image-overlay')?.textContent).toBe('★');
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });
});

const columns = [
  { key: 'merchant', header: 'Merchant', sortable: true },
  { key: 'amount', header: 'Amount', numeric: true, sortable: true, sortValue: (r: Record<string, unknown>) => Number(String(r.amount).replace(/[$,]/g, '')) },
];
const rows = [
  { id: 'a', merchant: 'Trader Joe’s', amount: '$42.10' },
  { id: 'b', merchant: 'Amtrak', amount: '$118.00' },
  { id: 'c', merchant: 'Blue Bottle', amount: '$6.50' },
];

describe('Table', () => {
  it('sorts itself by a sortable column and reports it with aria-sort', () => {
    render(<Table caption="Transactions" rowKey="id" columns={columns} rows={rows} />);
    const amount = screen.getByRole('columnheader', { name: /Amount/ });
    expect(amount.getAttribute('aria-sort')).toBe('none');
    fireEvent.click(within(amount).getByRole('button'));
    expect(amount.getAttribute('aria-sort')).toBe('ascending');
    const first = () => screen.getAllByRole('rowheader')[0].textContent;
    expect(first()).toBe('Blue Bottle');
    fireEvent.click(within(amount).getByRole('button'));
    expect(amount.getAttribute('aria-sort')).toBe('descending');
    expect(first()).toBe('Amtrak');
  });

  it('selects rows, with an indeterminate select-all', () => {
    function Selectable() {
      const [keys, setKeys] = useState<string[]>([]);
      return <Table caption="Transactions" rowKey="id" columns={columns} rows={rows} selectable selectedKeys={keys} onSelectionChange={setKeys} />;
    }
    render(<Selectable />);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select Amtrak' }));
    expect(screen.getByRole('checkbox', { name: 'Select all rows' }).getAttribute('aria-checked')).toBe('mixed');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(screen.getByRole('checkbox', { name: 'Select Blue Bottle' }).getAttribute('aria-checked')).toBe('true');
  });

  it('expands a row to show its children', () => {
    render(
      <Table
        caption="Spending"
        rowKey="id"
        columns={[{ key: 'category', header: 'Category' }, { key: 'total', header: 'Total', numeric: true }]}
        rows={[{ id: 'food', category: 'Food', total: '$320' }]}
        getChildren={() => [{ id: 'dining', category: 'Dining', total: '$120' }]}
      />,
    );
    const toggle = screen.getByRole('button', { name: 'Expand Food' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('Dining')).toBeNull();
    fireEvent.click(toggle);
    expect(screen.getByText('Dining')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Collapse Food' }).getAttribute('aria-expanded')).toBe('true');
  });

  it('row actions get a hidden "Actions" heading; row clicks skip the buttons', () => {
    const onRowClick = vi.fn();
    const onDelete = vi.fn();
    render(
      <Table
        caption="Posts"
        rowKey="id"
        columns={columns}
        rows={rows}
        onRowClick={onRowClick}
        rowActions={() => (
          <Button size="small" onClick={onDelete}>
            Delete
          </Button>
        )}
      />,
    );
    expect(screen.getByRole('columnheader', { name: 'Actions' })).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0]);
    expect(onDelete).toHaveBeenCalled();
    expect(onRowClick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Amtrak'));
    expect(onRowClick).toHaveBeenCalledWith(rows[1]);
  });

  it('shows empty, loading and "Show all" states', () => {
    const { rerender } = render(<Table caption="Posts" rowKey="id" columns={columns} rows={[]} />);
    expect(screen.getByText('None found.')).toBeTruthy();
    rerender(<Table caption="Posts" rowKey="id" columns={columns} rows={[]} loading />);
    expect(screen.getByRole('status')).toBeTruthy();
    expect(screen.getByRole('table').getAttribute('aria-busy')).toBe('true');
    rerender(<Table caption="Posts" rowKey="id" columns={columns} rows={rows} maxRows={2} />);
    expect(screen.getAllByRole('rowheader')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Show all 3' }));
    expect(screen.getAllByRole('rowheader')).toHaveLength(3);
  });

  it('labels cells by their headings for stacking on phones', () => {
    const { container } = render(<Table caption="Posts" rowKey="id" columns={columns} rows={rows} stackOnPhone />);
    expect(container.querySelector('table')!.className).toContain('jr-table--stack');
    expect(container.querySelector('td')!.getAttribute('data-label')).toBe('Amount');
  });
});
