import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

export default function Table({
  columns = [],
  data = [],
  keyField = '_id',
  sortBy,
  sortOrder,
  onSort,
  onRowClick,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filters.',
  stickyFirstCol = true,
}) {
  if (!data || data.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <p className="text-sm font-semibold text-slate-800">{emptyTitle}</p>
        <p className="mt-1 text-sm text-slate-500">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="mb-scrollbar overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur-xs">
            <tr>
              {columns.map((col, idx) => {
                const isSorted = sortBy && col.sortKey === sortBy;
                const stickyCls =
                  stickyFirstCol && idx === 0
                    ? 'sticky left-0 z-20 bg-slate-50/95 shadow-[1px_0_0_0_#e2e8f0]'
                    : '';
                return (
                  <th
                    key={col.key}
                    scope="col"
                    className={`whitespace-nowrap px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600 ${stickyCls} ${
                      col.align === 'right' ? 'text-right' : ''
                    } ${col.headerClassName || ''}`}
                  >
                    {col.sortable && onSort ? (
                      <button
                        type="button"
                        onClick={() => onSort(col.sortKey)}
                        className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-slate-950"
                      >
                        {col.label}
                        {isSorted ? (
                          sortOrder === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-blue-600" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-blue-600" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {data.map((row, rIdx) => (
              <tr
                key={row[keyField] || rIdx}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors ${
                  onRowClick ? 'cursor-pointer hover:bg-blue-50/40' : 'hover:bg-slate-50/60'
                }`}
              >
                {columns.map((col, idx) => {
                  const stickyCls =
                    stickyFirstCol && idx === 0
                      ? 'sticky left-0 z-10 bg-white shadow-[1px_0_0_0_#f1f5f9]'
                      : '';
                  return (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 text-slate-700 ${stickyCls} ${
                        col.align === 'right' ? 'text-right' : ''
                      } ${col.cellClassName || ''}`}
                    >
                      {col.render ? col.render(row) : row[col.key] ?? '—'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
