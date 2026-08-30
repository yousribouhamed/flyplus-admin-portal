"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Clock3, MapPin } from "lucide-react";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TablePagination } from "@/components/table-pagination";
import { Checkbox } from "@/components/ui/checkbox";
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
  "grid-cols-[44px_minmax(92px,0.55fr)_minmax(185px,1fr)_minmax(160px,0.9fr)_minmax(120px,0.55fr)_minmax(165px,0.9fr)_minmax(340px,1.9fr)_minmax(88px,0.38fr)]";

const defaultSort = { key: "selectedServiceSlot", direction: "asc" } satisfies {
  key: SortKey;
  direction: SortDirection;
};

const columns = [
  { key: "select", label: "" },
  { key: "bookingId", label: "Booking ID", sortKey: "bookingId" },
  { key: "booking", label: "Booking", sortKey: "bookingDate" },
  { key: "customer", label: "Customer", sortKey: "customerName" },
  { key: "totalPassengers", label: "Total Passengers" },
  { key: "flight", label: "Flight", sortKey: "airline" },
  { key: "serviceDetails", label: "Service", sortKey: "selectedServiceSlot" },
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
        <div className="min-w-[1240px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {columns.map((c) => (
              <div
                key={c.key}
                className={`flex h-9 min-w-0 items-center gap-1 px-2.5 text-[13px] font-semibold whitespace-nowrap text-[#344054] ${
                  c.key === "actions" ? "justify-center" : ""
                }`}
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
                  <span className="truncate">{c.label}</span>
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
                    <div className="grid min-w-0 gap-1">
                      <div className="flex min-w-0 items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="whitespace-nowrap text-[13px] font-semibold text-[#22292f]">{b.date}</p>
                          <p className="text-[12px] font-medium text-[#667085]">Created {b.time}</p>
                        </div>
                        <div className="shrink-0">
                          <BookingStatusBadge status={b.status} />
                        </div>
                      </div>
                      {row.index === 0 && <RecentUpdateMark label="New booking" />}
                      {row.index === 2 && <RecentUpdateMark label="Status synced" />}
                    </div>
                  </Cell>
                  <Cell>
                    <div>
                      <p className="text-[14px] font-medium text-[#22292f]">{b.customer}</p>
                      <p className="text-[12px] text-[#859bab]">{b.phone}</p>
                    </div>
                  </Cell>
                  <Cell>
                    <div className="grid gap-0.5">
                      <p className="text-[14px] font-semibold text-[#22292f]">{row.totalPassengers}</p>
                      <p className="text-[12px] font-medium text-[#667085]">
                        {row.additionalPassengers} additional
                      </p>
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
                  <Cell>
                    <ServiceDetailsCell row={row} />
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

function ServiceDetailsCell({ row }: { row: BookingRow }) {
  const serviceCodes: Record<BookingRow["serviceType"], "D2D" | "A2D" | "D2A"> = {
    "Door-to-Door": "D2D",
    "Airport-to-Door": "A2D",
    "Door-to-Airport": "D2A",
  };
  const serviceCode = serviceCodes[row.serviceType];
  const serviceWindow = formatServiceWindow(row.booking.date, row.booking.time);

  return (
    <div className="grid min-w-0 gap-1 py-0.5">
      {row.pickupLocation && (
        <ServiceStopRow
          label={row.serviceType === "Airport-to-Door" ? "Delivery" : "Pickup"}
          dateTime={serviceWindow}
          location={row.pickupLocation}
          serviceCode={serviceCode}
        />
      )}
        {row.dropoffLocation && (
          <ServiceStopRow
            label="Delivery"
          dateTime={serviceWindow}
          location={row.dropoffLocation}
          serviceCode={row.pickupLocation ? undefined : serviceCode}
        />
      )}
    </div>
  );
}

function ServiceStopRow({
  label,
  dateTime,
  location,
  serviceCode,
}: {
  label: "Pickup" | "Delivery";
  dateTime: string;
  location: string;
  serviceCode?: "D2D" | "A2D" | "D2A";
}) {
  return (
    <div className="grid min-w-0 grid-cols-[112px_minmax(0,1fr)] items-start gap-x-2 text-[12px] leading-5">
      <div className="flex flex-col items-start gap-0.5">
        {serviceCode && (
          <span className="inline-flex items-center rounded-full bg-[#eff8ff] px-1.5 py-px text-[10px] font-semibold leading-4 text-[#175cd3]">
            {serviceCode}
          </span>
        )}
        <span className="font-semibold text-[#344054]">{label}</span>
      </div>
      <div className="grid min-w-0 gap-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[#475467]">
          <Clock3 className="size-3.5 shrink-0 text-[#475467]" aria-hidden="true" />
          <span className="font-medium">{dateTime}</span>
        </div>
        <div className="flex min-w-0 items-center gap-1.5 text-[#475467]">
          <MapPin className="size-3.5 shrink-0 text-[#475467]" aria-hidden="true" />
          <span className="truncate">{location}</span>
        </div>
      </div>
    </div>
  );
}

function formatServiceWindow(date: string, time: string) {
  const parsed = new Date(`${date} ${time}`);
  const slotEnd = new Date(parsed);
  slotEnd.setHours(slotEnd.getHours() + 2);
  const today = new Date();
  const isToday =
    !Number.isNaN(parsed.getTime()) &&
    parsed.getFullYear() === today.getFullYear() &&
    parsed.getMonth() === today.getMonth() &&
    parsed.getDate() === today.getDate();
  const dateLabel = Number.isNaN(parsed.getTime())
    ? date
    : isToday
      ? "Today"
      : new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" }).format(parsed);
  const timeLabel = Number.isNaN(parsed.getTime())
    ? time
    : new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(parsed);
  const endTimeLabel = Number.isNaN(slotEnd.getTime())
    ? ""
    : new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(slotEnd);

  return `${dateLabel}, ${timeLabel}${endTimeLabel ? `-${endTimeLabel}` : ""}`;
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
