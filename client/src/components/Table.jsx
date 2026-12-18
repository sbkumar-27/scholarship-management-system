import React from 'react';

export default function Table({
  columns = [],
  data = [],
  emptyMessage = 'No records found.',
  onRowClick,
  selectedRowId,
  getRowClassName,
}) {
  return (
    <div className="overflow-x-auto rounded-[6px] border border-border bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-background">
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length || 1}
                className="px-4 py-8 text-center text-sm text-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => {
              const rowId = row._id || row.id || rowIndex;
              const isSelected = selectedRowId != null && selectedRowId === rowId;
              const clickable = typeof onRowClick === 'function';
              const customRowClass = getRowClassName ? getRowClassName(row) : '';

              return (
                <tr
                  key={rowId}
                  onClick={clickable ? () => onRowClick(row) : undefined}
                  className={`border-b border-border last:border-b-0 ${
                    clickable ? 'cursor-pointer transition-colors hover:bg-background' : ''
                  } ${isSelected ? 'bg-primary-tint/50' : ''} ${customRowClass}`}
                >
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3 text-text">
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
