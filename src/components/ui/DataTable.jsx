import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { cn } from '../../utils/formatters';
import { EmptyState } from './EmptyState';

export function DataTable({
  columns,
  data,
  keyField = 'id',
  selectedKey = null,
  onRowClick = null,
  pageSize = 7,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your filters or search query.',
  loading = false,
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [page, setPage] = useState(1);

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;
    const col = columns.find((c) => c.key === sortConfig.key);
    return [...data].sort((a, b) => {
      const aVal = col?.sortValue ? col.sortValue(a) : a[sortConfig.key];
      const bVal = col?.sortValue ? col.sortValue(b) : b[sortConfig.key];
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return sortConfig.direction === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [data, sortConfig, columns]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, safePage, pageSize]);

  const toggleSort = (key) => {
    setPage(1);
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      return { key: null, direction: 'asc' };
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-[#E8E4DC] p-6 space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-[#F5F3EF] animate-pulse" />
        ))}
      </div>
    );
  }

  if (!sortedData.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E8E4DC] overflow-hidden shadow-[0_1px_2px_rgba(23,23,43,0.03)]">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EFECE6]">
              {columns.map((col) => {
                const isSorted = sortConfig.key === col.key;
                return (
                  <th
                    key={col.key}
                    onClick={col.sortable ? () => toggleSort(col.key) : undefined}
                    className={cn(
                      'px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76798C] whitespace-nowrap select-none',
                      col.sortable && 'cursor-pointer hover:text-[#17172B]',
                      col.align === 'right' && 'text-right',
                      col.headerClassName
                    )}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {col.sortable && (
                        <span className="text-[#A4A7B7]">
                          {isSorted ? (
                            sortConfig.direction === 'asc' ? (
                              <ArrowUp className="w-3 h-3 text-[#17172B]" />
                            ) : (
                              <ArrowDown className="w-3 h-3 text-[#17172B]" />
                            )
                          ) : (
                            <ArrowUpDown className="w-3 h-3 opacity-60" />
                          )}
                        </span>
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1EFE9]">
            {paginatedRows.map((row) => {
              const rowKey = row[keyField];
              const isSelected = selectedKey != null && selectedKey === rowKey;
              return (
                <tr
                  key={rowKey}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'transition-colors duration-150',
                    onRowClick && 'cursor-pointer',
                    isSelected
                      ? 'bg-[#EAF3FB]'
                      : 'hover:bg-[#FAF9F6]'
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-5 py-3.5 text-[13.5px] text-[#17172B] align-middle',
                        col.align === 'right' && 'text-right',
                        col.cellClassName
                      )}
                    >
                      {col.render ? col.render(row, isSelected) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-[#EFECE6] bg-[#FAF9F6]/70">
          <div className="text-[12.5px] text-[#646778] tabular-nums">
            Showing <span className="font-semibold text-[#17172B]">{(safePage - 1) * pageSize + 1}</span>
            –<span className="font-semibold text-[#17172B]">{Math.min(safePage * pageSize, sortedData.length)}</span> of{' '}
            <span className="font-semibold text-[#17172B]">{sortedData.length}</span> records
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 rounded-full border border-[#DEDAD0] bg-white flex items-center justify-center text-[#4A4D5E] hover:bg-[#F5F3EF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-[12.5px] font-semibold text-[#17172B] tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 rounded-full border border-[#DEDAD0] bg-white flex items-center justify-center text-[#4A4D5E] hover:bg-[#F5F3EF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
