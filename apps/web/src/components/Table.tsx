import { type ReactNode } from 'react';
import { Loader2, Inbox } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface Column<Row> {
  /** Stable key for the column. */
  key: string;
  header: ReactNode;
  /** Cell renderer. Receives the row. */
  render: (row: Row) => ReactNode;
  align?: 'left' | 'right' | 'center';
  className?: string;
}

export interface TableProps<Row> {
  columns: Array<Column<Row>>;
  rows: Row[];
  /** Unique key per row. */
  rowKey: (row: Row) => string;
  loading?: boolean;
  /** Designed empty state — never fake/mock rows (PLan.MD §11 rule 7). */
  emptyState?: ReactNode;
  onRowClick?: (row: Row) => void;
}

const alignMap = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
} as const;

/**
 * Table — typed, generic data table primitive. Built once and reused for order
 * history, stock movements, audit log, etc. For very large lists (PLan.MD §16)
 * a virtualized variant wraps this later.
 */
export function Table<Row>({
  columns,
  rows,
  rowKey,
  loading = false,
  emptyState,
  onRowClick,
}: TableProps<Row>) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-espresso-500">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
        <span className="text-sm">Loading…</span>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-12 text-espresso-400">
        <Inbox className="h-8 w-8" aria-hidden />
        {emptyState ?? <span className="text-sm">Nothing here yet.</span>}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-espresso-100">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-espresso-100 bg-cream-100">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  'px-4 py-3 font-semibold text-espresso-600',
                  alignMap[col.align ?? 'left'],
                  col.className,
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                'border-b border-espresso-50 last:border-0',
                onRowClick && 'cursor-pointer hover:bg-cream-100',
              )}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn('px-4 py-3 text-espresso-800', alignMap[col.align ?? 'left'])}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
