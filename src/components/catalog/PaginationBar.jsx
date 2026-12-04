"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
export default function PaginationBar({ page, hasPrev, hasNext, totalCount, onPageChange, }) {
    const totalPages = totalCount > 0 ? Math.ceil(totalCount / 32) : null;
    return (<nav aria-label="Catalog pagination" className="mt-12 flex items-center justify-between border-t border-[var(--color-outline-variant)] pb-4 pt-8">
      <button type="button" disabled={!hasPrev || page <= 1} onClick={() => onPageChange(Math.max(1, page - 1))} className="flex items-center gap-1.5 rounded-full border border-[var(--color-outline-variant)] bg-white px-5 py-2.5 text-xs font-bold text-[var(--color-ink)] shadow-xs transition-all hover:border-[var(--color-primary-container)] hover:bg-gray-50 active:scale-95 disabled:pointer-events-none disabled:opacity-30">
        <ChevronLeft className="h-4 w-4" aria-hidden="true"/>
        <span>Previous Page</span>
      </button>

      <span className="rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-paper-container)] px-4 py-1.5 font-serif text-xs font-bold text-[var(--color-primary-scholarly)] shadow-2xs">
        Page {page}
        {totalPages ? ` of ${totalPages.toLocaleString()}` : ""}
      </span>

      <button type="button" disabled={!hasNext} onClick={() => onPageChange(page + 1)} className="flex items-center gap-1.5 rounded-full border border-[var(--color-outline-variant)] bg-white px-5 py-2.5 text-xs font-bold text-[var(--color-ink)] shadow-xs transition-all hover:border-[var(--color-primary-container)] hover:bg-gray-50 active:scale-95 disabled:pointer-events-none disabled:opacity-30">
        <span>Next Page</span>
        <ChevronRight className="h-4 w-4" aria-hidden="true"/>
      </button>
    </nav>);
}
