import { forwardRef, type ReactNode, type TableHTMLAttributes } from 'react';
import { cx } from '../utils';

export interface TableColumn {
  /** The key in each row that holds this column's cell. */
  key: string;
  /** The column's heading, in quiet spaced capitals. */
  header: ReactNode;
  /** Right-aligned, with tabular figures so digits line up: prices, counts, durations. */
  numeric?: boolean;
  /** A fixed width, e.g. `120` or `"20%"`. */
  width?: number | string;
}

export type TableRow = Record<string, ReactNode>;

export interface TableProps extends Omit<TableHTMLAttributes<HTMLTableElement>, 'children'> {
  columns: TableColumn[];
  rows: TableRow[];
  /** A row field that's unique, or a function returning a unique key. */
  rowKey: string | ((row: TableRow, index: number) => string);
  /** Names the table, above it, as a Label. Strongly recommended: screen readers announce it. */
  caption?: ReactNode;
  /** A totals row, keyed like the rows, under a dotted rule. */
  footer?: TableRow;
}

/**
 * A real data table, ruled in the system's dotted line: headings in quiet capitals, rows
 * divided by `line-soft`, numbers right-aligned in tabular figures. Scrolls sideways inside
 * its own box on narrow screens, never the page.
 *
 * @example
 * <Table caption="Your order" rowKey="item"
 *   columns={[{ key: 'item', header: 'Item' }, { key: 'qty', header: 'Qty', numeric: true }, { key: 'price', header: 'Price', numeric: true }]}
 *   rows={[{ item: 'Photo print, 8×10', qty: 1, price: '$40.00' }]}
 *   footer={{ item: 'Total', price: '$40.00' }} />
 */
export const Table = forwardRef<HTMLTableElement, TableProps>(function Table(
  { columns, rows, rowKey, caption, footer, className, ...rest },
  ref,
) {
  const keyOf = (row: TableRow, i: number) => (typeof rowKey === 'function' ? rowKey(row, i) : String(row[rowKey]));
  const cellClass = (c: TableColumn) => cx('jr-table-cell', c.numeric && 'jr-table-cell--numeric');

  return (
    <div className="jr-table-scroll">
      <table {...rest} ref={ref} className={cx('jr-table', className)}>
        {caption != null && <caption className="jr-table-caption jr-label">{caption}</caption>}
        <colgroup>
          {columns.map((c) => (
            <col key={c.key} style={c.width != null ? { width: c.width } : undefined} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cx(cellClass(c), 'jr-table-head')}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={keyOf(row, i)} className="jr-table-row">
              {columns.map((c, ci) =>
                ci === 0 ? (
                  <th key={c.key} scope="row" className={cx(cellClass(c), 'jr-table-rowhead')}>
                    {row[c.key]}
                  </th>
                ) : (
                  <td key={c.key} className={cellClass(c)}>
                    {row[c.key]}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
        {footer && (
          <tfoot>
            <tr className="jr-table-foot">
              {columns.map((c, ci) =>
                ci === 0 ? (
                  <th key={c.key} scope="row" className={cellClass(c)}>
                    {footer[c.key]}
                  </th>
                ) : (
                  <td key={c.key} className={cellClass(c)}>
                    {footer[c.key]}
                  </td>
                ),
              )}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
});
