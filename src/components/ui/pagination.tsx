"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const DEFAULT_PAGE_SIZE = 10;

export function usePagination<T>(items: T[], pageSize = DEFAULT_PAGE_SIZE) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, pageCount);

  return {
    page: currentPage,
    pageCount,
    setPage,
    pageItems: items.slice((currentPage - 1) * pageSize, currentPage * pageSize),
  };
}

export function Pagination({
  page,
  pageCount,
  totalItems,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;

  const start = Math.max(1, Math.min(page - 2, pageCount - 4));
  const end = Math.min(pageCount, start + 4);
  const pageNumbers = Array.from({ length: end - start + 1 }, (_, index) => start + index);
  const buttonClass =
    "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav
      aria-label="Navigasi halaman"
      className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6ECE7] pt-4"
    >
      <p className="text-xs text-[#7B887F]" aria-live="polite">
        Halaman {page} dari {pageCount} · {totalItems} data
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className={`${buttonClass} border-[#E6ECE7] text-[#526158] hover:bg-[#F4F7F4]`}
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pageNumbers.map((number) => (
          <button
            type="button"
            key={number}
            className={`${buttonClass} ${
              number === page
                ? "border-[#176B45] bg-[#176B45] text-white"
                : "border-[#E6ECE7] text-[#526158] hover:bg-[#F4F7F4]"
            }`}
            onClick={() => onPageChange(number)}
            aria-current={number === page ? "page" : undefined}
          >
            {number}
          </button>
        ))}
        <button
          type="button"
          className={`${buttonClass} border-[#E6ECE7] text-[#526158] hover:bg-[#F4F7F4]`}
          onClick={() => onPageChange(page + 1)}
          disabled={page === pageCount}
          aria-label="Halaman berikutnya"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
