"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TablePagination } from "@/components/table-pagination";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RecentUpdateMark, recentlyUpdatedRowClass } from "@/components/live-update-status";
import { STATUS, type Booking } from "@/data";
import {
  compareSortValues,
  getSortValue,
  type BookingRow,
  type BookingStatusFilter,
  type SortDirection,
  type SortKey,
} from "@/lib/booking-discovery";
import { ChevronsUpDown } from "../icons";

export type { BookingStatusFilter } from "@/lib/booking-discovery";

const COLS =
  "grid-cols-[44px_minmax(96px,0.65fr)_minmax(150px,0.95fr)_minmax(165px,1fr)_minmax(170px,1fr)_minmax(120px,0.75fr)_minmax(170px,1fr)_minmax(210px,1.25fr)_minmax(142px,0.8fr)_minmax(72px,0.4fr)]";

const defaultSort = { key: "selectedServiceSlot", direction: "asc" } satisfies {
  key: SortKey;
  direction: SortDirection;
};

const columns = [
  { key: "select", label: "" },
  { key: "bookingId", label: "Booking ID", sortKey: "bookingId" },
  { key: "booking", label: "Booking Details", sortKey: "bookingDate" },
  { key: "customer", label: "Customer Details", sortKey: "customerName" },
  { key: "flight", label: "Flight Details", sortKey: "airline" },
  { key: "service", label: "Service", sortKey: "serviceType" },
  { key: "slot", label: "Selected Service Slot", sortKey: "selectedServiceSlot" },
  { key: "location", label: "Pickup / Drop-off location" },
  { key: "status", label: "Booking Status", sortKey: "bookingStatus" },
  { key: "actions", label: "Actions" },
] satisfies Array<{ key: string; label: string; sortKey?: SortKey }>;

const bookingStatusTone: Record<Booking["status"], StatusBadgeTone> = {
  completed: "Delivered",
  cancelled: "Delivery Failed",
  pending: "Pending",
  active: "Scheduled",
  delivery: "Out for Delivery",
};

function BookingStatusBadge({ status }: { status: Booking["status"] }) {
  const label = STATUS[status].label;
  return <StatusBadge tone={bookingStatusTone[status]}>{label}</StatusBadge>;
}

interface BookingsTableProps {
  rows: BookingRow[];
  onSelectedCountChange?: (count: number) => void;
}

export default function BookingsTable({
  rows,
  onSelectedCountChange,
}: BookingsTableProps) {
  const router = useRouter();
  const [selectedRows, setSelectedRows] = useState<Set<string>>(() => new Set());
  const [sort, setSort] = useState<{ key: SortKey; direction: SortDirection }>(defaultSort);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const sortedRows = useMemo(
    () =>
      [...rows].sort((a, b) => {
        const result = compareSortValues(getSortValue(a, sort.key), getSortValue(b, sort.key));
        return sort.direction === "asc" ? result : -result;
      }),
    [rows, sort],
  );

  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const startIndex = sortedRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(sortedRows.length, safePage * pageSize);
  const pageRows = sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const visibleKeys = useMemo(() => pageRows.map(({ key }) => key), [pageRows]);
  const allVisibleSelected =
    visibleKeys.length > 0 && visibleKeys.every((key) => selectedRows.has(key));
  const someVisibleSelected = visibleKeys.some((key) => selectedRows.has(key));

  useEffect(() => {
    setPage(1);
  }, [rows.length, pageSize, sort]);

  useEffect(() => {
    onSelectedCountChange?.(selectedRows.size);
  }, [onSelectedCountChange, selectedRows.size]);

  function toggleRow(key: string) {
    setSelectedRows((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function toggleVisibleRows() {
    setSelectedRows((current) => {
      const next = new Set(current);
      if (allVisibleSelected) {
        visibleKeys.forEach((key) => next.delete(key));
      } else {
        visibleKeys.forEach((key) => next.add(key));
      }
      return next;
    });
  }

  function toggleSort(sortKey: SortKey) {
    setSort((current) => {
      if (current.key !== sortKey) return { key: sortKey, direction: "asc" };
      if (current.direction === "asc") return { key: sortKey, direction: "desc" };
      return defaultSort;
    });
  }

  return (
    <div className="flex flex-col gap-4" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="overflow-x-auto">
        <div className="min-w-[1120px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {columns.map((c) => (
              <div
                key={c.key}
                className="flex h-9 min-w-0 items-center gap-1 px-2.5 text-[13px] font-semibold whitespace-nowrap text-[#344054]"
              >
                {c.key === "select" ? (
                  <UntitledTableCheckbox
                    checked={allVisibleSelected}
                    indeterminate={!allVisibleSelected && someVisibleSelected}
                    onChange={toggleVisibleRows}
                    label="Select all visible bookings"
                  />
                ) : c.sortKey ? (
                  <button
                    type="button"
                    onClick={() => toggleSort(c.sortKey)}
                    aria-sort={
                      sort.key === c.sortKey
                        ? sort.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                    }
                    className="flex min-w-0 items-center gap-1 rounded-md text-left transition duration-100 ease-linear hover:text-[#101828]"
                  >
                    <span className="truncate">{c.label}</span>
                    <ChevronsUpDown
                      width={16}
                      height={16}
                      className={sort.key === c.sortKey ? "text-brand" : "text-[#859bab]"}
                    />
                  </button>
                ) : (
                  <>
                    <span className="truncate">{c.label}</span>
                    <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-xl">
            {pageRows.map((row, i) => {
              const b = row.booking;
              const recentlyUpdated = row.index === 0 || row.index === 2;

              return (
                <div
                  key={row.key}
                  className={`grid w-full ${COLS} items-center ${
                    recentlyUpdated ? recentlyUpdatedRowClass : ""
                  } ${i !== pageRows.length - 1 ? "border-b border-[#d5dde2]" : ""}`}
                >
                  <Cell>
                    <UntitledTableCheckbox
                      checked={selectedRows.has(row.key)}
                      onChange={() => toggleRow(row.key)}
                      label={`Select booking for ${b.customer}`}
                    />
                  </Cell>
                  <Cell className="font-semibold">{b.id}</Cell>
                  <Cell>
                    <div>
                      <p className="whitespace-nowrap text-[13px] font-semibold text-[#22292f]">{b.date}</p>
                      <p className="text-[12px] font-medium text-[#667085]">Created {b.time}</p>
                      {row.index === 0 && <RecentUpdateMark label="New booking" />}
                    </div>
                  </Cell>
                  <Cell>
                    <div>
                      <p className="text-[14px] font-medium text-[#22292f]">{b.customer}</p>
                      <p className="text-[12px] text-[#859bab]">{b.phone}</p>
                    </div>
                  </Cell>
                  <Cell>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold">{row.flight.airline}</p>
                      <p className="truncate text-[12px] font-medium text-[#667085]">
                        {row.flight.flightNumber} · {row.flight.flightTime}
                      </p>
                    </div>
                  </Cell>
                  <Cell>{row.serviceType}</Cell>
                  <Cell>
                    <ServiceSlotsCell slots={row.selectedServiceSlots} />
                  </Cell>
                  <Cell>
                    <span className="line-clamp-2 leading-5">{row.displayLocation}</span>
                  </Cell>
                  <Cell>
                    <div className="grid gap-1">
                      <BookingStatusBadge status={b.status} />
                      {row.index === 2 && <RecentUpdateMark label="Status synced" />}
                    </div>
                  </Cell>
                  <Cell>
                    <TableActionsMenu
                      label={b.customer}
                      viewHref={`/customer-booking/${encodeURIComponent(row.key)}`}
                      onEdit={() => router.push(`/customer-booking/${encodeURIComponent(row.key)}/edit`)}
                    />
                  </Cell>
                </div>
              );
            })}
            {pageRows.length === 0 && (
              <div className="flex min-h-[140px] items-center justify-center rounded-xl border border-[#eaecf0] text-[14px] font-medium text-[#667085]">
                No bookings match the current search and filters.
              </div>
            )}
          </div>
        </div>
      </div>

      <TablePagination
        total={sortedRows.length}
        itemLabel="bookings"
        page={safePage}
        pageCount={pageCount}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
}

function ServiceSlotsCell({ slots }: { slots: string[] }) {
  const [primarySlot, ...additionalSlots] = slots;

  if (additionalSlots.length === 0) {
    return <span className="line-clamp-2 leading-5">{primarySlot}</span>;
  }

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      <span className="truncate leading-5">{primarySlot}</span>
      <Popover>
        <PopoverTrigger
          aria-label={`Show all ${slots.length} selected service slots`}
          className="inline-flex h-6 shrink-0 items-center rounded-md border border-[#b2ccff] bg-[#eff6ff] px-2 text-[11px] font-semibold text-[#175cd3] transition duration-100 ease-linear hover:border-[#84adff] hover:bg-[#dbeafe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1570ef]"
        >
          +{additionalSlots.length} slots
        </PopoverTrigger>
        <PopoverContent
          align="start"
          side="bottom"
          sideOffset={6}
          className="w-[230px] border-[#d0d5dd] bg-white shadow-lg"
        >
          <div className="grid gap-2">
            <div>
              <p className="text-[13px] font-semibold text-[#101828]">Selected service slots</p>
              <p className="mt-0.5 text-[12px] text-[#667085]">{slots.length} pickup times assigned</p>
            </div>
            <div className="grid divide-y divide-[#eaecf0] rounded-md border border-[#eaecf0]">
              {slots.map((slot, index) => (
                <div key={`${slot}-${index}`} className="flex items-center justify-between gap-3 px-3 py-2.5">
                  <span className="text-[13px] font-medium text-[#344054]">{slot}</span>
                  {index === 0 && (
                    <span className="rounded-md bg-[#f2f4f7] px-1.5 py-0.5 text-[10px] font-semibold text-[#475467]">
                      Primary
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

function UntitledTableCheckbox({
  checked,
  indeterminate = false,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <Checkbox
      aria-label={label}
      checked={checked}
      indeterminate={indeterminate}
      onCheckedChange={onChange}
      className="border-[#d0d5dd] data-checked:border-[#1570ef] data-checked:bg-[#1570ef]"
    />
  );
}

function Cell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex min-h-[52px] min-w-0 items-center px-2.5 py-2.5 text-left text-[13px] font-medium text-[#22292f] ${className}`}>
      {children}
    </div>
  );
}
