"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { RecentUpdateMark, recentlyUpdatedRowClass } from "@/components/live-update-status";
import { BOOKINGS, STATUS, type Booking } from "../data";
import { ChevronsUpDown, ChevronLeft, ChevronRight } from "../icons";

const COLS =
  "grid-cols-[44px_minmax(92px,0.65fr)_minmax(150px,0.95fr)_minmax(165px,1fr)_minmax(170px,1fr)_minmax(96px,0.65fr)_minmax(170px,1fr)_minmax(210px,1.25fr)_minmax(142px,0.8fr)_minmax(72px,0.4fr)]";

type SortDirection = "asc" | "desc";
type SortKey =
  | "bookingId"
  | "bookingDate"
  | "selectedServiceSlot"
  | "customerName"
  | "airline"
  | "serviceType"
  | "bookingStatus";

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

const flightDetails = [
  { airline: "Saudi Airlines", flightNumber: "SV 4582", flightTime: "06:15 PM" },
  { airline: "Saudi Airlines", flightNumber: "SV 9811", flightTime: "02:40 PM" },
  { airline: "Saudi Airlines", flightNumber: "SV 3321", flightTime: "09:10 PM" },
  { airline: "Saudi Airlines", flightNumber: "SV 1047", flightTime: "11:25 AM" },
  { airline: "Saudi Airlines", flightNumber: "SV 7860", flightTime: "08:05 AM" },
  { airline: "Saudi Airlines", flightNumber: "SV 5529", flightTime: "10:55 PM" },
];

function getFlightDetails(index: number) {
  return flightDetails[index % flightDetails.length];
}

function getSelectedServiceSlot(booking: Booking) {
  if (booking.service === "Door to Door") return `Pickup ${booking.time} · Drop-off ${booking.time}`;
  return `${booking.service === "Arrival" ? "Pickup" : "Drop-off"} ${booking.time}`;
}

function getDisplayLocation(booking: Booking) {
  if (booking.service === "Door to Door") return "King Abdulaziz Intl → Jeddah Corniche";
  return booking.service === "Arrival"
    ? "King Abdulaziz Intl, Jeddah"
    : "Jeddah Corniche, Jeddah";
}

function getBookingTimestamp(booking: Booking) {
  const timestamp = Date.parse(`${booking.date} ${booking.time}`);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function getSortValue(booking: Booking, index: number, sortKey: SortKey) {
  const flight = getFlightDetails(index);

  switch (sortKey) {
    case "bookingId":
      return Number(booking.id) || booking.id;
    case "bookingDate":
      return getBookingTimestamp(booking);
    case "selectedServiceSlot":
      return getBookingTimestamp(booking);
    case "customerName":
      return booking.customer.toLowerCase();
    case "airline":
      return `${flight.airline} ${flight.flightNumber}`.toLowerCase();
    case "serviceType":
      return booking.service.toLowerCase();
    case "bookingStatus":
      return STATUS[booking.status].label.toLowerCase();
  }
}

function compareSortValues(a: string | number, b: string | number) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

export type BookingStatusFilter = "all" | Booking["status"];

interface BookingsTableProps {
  statusFilter?: BookingStatusFilter;
  onSelectedCountChange?: (count: number) => void;
}

export default function BookingsTable({
  statusFilter = "all",
  onSelectedCountChange,
}: BookingsTableProps) {
  const [selectedRows, setSelectedRows] = useState<Set<string>>(() => new Set());
  const [sort, setSort] = useState<{ key: SortKey; direction: SortDirection }>({
    key: "bookingDate",
    direction: "desc",
  });

  const bookings = useMemo(
    () => {
      const filtered = BOOKINGS.map((booking, index) => ({
        booking,
        key: `${booking.id}-${booking.customer}-${index}`,
        index,
      })).filter(({ booking }) => statusFilter === "all" || booking.status === statusFilter);

      return filtered.sort((a, b) => {
        const result = compareSortValues(
          getSortValue(a.booking, a.index, sort.key),
          getSortValue(b.booking, b.index, sort.key),
        );
        return sort.direction === "asc" ? result : -result;
      });
    },
    [statusFilter, sort],
  );

  const visibleKeys = useMemo(() => bookings.map(({ key }) => key), [bookings]);
  const allVisibleSelected =
    visibleKeys.length > 0 && visibleKeys.every((key) => selectedRows.has(key));
  const someVisibleSelected = visibleKeys.some((key) => selectedRows.has(key));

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
    setSort((current) =>
      current.key === sortKey
        ? { key: sortKey, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key: sortKey, direction: "asc" },
    );
  }

  return (
    <div className="flex flex-col gap-4" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="overflow-x-auto">
        <div className="min-w-[1120px]">
          {/* Header */}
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

          {/* Body */}
          <div className="rounded-xl">
            {bookings.map(({ booking: b, key, index }, i) => {
              const recentlyUpdated = i === 0 || i === 2;
              const flight = getFlightDetails(index);

              return (
                <div
                  key={key}
                  className={`grid w-full ${COLS} items-center ${
                    recentlyUpdated ? recentlyUpdatedRowClass : ""
                  } ${i !== bookings.length - 1 ? "border-b border-[#d5dde2]" : ""}`}
                >
                  <Cell>
                    <UntitledTableCheckbox
                      checked={selectedRows.has(key)}
                      onChange={() => toggleRow(key)}
                      label={`Select booking for ${b.customer}`}
                    />
                  </Cell>
                  <Cell className="font-semibold">{b.id}</Cell>
                  <Cell>
                    <div>
                      <p className="whitespace-nowrap text-[13px] font-semibold text-[#22292f]">{b.date}</p>
                      <p className="text-[12px] font-medium text-[#667085]">Created {b.time}</p>
                      {i === 0 && <RecentUpdateMark label="New booking" />}
                    </div>
                  </Cell>
                  <Cell>
                    <div>
                      <p className="text-[14px] font-medium text-[#22292f]">
                        {b.customer}
                      </p>
                      <p className="text-[12px] text-[#859bab]">{b.phone}</p>
                    </div>
                  </Cell>
                  <Cell>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold">{flight.airline}</p>
                      <p className="truncate text-[12px] font-medium text-[#667085]">
                        {flight.flightNumber} · {flight.flightTime}
                      </p>
                    </div>
                  </Cell>
                  <Cell>{b.service}</Cell>
                  <Cell>
                    <span className="line-clamp-2 leading-5">{getSelectedServiceSlot(b)}</span>
                  </Cell>
                  <Cell>
                    <span className="line-clamp-2 leading-5">{getDisplayLocation(b)}</span>
                  </Cell>
                  <Cell>
                    <div className="grid gap-1">
                      <BookingStatusBadge status={b.status} />
                      {i === 2 && <RecentUpdateMark label="Status synced" />}
                    </div>
                  </Cell>
                  <Cell>
                    <TableActionsMenu
                      label={b.customer}
                      viewHref={`/customer-booking/${encodeURIComponent(key)}`}
                    />
                  </Cell>
                </div>
              );
            })}
            {bookings.length === 0 && (
              <div className="flex min-h-[120px] items-center justify-center text-[14px] font-medium text-[#667085]">
                No bookings match this status.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <button className="grid size-9 place-items-center rounded-md border border-[#e4e4e4] text-[#22292f] hover:bg-black/[0.03]">
          <ChevronLeft width={18} height={18} />
        </button>
        <p className="text-[15px] font-medium text-muted">
          Page <span className="text-[#22292f]">1</span> of{" "}
          <span className="text-[#22292f]">10</span>
        </p>
        <button className="grid size-9 place-items-center rounded-md border border-[#e4e4e4] text-[#22292f] hover:bg-black/[0.03]">
          <ChevronRight width={18} height={18} />
        </button>
      </div>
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
    <div className={`flex min-h-[52px] min-w-0 items-center px-2.5 py-2.5 text-[13px] font-medium text-[#22292f] ${className}`}>
      {children}
    </div>
  );
}
