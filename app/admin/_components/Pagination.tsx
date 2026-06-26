'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  total: number;
  pageSize: number;
  currentPage: number;
}

export function Pagination({ total, pageSize, currentPage }: PaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const totalPages = Math.ceil(total / pageSize);

  if (totalPages <= 1) return null;

  const getPageHref = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(page));
    return `${pathname}?${params.toString()}`;
  };

  const pages: (number | '...')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push('...');
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
      <p className="text-xs text-white/40">
        Exibindo <span className="text-white/60">{start}–{end}</span> de{' '}
        <span className="text-white/60">{total}</span> registros
      </p>
      <div className="flex items-center gap-1">
        <Link
          href={getPageHref(currentPage - 1)}
          aria-disabled={currentPage === 1}
          className={`flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-sm transition ${
            currentPage === 1
              ? 'pointer-events-none opacity-30'
              : 'hover:bg-white/[0.06] text-white/60 hover:text-white'
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>

        {pages.map((page, idx) =>
          page === '...' ? (
            <span key={`ellipsis-${idx}`} className="px-1 text-white/30 text-sm">
              …
            </span>
          ) : (
            <Link
              key={page}
              href={getPageHref(page)}
              className={`flex h-8 min-w-[2rem] items-center justify-center rounded-lg border text-sm transition px-2 ${
                page === currentPage
                  ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-400 font-medium'
                  : 'border-white/[0.08] text-white/60 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              {page}
            </Link>
          )
        )}

        <Link
          href={getPageHref(currentPage + 1)}
          aria-disabled={currentPage === totalPages}
          className={`flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-sm transition ${
            currentPage === totalPages
              ? 'pointer-events-none opacity-30'
              : 'hover:bg-white/[0.06] text-white/60 hover:text-white'
          }`}
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
