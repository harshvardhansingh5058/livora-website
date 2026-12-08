'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';

export default function Pagination({ currentPage = 1, totalPages = 1, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  };

  const pages = getPageNumbers();

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1.5 pt-4">
      <button
        type="button"
        onClick={() => onPageChange?.(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
        className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-white text-navy hover:border-navy disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 cursor-pointer"
      >
        <FontAwesomeIcon icon={faChevronLeft} className="h-3.5 w-3.5" />
      </button>

      {pages[0] > 1 && (
        <>
          <button
            type="button"
            onClick={() => onPageChange?.(1)}
            className="inline-flex h-10 min-w-[40px] items-center justify-center rounded-[2px] border border-border bg-white px-3 text-[13px] font-medium text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
          >
            1
          </button>
          {pages[0] > 2 && <span className="px-1 text-muted text-[13px]">…</span>}
        </>
      )}

      {pages.map((page) => {
        const isActive = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange?.(page)}
            aria-current={isActive ? 'page' : undefined}
            className={`inline-flex h-10 min-w-[40px] items-center justify-center rounded-[2px] border px-3 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
              isActive
                ? 'border-navy bg-navy text-white'
                : 'border-border bg-white text-navy hover:border-navy'
            }`}
          >
            {page}
          </button>
        );
      })}

      {pages[pages.length - 1] < totalPages && (
        <>
          {pages[pages.length - 1] < totalPages - 1 && (
            <span className="px-1 text-muted text-[13px]">…</span>
          )}
          <button
            type="button"
            onClick={() => onPageChange?.(totalPages)}
            className="inline-flex h-10 min-w-[40px] items-center justify-center rounded-[2px] border border-border bg-white px-3 text-[13px] font-medium text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        type="button"
        onClick={() => onPageChange?.(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
        className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-white text-navy hover:border-navy disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 cursor-pointer"
      >
        <FontAwesomeIcon icon={faChevronRight} className="h-3.5 w-3.5" />
      </button>
    </nav>
  );
}
