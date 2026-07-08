"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { Tabs } from "@/components/base/tabs";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { AGENCY_BOOKINGS, type AgencyBooking } from "@/data";
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(170px,1.1fr)_minmax(190px,1.1fr)_minmax(170px,0.95fr)_minmax(220px,1.2fr)_minmax(170px,0.9fr)_minmax(130px,0.7fr)_minmax(110px,0.6fr)]";

const columns = [
  { key: "bookingType", label: "Booking Type" },
  { key: "name", label: "Name" },
  { key: "serviceType", label: "Service Type" },
  { key: "flights", label: "Flights" },
  { key: "status", label: "Status" },
  { key: "bags", label: "No of bags" },
  { key: "actions", label: "Actions" },
];

const agencyStatusTone: Record<AgencyBooking["status"], StatusBadgeTone> = {
  active: "Scheduled",
  inactive: "Delivery Failed",
};

function AgencyStatusBadge({ status }: { status: AgencyBooking["status"] }) {
  return (
    <StatusBadge tone={agencyStatusTone[status]}>
      {status === "active" ? "Active" : "Inactive"}
    </StatusBadge>
  );
}

function FilterSelect({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <button
      className={`flex h-9 min-w-0 items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-left text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] ${className}`}
    >
      <span className="truncate">{children}</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

function StatusTabs() {
  return (
    <Tabs defaultSelectedKey="all" className="w-fit shrink-0">
      <Tabs.List
        type="button-minimal"
        aria-label="Filter bookings by status"
        className="w-fit"
      >
        <Tabs.Item id="all">All</Tabs.Item>
        <Tabs.Item id="active">Active</Tabs.Item>
        <Tabs.Item id="inactive">Inactive</Tabs.Item>
      </Tabs.List>
    </Tabs>
  );
}

export function AgencyBookingsTable() {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Row 1: search + primary CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={16} height={16} className="text-[#98a2b3]" />
          <input
            placeholder="Search"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
          />
        </div>
        <Button onClick={() => router.push("/agency-booking/add")}>Add Booking</Button>
      </div>

      {/* Row 2: tabs (left) + filters (right) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusTabs />
        <div className="flex flex-wrap items-center gap-2.5">
          <FilterSelect className="w-[150px]">Travel Agency</FilterSelect>
          <FilterSelect className="w-[150px]">Booking Type</FilterSelect>
          <FilterSelect className="w-[150px]">Service Type</FilterSelect>
          <button className="flex h-9 w-[230px] min-w-0 items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
            <span className="truncate">DD/MM/YYYY - DD/MM/YYYY</span>
            <Calendar width={16} height={16} className="shrink-0 text-[#98a2b3]" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1120px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {columns.map((column) => (
              <HeaderCell key={column.key}>
                <span>{column.label}</span>
                <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
              </HeaderCell>
            ))}
          </div>

          <div className="rounded-xl">
            {AGENCY_BOOKINGS.map((booking, index) => (
              <div
                key={`${booking.name}-${booking.flights}`}
                className={`grid w-full ${COLS} items-center ${
                  index !== AGENCY_BOOKINGS.length - 1 ? "border-b border-[#d5dde2]" : ""
                }`}
              >
                <Cell>{booking.bookingType}</Cell>
                <Cell>{booking.name}</Cell>
                <Cell>{booking.serviceType}</Cell>
                <Cell>{booking.flights}</Cell>
                <Cell>
                  <AgencyStatusBadge status={booking.status} />
                </Cell>
                <Cell>{booking.bags}</Cell>
                <Cell>
                  <TableActionsMenu label={booking.name} />
                </Cell>
              </div>
            ))}
          </div>
        </div>
      </div>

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

function HeaderCell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-9 min-w-0 items-center gap-1 px-3 text-[14px] font-medium whitespace-nowrap text-[#22292f]">
      {children}
    </div>
  );
}

function Cell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[46px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f]">
      {children}
    </div>
  );
}
