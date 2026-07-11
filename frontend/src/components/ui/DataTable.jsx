import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import Spinner from './Spinner';
import EmptyState from './EmptyState';
import { Inbox } from 'lucide-react';

export default function DataTable({
  columns,
  data,
  loading = false,
  emptyTitle = 'Sin datos',
  emptyMessage = 'No hay registros para mostrar.',
  onRowClick,
  sortable = false,
  sortBy,
  sortDir,
  onSort,
}) {
  if (loading) {
    return (
      <div className="py-20">
        <Spinner size={36} />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return <EmptyState icon={Inbox} title={emptyTitle} message={emptyMessage} />;
  }

  const handleSort = (col) => {
    if (!sortable || !onSort || !col.sortable) return;
    if (sortBy === col.key) {
      onSort(col.key, sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      onSort(col.key, 'asc');
    }
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-100 bg-gray-50/50">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap ${
                  col.className || ''
                } ${sortable && col.sortable ? 'cursor-pointer select-none hover:bg-gray-100' : ''}`}
                onClick={() => handleSort(col)}
                style={col.width ? { width: col.width } : undefined}
              >
                <span className="inline-flex items-center gap-1">
                  {col.label}
                  {sortable && col.sortable && sortBy === col.key && (
                    sortDir === 'asc' ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />
                  )}
                  {sortable && col.sortable && sortBy !== col.key && (
                    <ArrowUpDown className="w-3 h-3 text-gray-300" />
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {data.map((row, i) => (
            <tr
              key={row.id || i}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`transition-colors ${onRowClick ? 'cursor-pointer hover:bg-blue-50/30' : 'hover:bg-gray-50/50'}`}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 text-sm text-gray-700 ${col.className || ''}`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
