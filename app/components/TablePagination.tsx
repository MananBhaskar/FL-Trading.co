'use client';

import React from 'react';
import { useAdmin } from '../context/AdminContext';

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
  const { t } = useAdmin();
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="p-3 sm:p-4 border-t border-slate-200/90 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/80 rounded-b-[10px] select-none w-full min-w-0">
      <div className="text-xs text-slate-600 font-medium text-center sm:text-left">
        {t('common.showing')}{' '}
        <strong className="text-slate-900 font-mono font-bold">
          {totalItems === 0 ? 0 : startIndex + 1}-{endIndex}
        </strong>{' '}
        {t('common.of')} <strong className="text-slate-900 font-mono font-bold">{totalItems}</strong> {itemLabel}
      </div>

      <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center sm:justify-end">
        {/* Items Per Page Selector */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
          <span>{t('common.perPage')}</span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-white border border-slate-300 rounded-xl px-2.5 py-1 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#0d9488] shadow-xs cursor-pointer"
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
            className="px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer shadow-xs transition-all"
          >
            {t('common.previous')}
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
            .map((p, idx, arr) => (
              <React.Fragment key={p}>
                {idx > 0 && arr[idx - 1] !== p - 1 && (
                  <span className="text-slate-400 text-xs px-1">...</span>
                )}
                <button
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  className={`w-7 h-7 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center justify-center ${
                    currentPage === p
                      ? 'bg-[#04433d] text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-xs'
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
            className="px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer shadow-xs transition-all"
          >
            {t('common.next')}
          </button>
        </div>
      </div>
    </div>
  );
};
