import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  lastPage: number;
  total?: number;
  onPageChange: (page: number) => void;
  perPage?: number;
  onPerPageChange?: (perPage: number) => void;
}

export default function Pagination({
  currentPage,
  lastPage,
  total,
  onPageChange,
  perPage,
  onPerPageChange
}: PaginationProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 px-4 py-3 border-t border-slate-200 bg-white rounded-b-2xl">
      <div className="flex items-center gap-3">
        {onPerPageChange && perPage && (
          <>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest hidden sm:inline">
              MOSTRAR
            </span>
            <select 
              className="bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-lg px-2 py-1.5 focus:outline-none focus:border-[var(--moss-light)] shadow-sm appearance-none cursor-pointer"
              value={perPage}
              onChange={e => onPerPageChange(Number(e.target.value))}
            >
              <option value={15}>15</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              REGISTROS
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-4">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:inline">
          PÁGINA <span className="text-slate-800 font-extrabold">{currentPage}</span> DE <span className="text-slate-800 font-extrabold">{Math.max(1, lastPage)}</span>
          {total !== undefined && ` (${total} TOTAL)`}
        </span>
        <div className="flex gap-1.5">
          <button 
            className="p-1 border border-slate-200 rounded-lg text-slate-500 disabled:opacity-30 bg-white hover:bg-slate-50 hover:text-slate-800 transition-colors shadow-sm" 
            disabled={currentPage <= 1} 
            onClick={() => onPageChange(currentPage - 1)}>
            <ChevronLeft size={16} />
          </button>
          
          {Array.from({ length: Math.min(5, Math.max(1, lastPage)) }, (_, i) => {
            let pageNum = i + 1;
            if (lastPage > 5 && currentPage > 3) {
              pageNum = currentPage - 2 + i;
              if (pageNum > lastPage) pageNum = lastPage - (4 - i);
            }
            return (
              <button 
                key={pageNum}
                className={`w-7 h-7 flex items-center justify-center text-[11px] font-bold rounded-lg border shadow-sm transition-colors ${currentPage === pageNum ? 'bg-[var(--moss-dark)] text-white border-[var(--moss-dark)]' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
                onClick={() => onPageChange(pageNum)}>
                {pageNum}
              </button>
            );
          })}

          <button 
            className="p-1 border border-slate-200 rounded-lg text-slate-500 disabled:opacity-30 bg-white hover:bg-slate-50 hover:text-slate-800 transition-colors shadow-sm" 
            disabled={currentPage >= lastPage} 
            onClick={() => onPageChange(currentPage + 1)}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
