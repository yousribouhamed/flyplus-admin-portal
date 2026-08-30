"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Tabs } from "@/components/base/tabs";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { TablePagination } from "@/components/table-pagination";
import { readCancellations } from "@/lib/cancellations-store";
import { CANCELLATION_REASONS } from "@/lib/refund-rules";
import type { CancellationRecord, CancellationRefundStatus } from "@/data";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(120px,0.8fr)_minmax(90px,0.6fr)_minmax(150px,1fr)_minmax(220px,1.4fr)_minmax(120px,0.7fr)_minmax(130px,0.8fr)_minmax(150px,0.9fr)_minmax(160px,1fr)]";

const columns = [
  "Booking Ref",
  "Type",
  "Customer",
  "Reason",
  "Refund",
  "Refund Status",
  "Admin",
  "Date",
];

type StatusFilter = "all" | CancellationRefundStatus;

const statusTabs: Array<{ id: StatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "refunded", label: "Refunded" },
  { id: "processing", label: "Processing" },
  { id: "none", label: "No Refund" },
];

const refundStatusMeta: Record<CancellationRefundStatus, { label: string; tone: StatusBadgeTone }> = {
  refunded: { label: "Refunded", tone: "Delivered" },
  processing: { label: "Processing", tone: "Pending" },
  none: { label: "No refund", tone: "Critical" },
};

function SarIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 67 75" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="SAR">
      <path d="M39.0264 10.8058C41.8394 7.64808 43.5682 6.23042 46.9637 4.43809V57.0198L39.0264 58.66V10.8058Z" fill="currentColor" />
      <path d="M64.387 37.2414C66.0325 33.7681 66.2261 32.2244 66.6667 28.6613L5.82523 41.8724C4.38244 45.0862 3.91802 46.8827 3.69568 50.0733L64.387 37.2414Z" fill="currentColor" />
      <path d="M64.387 53.3469C66.0325 49.8736 66.2261 48.33 66.6667 44.7668L39.3168 50.5557C39.1232 53.7395 39.3455 55.3729 39.1232 58.5635L64.387 53.3469Z" fill="currentColor" />
      <path d="M64.387 69.4502C66.0325 65.9769 66.2261 64.4332 66.6667 60.8701L41.7367 66.2819C40.4783 68.0186 39.7039 70.913 39.1232 74.6668L64.387 69.4502Z" fill="currentColor" />
      <path d="M24.7973 63.9664C27.2172 60.9755 29.7339 57.2128 31.4762 54.1255L2.12954 60.4864C0.686757 63.7002 0.222341 65.4967 0 68.6872L24.7973 63.9664Z" fill="currentColor" />
      <path d="M23.539 6.3677C26.352 3.20999 28.0808 1.79233 31.4763 0V54.3184L23.539 55.9585V6.3677Z" fill="currentColor" />
    </svg>
  );
}

export function CancellationHistoryBoard() {
  const [records, setRecords] = useState<CancellationRecord[]>([]);
  const [tab, setTab] = useState<StatusFilter>("all");
  const [reason, setReason] = useState<string>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    setRecords(readCancellations());
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records
      .filter((r) => (tab === "all" ? true : r.refundStatus === tab))
      .filter((r) => (reason === "all" ? true : r.reasonCategory === reason))
      .filter(
        (r) =>
          !q ||
          r.bookingRef.toLowerCase().includes(q) ||
          r.customer.toLowerCase().includes(q) ||
          r.reason.toLowerCase().includes(q) ||
          r.admin.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q),
      );
  }, [records, tab, reason, query]);

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
            <Search width={16} height={16} className="text-[#98a2b3]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by reference, customer, or administrator"
              className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
            />
          </div>
          <p className="text-[14px] font-medium text-[#667085]">
            <span className="font-semibold text-[#22292f]">{filtered.length}</span> cancellation
            {filtered.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#eaecf0] pt-3">
          <Tabs
            selectedKey={tab}
            onSelectionChange={(key) => setTab(key as StatusFilter)}
            className="w-fit shrink-0"
          >
            <Tabs.List type="button-minimal" aria-label="Filter by refund status" className="w-fit self-start">
              {statusTabs.map((item) => (
                <Tabs.Item key={item.id} id={item.id}>
                  {item.label}
                </Tabs.Item>
              ))}
            </Tabs.List>
          </Tabs>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="relative w-full sm:w-[240px]">
              <span className="sr-only">Filter by reason</span>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-10 w-full appearance-none rounded-lg bg-white px-3 pr-9 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] outline-none ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] focus:ring-2 focus:ring-brand"
              >
                <option value="all">All reasons</option>
                {CANCELLATION_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              <ChevronsUpDown
                width={16}
                height={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]"
              />
            </label>

            <button className="flex h-10 items-center justify-between gap-2 rounded-lg bg-white px-3.5 text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] sm:w-[200px]">
              <span>Date range</span>
              <Calendar width={16} height={16} className="shrink-0 text-[#98a2b3]" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="overflow-x-auto">
          <div className="min-w-[1160px]">
            <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
              {columns.map((label) => (
                <HeaderCell key={label}>
                  <span>{label}</span>
                  <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                </HeaderCell>
              ))}
            </div>

            <div className="rounded-xl">
              {filtered.length === 0 ? (
                <div className="flex min-h-[120px] items-center justify-center text-[14px] text-[#667085]">
                  No cancellations match your filters.
                </div>
              ) : (
                filtered.map((record, index) => (
                  <div
                    key={record.id}
                    className={`grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                      index !== filtered.length - 1 ? "border-b border-[#d5dde2]" : ""
                    }`}
                  >
                    <Cell className="font-semibold">{record.bookingRef}</Cell>
                    <Cell className="text-[#475467]">{record.bookingType}</Cell>
                    <Cell>{record.customer}</Cell>
                    <Cell className="text-[#475467]">
                      <span className="line-clamp-2">{record.reason}</span>
                    </Cell>
                    <Cell>
                      {record.refundAmount > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#101828]">
                          <SarIcon className="h-3 w-2.5" />
                          {record.refundAmount.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-[#98a2b3]">—</span>
                      )}
                    </Cell>
                    <Cell>
                      <StatusBadge tone={refundStatusMeta[record.refundStatus].tone}>
                        {refundStatusMeta[record.refundStatus].label}
                      </StatusBadge>
                    </Cell>
                    <Cell className="text-[#475467]">{record.admin}</Cell>
                    <Cell className="text-[#475467]">{record.timestamp}</Cell>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <TablePagination total={filtered.length} itemLabel="cancellations" />
      </div>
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

function Cell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex min-h-[56px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f] ${className}`}>
      {children}
    </div>
  );
}
