"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { TablePagination } from "@/components/table-pagination";
import { DriverWaitTimerModal } from "@/components/driver-wait-timer-modal";
import {
  DRIVER_WAIT_TIMER_DEFAULT,
  FAILED_DELIVERIES,
  type FailedDelivery,
  type FailedDeliveryStatus,
} from "@/data";
import { ChevronDown, ChevronsUpDown, Clock, Search } from "@/icons";

const COLS =
  "grid-cols-[minmax(150px,0.85fr)_minmax(130px,0.7fr)_minmax(180px,1fr)_minmax(150px,0.8fr)_minmax(265px,1.35fr)_minmax(90px,0.45fr)_minmax(190px,1fr)]";

const columns = [
  { key: "bookingId", label: "Booking ID" },
  { key: "tracking", label: "Tracking" },
  { key: "passenger", label: "Passenger" },
  { key: "driver", label: "Driver" },
  { key: "status", label: "Status" },
  { key: "attempts", label: "Attempts" },
  { key: "pendingAction", label: "Pending Action" },
];

const statusMeta: Record<FailedDeliveryStatus, { label: string; tone: StatusBadgeTone }> = {
  "failed-attempt": { label: "Failed Delivery Attempt", tone: "Delivery Failed" },
  "ready-for-pickup": { label: "Luggage Ready for Pickup at Airport", tone: "Delivered" },
};

const typeFilters = [
  { id: "all", label: "Type" },
  { id: "failed-attempt", label: "Failed Delivery Attempt" },
  { id: "ready-for-pickup", label: "Luggage Ready for Pickup" },
] as const;

type TypeFilter = (typeof typeFilters)[number]["id"];

export function FailedDeliveryStatusBadge({ status }: { status: FailedDeliveryStatus }) {
  const meta = statusMeta[status];
  return <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>;
}

function SecondaryButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-[14px] font-semibold whitespace-nowrap text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
    >
      {children}
    </button>
  );
}

export function FailedDeliveriesBoard() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [sortAscending, setSortAscending] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [timerOpen, setTimerOpen] = useState(false);
  const [waitMinutes, setWaitMinutes] = useState(DRIVER_WAIT_TIMER_DEFAULT);

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();

    const filtered = FAILED_DELIVERIES.filter((delivery) => {
      if (typeFilter !== "all" && delivery.status !== typeFilter) return false;
      if (!term) return true;
      return [
        delivery.bookingId,
        delivery.tracking,
        delivery.passengerName,
        delivery.passengerPhone,
        delivery.driverName,
        delivery.pendingAction,
      ].some((value) => value.toLowerCase().includes(term));
    });

    return [...filtered].sort((a, b) => {
      const result = statusMeta[a.status].label.localeCompare(statusMeta[b.status].label);
      return sortAscending ? result : -result;
    });
  }, [query, typeFilter, sortAscending]);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="flex flex-col gap-5" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
          <div className="flex h-9 w-full max-w-[380px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
            <Search width={16} height={16} className="shrink-0 text-[#98a2b3]" />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search"
              aria-label="Search failed deliveries"
              className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
            />
          </div>

          <div className="relative">
            <select
              value={typeFilter}
              onChange={(event) => {
                setTypeFilter(event.target.value as TypeFilter);
                setPage(1);
              }}
              aria-label="Filter by type"
              className="h-9 w-[220px] appearance-none rounded-lg bg-white px-3 pr-9 text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] outline-none ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
            >
              {typeFilters.map((filter) => (
                <option key={filter.id} value={filter.id}>
                  {filter.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              width={16}
              height={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]"
            />
          </div>
        </div>

        <SecondaryButton onClick={() => setTimerOpen(true)}>
          <Clock width={16} height={16} className="text-[#667085]" />
          Driver Wait Timer ({waitMinutes} min)
        </SecondaryButton>
      </div>

      <div className="min-w-0 overflow-x-auto">
        <div className="min-w-[1180px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {columns.map((column) => (
              <HeaderCell key={column.key}>
                {column.key === "status" ? (
                  <button
                    onClick={() => setSortAscending((current) => !current)}
                    aria-label={`Sort by status, currently ${sortAscending ? "ascending" : "descending"}`}
                    className="flex items-center gap-1 rounded-md transition duration-100 ease-linear hover:text-brand"
                  >
                    <span>{column.label}</span>
                    <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                  </button>
                ) : (
                  <span>{column.label}</span>
                )}
              </HeaderCell>
            ))}
          </div>

          {visibleRows.length > 0 ? (
            <div>
              {visibleRows.map((delivery, index) => (
                <Link
                  key={delivery.id}
                  href={`/failed-deliveries/${delivery.id}`}
                  className={`grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#f9fafb] ${
                    index !== visibleRows.length - 1 ? "border-b border-[#d5dde2]" : ""
                  }`}
                >
                  <Cell>{delivery.bookingId}</Cell>
                  <Cell>{delivery.tracking}</Cell>
                  <Cell>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium text-[#22292f]">{delivery.passengerName}</p>
                      <p className="truncate text-[12px] text-[#859bab]">{delivery.passengerPhone}</p>
                    </div>
                  </Cell>
                  <Cell>
                    <span className="truncate">{delivery.driverName}</span>
                  </Cell>
                  <Cell>
                    <FailedDeliveryStatusBadge status={delivery.status} />
                  </Cell>
                  <Cell>
                    {delivery.attemptsMade}/{delivery.attemptsAllowed}
                  </Cell>
                  <Cell>
                    <span className="line-clamp-2 leading-5">{delivery.pendingAction}</span>
                  </Cell>
                </Link>
              ))}
            </div>
          ) : (
            <div className="grid min-h-32 place-items-center rounded-lg border border-dashed border-[#cfd8e3] bg-[#fcfcfd] px-4 text-center">
              <div>
                <p className="text-[14px] font-semibold text-[#344054]">No failed deliveries found</p>
                <p className="mt-1 text-[12px] font-medium text-[#667085]">
                  Try a different search term or type filter.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <TablePagination
        total={rows.length}
        itemLabel="deliveries"
        page={safePage}
        pageCount={pageCount}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />

      <DriverWaitTimerModal
        open={timerOpen}
        onOpenChange={setTimerOpen}
        minutes={waitMinutes}
        onSave={setWaitMinutes}
      />
    </div>
  );
}

function HeaderCell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-9 min-w-0 items-center gap-1 px-3 text-[14px] font-medium whitespace-nowrap text-[#22292f]">
      {children}
    </div>
  );
}

function Cell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[52px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f]">
      {children}
    </div>
  );
}

export type { FailedDelivery };
