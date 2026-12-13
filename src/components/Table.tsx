import {
  Fragment,
  forwardRef,
  useMemo,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type TableHTMLAttributes,
} from 'react';
import { cx } from '../utils';
import { Button } from './Button';
import { Checkbox } from './Checkbox';
import { EmptyState } from './EmptyState';
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon, ChevronRightIcon } from './Icon';
import { Spinner } from './Spinner';

export interface TableColumn {
  /** The key in each row that holds this column's cell. */
  key: string;
  /** The column's heading, in quiet spaced capitals. A string also labels the cell when rows stack on phones. */
  header: ReactNode;
  /** Right-aligned, with tabular figures so digits line up: prices, counts, durations. */
  numeric?: boolean;
  /** A fixed width, e.g. `120` or `"20%"`. */
  width?: number | string;
  /** The heading becomes a button that sorts by this column. */
  sortable?: boolean;
  /**
   * What to sort by when the table sorts itself (no `sort` prop): a number or string per row.
   * Default: the cell itself, when it's a number or string.
   */
  sortValue?: (row: TableRow) => string | number;
  /** One line, cut with an ellipsis; the full text shows on hover when the cell is a string. */
  truncate?: boolean;
}

export type TableRow = Record<string, ReactNode>;

export interface TableSort {
  key: string;
  direction: 'asc' | 'desc';
}

export interface TableRowOptions {
  /** Shown muted: an inactive account, a hidden post. */
  dimmed?: boolean;
  className?: string;
}

export interface TableProps extends Omit<TableHTMLAttributes<HTMLTableElement>, 'children'> {
  columns: TableColumn[];
  rows: TableRow[];
  /** A row field that's unique, or a function returning a unique key. */
  rowKey: string | ((row: TableRow, index: number) => string);
  /** Names the table, above it, as a Label. Strongly recommended: screen readers announce it. */
  caption?: ReactNode;
  /** A totals row, keyed like the rows, under a dotted rule. */
  footer?: TableRow;

  /**
   * The current sort, controlled: you sort `rows` yourself in `onSortChange`. Leave it out
   * and the table sorts itself, starting from `defaultSort`.
   */
  sort?: TableSort;
  /** Starting sort when the table sorts itself. */
  defaultSort?: TableSort;
  /** Called when a sortable heading is clicked. */
  onSortChange?: (sort: TableSort) => void;

  /** Adds a checkbox per row and a select-all checkbox in the header. */
  selectable?: boolean;
  /** Keys of the selected rows, controlled. */
  selectedKeys?: string[];
  /** Called with the new list of selected keys. */
  onSelectionChange?: (keys: string[]) => void;
  /** Names a row for its checkbox and disclosure ("Select Shirt"). Default: the first column's text. */
  rowLabel?: (row: TableRow) => string;

  /** Child rows shown under a row when it's expanded: subcategories under a category. */
  getChildren?: (row: TableRow) => TableRow[] | undefined;
  /** Rows expanded at first, by key. */
  defaultExpandedKeys?: string[];

  /** Per-row options: dimmed, an extra class. */
  getRowProps?: (row: TableRow) => TableRowOptions;
  /**
   * Makes rows clickable (opening a transaction). Clicks on buttons, links and inputs inside
   * the row are left alone. Mouse only: also put a real link or button in the row for keyboards.
   */
  onRowClick?: (row: TableRow) => void;
  /** Buttons at the end of each row: Edit, Delete. The column's heading is hidden ("Actions"). */
  rowActions?: (row: TableRow) => ReactNode;

  /** The first column stays put while the rest scroll sideways: a wide coverage grid. */
  stickyFirstColumn?: boolean;
  /** At phone width (600px and below), each row becomes a stacked block, cells labelled by their headings. */
  stackOnPhone?: boolean;
  /** Shown in place of rows when there are none. Default: "None found." */
  empty?: ReactNode;
  /** Rows are on their way: shows a Spinner in place of them and marks the table busy. */
  loading?: boolean;
  /** Shows only this many rows, with a "Show all" button for the rest. */
  maxRows?: number;
}

const INTERACTIVE = 'a, button, input, select, textarea, label, [role="checkbox"], [role="button"]';

function compare(a: string | number | undefined, b: string | number | undefined) {
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * A real data table, ruled in the system's dotted line: headings in quiet capitals, rows
 * divided by `line-soft`, numbers right-aligned in tabular figures. Scrolls sideways inside
 * its own box on narrow screens, never the page.
 *
 * Everything beyond that is opt-in: sortable columns, row selection with select-all,
 * expandable child rows, row actions, clickable and dimmed rows, a sticky first column,
 * stacking on phones, empty and loading states, and a "Show all" cap. Set
 * `data-jr-density="compact"` around it for dense tables.
 *
 * @example
 * <Table caption="Your order" rowKey="item"
 *   columns={[{ key: 'item', header: 'Item' }, { key: 'qty', header: 'Qty', numeric: true }, { key: 'price', header: 'Price', numeric: true }]}
 *   rows={[{ item: 'Photo print, 8×10', qty: 1, price: '$40.00' }]}
 *   footer={{ item: 'Total', price: '$40.00' }} />
 */
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  {
    columns,
    rows,
    rowKey,
    caption,
    footer,
    sort: sortProp,
    defaultSort,
    onSortChange,
    selectable,
    selectedKeys,
    onSelectionChange,
    rowLabel,
    getChildren,
    defaultExpandedKeys,
    getRowProps,
    onRowClick,
    rowActions,
    stickyFirstColumn,
    stackOnPhone,
    empty,
    loading,
    maxRows,
    className,
    ...rest
  },
  ref,
) {
  const keyOf = (row: TableRow, i: number) => (typeof rowKey === 'function' ? rowKey(row, i) : String(row[rowKey]));
  const labelOf = (row: TableRow) => {
    if (rowLabel) return rowLabel(row);
    const first = row[columns[0]?.key];
    return typeof first === 'string' || typeof first === 'number' ? String(first) : 'row';
  };

  // Sorting: controlled through `sort`, or the table's own state
  const [ownSort, setOwnSort] = useState<TableSort | undefined>(defaultSort);
  const sort = sortProp ?? ownSort;
  const sortedRows = useMemo(() => {
    if (sortProp || !ownSort) return rows;
    const column = columns.find((c) => c.key === ownSort.key);
    if (!column) return rows;
    const valueOf = (row: TableRow) => {
      if (column.sortValue) return column.sortValue(row);
      const v = row[column.key];
      return typeof v === 'number' || typeof v === 'string' ? v : undefined;
    };
    const sorted = [...rows].sort((a, b) => compare(valueOf(a), valueOf(b)));
    return ownSort.direction === 'desc' ? sorted.reverse() : sorted;
  }, [rows, columns, sortProp, ownSort]);
  const changeSort = (key: string) => {
    const next: TableSort = sort?.key === key && sort.direction === 'asc' ? { key, direction: 'desc' } : { key, direction: 'asc' };
    if (!sortProp) setOwnSort(next);
    onSortChange?.(next);
  };

  // "Show all" cap
  const [showAll, setShowAll] = useState(false);
  const capped = maxRows != null && !showAll && sortedRows.length > maxRows;
  const visibleRows = capped ? sortedRows.slice(0, maxRows) : sortedRows;

  // Selection, over the top-level rows
  const allKeys = sortedRows.map(keyOf);
  const selected = new Set(selectedKeys ?? []);
  const selectedCount = allKeys.filter((k) => selected.has(k)).length;
  const allState = selectedCount === 0 ? false : selectedCount === allKeys.length ? true : ('indeterminate' as const);
  const toggleRow = (key: string, on: boolean) => {
    const next = new Set(selected);
    if (on) next.add(key);
    else next.delete(key);
    onSelectionChange?.([...next]);
  };
  const toggleAll = (on: boolean) => {
    const next = new Set(selected);
    allKeys.forEach((k) => (on ? next.add(k) : next.delete(k)));
    onSelectionChange?.([...next]);
  };

  // Expansion
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpandedKeys ?? []));
  const toggleExpanded = (key: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const span = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0);
  const headerText = (c: TableColumn) => (typeof c.header === 'string' ? c.header : undefined);
  const cellClass = (c: TableColumn, ci: number) =>
    cx('jr-table-cell', c.numeric && 'jr-table-cell--numeric', ci === 0 && stickyFirstColumn && 'jr-table-cell--sticky');
  const cellContent = (c: TableColumn, value: ReactNode) =>
    c.truncate ? (
      <span className="jr-cell-truncate" title={typeof value === 'string' ? value : undefined}>
        {value}
      </span>
    ) : (
      value
    );

  const onRowMouseClick = (row: TableRow) => (e: MouseEvent<HTMLTableRowElement>) => {
    if ((e.target as Element).closest(INTERACTIVE)) return;
    onRowClick?.(row);
  };

  const renderRow = (row: TableRow, key: string, depth: number, hasChildren: boolean) => {
    const opts = getRowProps?.(row) ?? {};
    const isExpanded = expanded.has(key);
    const isSelected = selected.has(key);
    const label = labelOf(row);
    return (
      <tr
        key={key}
        className={cx(
          'jr-table-row',
          depth > 0 && 'jr-table-row--child',
          opts.dimmed && 'jr-table-row--dimmed',
          isSelected && 'is-selected',
          onRowClick && 'jr-table-row--clickable',
          opts.className,
        )}
        onClick={onRowClick ? onRowMouseClick(row) : undefined}
      >
        {selectable && (
          <td className="jr-table-cell jr-table-select" data-label="Select">
            {depth === 0 && (
              <Checkbox
                label={<span className="jr-visually-hidden">Select {label}</span>}
                checked={isSelected}
                onCheckedChange={(v) => toggleRow(key, v === true)}
              />
            )}
          </td>
        )}
        {columns.map((c, ci) => {
          const content = cellContent(c, row[c.key]);
          if (ci > 0) {
            return (
              <td key={c.key} className={cellClass(c, ci)} data-label={headerText(c)}>
                {content}
              </td>
            );
          }
          return (
            <th key={c.key} scope="row" className={cx(cellClass(c, ci), 'jr-table-rowhead')} data-label={headerText(c)}>
              <span className="jr-table-first" style={{ '--jr-table-depth': depth } as CSSProperties}>
                {getChildren &&
                  (hasChildren ? (
                    <button
                      type="button"
                      className="jr-table-disclosure"
                      aria-expanded={isExpanded}
                      aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${label}`}
                      onClick={() => toggleExpanded(key)}
                    >
                      {isExpanded ? <ChevronDownIcon size="sm" /> : <ChevronRightIcon size="sm" />}
                    </button>
                  ) : (
                    <span className="jr-table-disclosure-space" aria-hidden="true" />
                  ))}
                <span className="jr-table-first-content">{content}</span>
              </span>
            </th>
          );
        })}
        {rowActions && (
          <td className="jr-table-cell jr-table-actions" data-label="Actions">
            {rowActions(row)}
          </td>
        )}
      </tr>
    );
  };

  const body: ReactNode[] = [];
  visibleRows.forEach((row, i) => {
    const key = keyOf(row, i);
    const children = getChildren?.(row);
    const hasChildren = !!children && children.length > 0;
    body.push(renderRow(row, key, 0, hasChildren));
    if (hasChildren && expanded.has(key)) {
      children!.forEach((child, ci) => body.push(renderRow(child, `${key}/${keyOf(child, ci)}`, 1, false)));
    }
  });

  return (
    <div className={cx('jr-table-scroll', stickyFirstColumn && 'jr-table-scroll--sticky', selectable && 'jr-table-scroll--selectable')}>
      <table {...rest} ref={ref} aria-busy={loading || undefined} className={cx('jr-table', stackOnPhone && 'jr-table--stack', className)}>
        {caption != null && <caption className="jr-table-caption jr-label">{caption}</caption>}
        <colgroup>
          {selectable && <col className="jr-table-col-select" />}
          {columns.map((c) => (
            <col key={c.key} style={c.width != null ? { width: c.width } : undefined} />
          ))}
          {rowActions && <col />}
        </colgroup>
        <thead>
          <tr>
            {selectable && (
              <th scope="col" className="jr-table-cell jr-table-head jr-table-select">
                <Checkbox
                  label={<span className="jr-visually-hidden">Select all rows</span>}
                  checked={allState}
                  disabled={allKeys.length === 0}
                  onCheckedChange={(v) => toggleAll(v === true)}
                />
              </th>
            )}
            {columns.map((c, ci) => {
              const active = sort?.key === c.key;
              const ariaSort = c.sortable ? (active ? (sort!.direction === 'asc' ? 'ascending' : 'descending') : 'none') : undefined;
              return (
                <th key={c.key} scope="col" aria-sort={ariaSort} className={cx(cellClass(c, ci), 'jr-table-head')}>
                  {c.sortable ? (
                    <button type="button" className={cx('jr-table-sort', active && 'is-active')} onClick={() => changeSort(c.key)}>
                      {c.header}
                      <span className="jr-table-sort-icon" aria-hidden="true">
                        {active && sort!.direction === 'desc' ? <ArrowDownIcon size="sm" /> : <ArrowUpIcon size="sm" />}
                      </span>
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
            {rowActions && (
              <th scope="col" className="jr-table-cell jr-table-head jr-table-actions">
                <span className="jr-visually-hidden">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr className="jr-table-row jr-table-row--status">
              <td className="jr-table-cell" colSpan={span}>
                <Spinner label="Loading" showLabel />
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr className="jr-table-row jr-table-row--status">
              <td className="jr-table-cell" colSpan={span}>
                {empty ?? <EmptyState inline title="None found." />}
              </td>
            </tr>
          ) : (
            body.map((r, i) => <Fragment key={i}>{r}</Fragment>)
          )}
          {!loading && maxRows != null && sortedRows.length > maxRows && (
            <tr className="jr-table-row jr-table-row--status">
              <td className="jr-table-cell" colSpan={span}>
                <Button size="small" onClick={() => setShowAll((s) => !s)} aria-expanded={!capped}>
                  {capped ? `Show all ${sortedRows.length}` : 'Show fewer'}
                </Button>
              </td>
            </tr>
          )}
        </tbody>
        {footer && !loading && rows.length > 0 && (
          <tfoot>
            <tr className="jr-table-foot">
              {selectable && <td className="jr-table-cell jr-table-select" />}
              {columns.map((c, ci) =>
                ci === 0 ? (
                  <th key={c.key} scope="row" className={cellClass(c, ci)} data-label={headerText(c)}>
                    {footer[c.key]}
                  </th>
                ) : (
                  <td key={c.key} className={cellClass(c, ci)} data-label={headerText(c)}>
                    {footer[c.key]}
                  </td>
                ),
              )}
              {rowActions && <td className="jr-table-cell jr-table-actions" />}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
});
