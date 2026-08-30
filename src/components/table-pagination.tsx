"use client";

import { ChevronDown, ChevronLeft, ChevronRight } from "@/icons";

type TablePaginationProps = {
  total: number;
  itemLabel: string;
  page?: number;
  pageCount?: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  className?: string;
};

export function TablePagination({
  total,
  itemLabel,
  page = 1,
  pageCount,
  pageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  onPageChange,
  onPageSizeChange,
  className = "",
}: TablePaginationProps) {
  const resolvedPageCount = Math.max(1, pageCount ?? Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(page, 1), resolvedPageCount);
  const start = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(total, safePage * pageSize);
  const canChangePage = Boolean(onPageChange);

  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-2 text-[13px] font-medium text-[#667085]">
        <span>
          Showing <span className="font-semibold text-[#344054]">{start}</span>-
          <span className="font-semibold text-[#344054]">{end}</span> of{" "}
          <span className="font-semibold text-[#344054]">{total}</span> {itemLabel}
        </span>
        <label className="flex items-center gap-2">
          <span>Rows</span>
          <span className="relative">
            <select
              value={pageSize}
              onChange={(event) => onPageSizeChange?.(Number(event.target.value))}
              disabled={!onPageSizeChange}
              aria-label="Rows per page"
              className="h-8 appearance-none rounded-md border border-[#d0d5dd] bg-white px-2 pr-8 text-[13px] font-semibold text-[#344054] outline-none disabled:cursor-default disabled:opacity-100"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" width={14} height={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
          </span>
        </label>
      </div>

      <div className="flex items-center gap-2">
        <PageButton onClick={() => onPageChange?.(1)} disabled={!canChangePage || safePage === 1}>First</PageButton>
        <IconPageButton onClick={() => onPageChange?.(Math.max(1, safePage - 1))} disabled={!canChangePage || safePage === 1}>
          <ChevronLeft width={18} height={18} />
        </IconPageButton>
        <p className="min-w-[92px] text-center text-[14px] font-medium text-[#667085]">
          Page <span className="text-[#22292f]">{safePage}</span> of <span className="text-[#22292f]">{resolvedPageCount}</span>
        </p>
        <IconPageButton onClick={() => onPageChange?.(Math.min(resolvedPageCount, safePage + 1))} disabled={!canChangePage || safePage === resolvedPageCount}>
          <ChevronRight width={18} height={18} />
        </IconPageButton>
        <PageButton onClick={() => onPageChange?.(resolvedPageCount)} disabled={!canChangePage || safePage === resolvedPageCount}>Last</PageButton>
      </div>
    </div>
  );
}

function PageButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className="h-9 rounded-md border border-[#e4e4e4] px-3 text-[13px] font-semibold text-[#344054] transition duration-100 ease-linear hover:bg-black/[0.03] disabled:cursor-not-allowed disabled:opacity-45">{children}</button>;
}

function IconPageButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className="grid size-9 place-items-center rounded-md border border-[#e4e4e4] text-[#22292f] transition duration-100 ease-linear hover:bg-black/[0.03] disabled:cursor-not-allowed disabled:opacity-45">{children}</button>;
}
