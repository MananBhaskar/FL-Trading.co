'use client';

import React from 'react';

interface TablePaginationProps {
  currentPage: number;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
  itemsPerPage: number;
  setItemsPerPage: React.Dispatch<React.SetStateAction<number>>;
  totalItems: number;
  itemLabel: string;
}

export const TablePagination: React.FC<TablePaginationProps> = ({
  currentPage,
  setCurrentPage,
  itemsPerPage,
  setItemsPerPage,
  totalItems,
  itemLabel
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="p-4 border-t border-charcoal-200/60 flex flex-col sm:flex-row items-center justify-between gap-3 bg-charcoal-50/30 rounded-b-2xl select-none">
      <div className="text-xs text-charcoal-600 font-medium">
        Showing{' '}
        <strong className="text-charcoal-900 font-mono">
          {totalItems === 0 ? 0 : startIndex + 1}-{endIndex}
        </strong>{' '}
        of <strong className="text-charcoal-900 font-mono">{totalItems}</strong> {itemLabel}
      </div>

      <div className="flex items-center gap-3">
        {/* Items Per Page Selector */}
        <div className="flex items-center gap-1.5 text-xs text-charcoal-500 font-semibold">
          <span>Per page:</span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="neu-input !w-auto px-2 py-1 rounded-lg text-xs font-bold text-charcoal-800 cursor-pointer"
          >
            <option value={5}>5</option>
            <option value={6}>6</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={20}>20</option>
          </select>
        </div>

        {/* Page Navigation */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="neu-btn px-2.5 py-1 text-xs font-bold rounded-lg disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
            .map((p, idx, arr) => (
              <React.Fragment key={p}>
                {idx > 0 && arr[idx - 1] !== p - 1 && (
                  <span className="text-charcoal-400 text-xs px-1">...</span>
                )}
                <button
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    currentPage === p
                      ? 'bg-royal-700 text-white shadow-xs'
                      : 'neu-btn text-charcoal-700'
                  }`}
                >
                  {p}
                </button>
              </React.Fragment>
            ))}

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="neu-btn px-2.5 py-1 text-xs font-bold rounded-lg disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
