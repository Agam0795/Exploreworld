import { useState, useEffect } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { exportToExcel, exportToCSV } from '@/lib/export';
import EmptyState from './EmptyState';

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T, unknown>[];
  searchPlaceholder?: string;
  exportFilename?: string;
  loading?: boolean;
  onRowClick?: (row: T) => void;
  extraFilters?: React.ReactNode;
  pageSize?: number;
}

export default function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  searchPlaceholder = 'Search…',
  exportFilename,
  loading,
  onRowClick,
  extraFilters,
  pageSize = 15,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  const handleExportExcel = () => {
    const rows = table.getFilteredRowModel().rows.map(r => r.original);
    exportToExcel(rows as Record<string, unknown>[], exportFilename ?? 'export');
    setExportMenuOpen(false);
  };
  const handleExportCSV = () => {
    const rows = table.getFilteredRowModel().rows.map(r => r.original);
    exportToCSV(rows as Record<string, unknown>[], exportFilename ?? 'export');
    setExportMenuOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <input
          className="input"
          placeholder={searchPlaceholder}
          value={globalFilter}
          onChange={e => setGlobalFilter(e.target.value)}
          style={{ width: 260 }}
        />
        {extraFilters}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, position: 'relative' }}>
          {exportFilename && (
            <>
              <button className="btn btn-secondary btn-sm" onClick={() => setExportMenuOpen(o => !o)}>
                <Download size={14} /> Export
              </button>
              {exportMenuOpen && (
                <>
                  <div style={{ position: 'fixed', inset: 0, zIndex: 49 }} onClick={() => setExportMenuOpen(false)} />
                  <div className="dropdown-menu" style={{ position: 'absolute', top: 'calc(100% + 4px)', right: 0, zIndex: 50 }}>
                    <button className="dropdown-item" onClick={handleExportExcel}>Export as Excel (.xlsx)</button>
                    <button className="dropdown-item" onClick={handleExportCSV}>Export as CSV (.csv)</button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              {table.getHeaderGroups().map(hg => (
                <tr key={hg.id}>
                  {hg.headers.map(header => (
                    <th
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                      style={{ cursor: header.column.getCanSort() ? 'pointer' : 'default' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && (
                          <span style={{ opacity: 0.5, display: 'flex', flexDirection: 'column', gap: 0 }}>
                            {header.column.getIsSorted() === 'asc' ? (
                              <ChevronUp size={12} style={{ color: 'var(--color-brand)' }} />
                            ) : header.column.getIsSorted() === 'desc' ? (
                              <ChevronDown size={12} style={{ color: 'var(--color-brand)' }} />
                            ) : (
                              <ChevronsUpDown size={12} />
                            )}
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: pageSize }).map((_, i) => (
                  <tr key={i}>
                    {columns.map((_, j) => (
                      <td key={j}><div className="skeleton" style={{ height: 16, width: `${60 + Math.random() * 30}%` }} /></td>
                    ))}
                  </tr>
                ))
              ) : table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} style={{ padding: 0 }}>
                    <EmptyState title="No results found" description="Try adjusting your search or filters." />
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map(row => (
                  <tr
                    key={row.id}
                    onClick={() => onRowClick?.(row.original)}
                    style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                  >
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 14px',
          borderTop: '1px solid var(--color-border)',
          fontSize: '0.8125rem', color: 'var(--color-text-muted)',
        }}>
          <span>
            Showing {table.getState().pagination.pageIndex * pageSize + 1}–{Math.min((table.getState().pagination.pageIndex + 1) * pageSize, table.getFilteredRowModel().rows.length)} of {table.getFilteredRowModel().rows.length}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="btn btn-ghost btn-sm btn-icon"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: Math.min(5, table.getPageCount()) }, (_, i) => {
              const pg = i + 1;
              const isActive = table.getState().pagination.pageIndex + 1 === pg;
              return (
                <button
                  key={i}
                  className="btn btn-sm"
                  onClick={() => table.setPageIndex(pg - 1)}
                  style={{
                    minWidth: 30,
                    background: isActive ? 'var(--color-brand)' : 'transparent',
                    color: isActive ? '#fff' : 'var(--color-text-muted)',
                    border: isActive ? 'none' : '1px solid var(--color-border)',
                  }}
                >
                  {pg}
                </button>
              );
            })}
            <button
              className="btn btn-ghost btn-sm btn-icon"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
