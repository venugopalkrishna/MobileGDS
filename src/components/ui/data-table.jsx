import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';

export function DataTable({
  data = [],
  columns = [],
  rowKey = 'id',
  pageSize = 0,
  loading = false,
  emptyText = 'No records found',
  compact = false,
}) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => (c.key || c.dataIndex) === sortKey);
    const accessor = col?.dataIndex;
    if (!accessor) return data;

    return [...data].sort((a, b) => {
      const va = a?.[accessor];
      const vb = b?.[accessor];
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'number' && typeof vb === 'number') {
        return sortDir === 'asc' ? va - vb : vb - va;
      }
      return sortDir === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
  }, [data, columns, sortKey, sortDir]);

  const totalPages = pageSize > 0 ? Math.max(1, Math.ceil(sortedData.length / pageSize)) : 1;
  const safePage = Math.min(page, totalPages);

  const pagedData = useMemo(() => {
    if (!pageSize || pageSize <= 0) return sortedData;
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, pageSize, safePage]);

  const toggleSort = (col) => {
    if (!col.dataIndex && !col.sortable) return;
    const key = col.key || col.dataIndex;
    if (sortKey === key) {
      if (sortDir === 'asc') setSortDir('desc');
      else {
        setSortKey(null);
        setSortDir('asc');
      }
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  return (
    <div className="space-y-3">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((col, idx) => {
              const key = col.key || col.dataIndex || idx;
              const canSort = Boolean(col.dataIndex) && col.sortable !== false;
              const isSorted = sortKey === key;

              return (
                <TableHead key={key} className={compact ? 'h-9 px-3' : undefined}>
                  {canSort ? (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => toggleSort(col)}
                      className="-ml-2 h-7 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <span>{col.title}</span>
                      <ArrowUpDown
                        size={12}
                        className={isSorted ? 'text-brand-600' : 'text-slate-400'}
                      />
                    </Button>
                  ) : (
                    col.title
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>

        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-32 text-center text-slate-400">
                <div className="inline-flex items-center gap-2 text-xs font-medium">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
                  Loading records...
                </div>
              </TableCell>
            </TableRow>
          ) : pagedData.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-32 text-center text-slate-400">
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <Inbox size={24} className="text-slate-300" />
                  <span className="text-xs font-medium">{emptyText}</span>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            pagedData.map((row, rowIdx) => {
              const k = typeof rowKey === 'function' ? rowKey(row) : row?.[rowKey] ?? rowIdx;
              return (
                <TableRow key={k}>
                  {columns.map((col, colIdx) => {
                    const cellKey = col.key || col.dataIndex || colIdx;
                    const value = col.dataIndex ? row?.[col.dataIndex] : undefined;
                    return (
                      <TableCell key={cellKey} className={compact ? 'px-3 py-2.5' : undefined}>
                        {col.render ? col.render(value, row, rowIdx) : value ?? '-'}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>

      {pageSize > 0 && sortedData.length > pageSize && (
        <div className="flex items-center justify-between px-1 text-xs text-slate-500">
          <span>
            Showing {(safePage - 1) * pageSize + 1}-
            {Math.min(safePage * pageSize, sortedData.length)} of {sortedData.length}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="xs"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={14} />
              Prev
            </Button>
            <span className="px-2 font-semibold text-slate-700">
              {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="xs"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
