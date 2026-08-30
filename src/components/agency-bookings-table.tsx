"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { Tabs } from "@/components/base/tabs";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TablePagination } from "@/components/table-pagination";
import { DeleteConfirmationModal } from "@/components/delete-confirmation-modal";
import {
  AGENCY_BOOKINGS,
  bookingServiceLabels,
  type AgencyBooking,
  type BookingService,
} from "@/data";
import { isCentralAdmin } from "@/lib/permissions";
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Search,
} from "@/icons";

/**
 * The table has two views. Central Admin sees every agency's bookings, so it
 * gets an Agency Details column; an agent only ever sees their own agency's
 * bookings, which makes that column dead weight — it is the single difference
 * between the two views.
 */
const ADMIN_COLS =
  "grid-cols-[minmax(110px,0.6fr)_minmax(140px,0.8fr)_minmax(130px,0.75fr)_minmax(165px,0.95fr)_minmax(190px,1.05fr)_minmax(130px,0.7fr)_minmax(150px,0.85fr)_minmax(120px,0.6fr)_minmax(90px,0.45fr)]";
const AGENT_COLS =
  "grid-cols-[minmax(110px,0.6fr)_minmax(140px,0.8fr)_minmax(130px,0.75fr)_minmax(165px,0.95fr)_minmax(130px,0.7fr)_minmax(150px,0.85fr)_minmax(120px,0.6fr)_minmax(90px,0.45fr)]";

const columns = [
  { key: "id", label: "Booking ID" },
  { key: "booking", label: "Booking" },
  { key: "bookingType", label: "Booking Type" },
  { key: "passenger", label: "Passenger" },
  { key: "agency", label: "Agency Details", adminOnly: true },
  { key: "service", label: "Service" },
  { key: "flight", label: "Flight" },
  { key: "status", label: "Status" },
  { key: "actions", label: "Actions" },
] satisfies Array<{ key: string; label: string; adminOnly?: boolean }>;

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

function ServiceBadge({ service }: { service: BookingService }) {
  return (
    <span
      title={bookingServiceLabels[service]}
      className="inline-flex items-center rounded-md bg-[#eff6ff] px-2 py-1 text-[12px] font-semibold text-brand"
    >
      {service}
    </span>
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
  const [bookings, setBookings] = useState(() => AGENCY_BOOKINGS.map((booking, originalIndex) => ({ booking, originalIndex })));
  const [deleteTarget, setDeleteTarget] = useState<{ booking: AgencyBooking; originalIndex: number } | null>(null);
  const visibleColumns = columns.filter((column) => isCentralAdmin || !("adminOnly" in column && column.adminOnly));
  const cols = isCentralAdmin ? ADMIN_COLS : AGENT_COLS;

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Row 1: search + primary CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={16} height={16} className="text-[#98a2b3]" />
          <input
            placeholder="Search by booking ID or customer"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
          />
        </div>
        <Button onClick={() => router.push("/agency-booking/add")}>Create Booking</Button>
      </div>

      {/* Row 2: tabs (left) + filters (right) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusTabs />
        <div className="flex flex-wrap items-center gap-2.5">
          {isCentralAdmin && <FilterSelect className="w-[150px]">Agency</FilterSelect>}
          <FilterSelect className="w-[150px]">Booking Type</FilterSelect>
          <FilterSelect className="w-[150px]">Service</FilterSelect>
          <button className="flex h-9 w-[230px] min-w-0 items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
            <span className="truncate">DD/MM/YYYY - DD/MM/YYYY</span>
            <Calendar width={16} height={16} className="shrink-0 text-[#98a2b3]" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className={isCentralAdmin ? "min-w-[1320px]" : "min-w-[1150px]"}>
          <div className={`grid w-full ${cols} items-center rounded-lg bg-[#eceff2]`}>
            {visibleColumns.map((column) => (
              <HeaderCell key={column.key}>
                <span>{column.label}</span>
                <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
              </HeaderCell>
            ))}
          </div>

          <div className="rounded-xl">
            {bookings.map(({ booking, originalIndex }, index) => {
              return (
                <div
                  key={`${booking.id}-${index}`}
                  className={`grid w-full ${cols} items-center ${
                    index !== bookings.length - 1 ? "border-b border-[#d5dde2]" : ""
                  }`}
                >
                  <Cell className="font-semibold">{booking.id}</Cell>

                  <Cell>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#22292f]">{booking.bookingDate}</p>
                      <p className="text-[12px] font-medium text-[#667085]">Created {booking.bookingTime}</p>
                    </div>
                  </Cell>

                  <Cell>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#22292f]">{booking.bookingMode}</p>
                      <p className="text-[12px] font-medium text-[#667085]">
                        {booking.passengers} pax · {booking.bags} bags
                      </p>
                    </div>
                  </Cell>

                  <Cell>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#22292f]">{booking.name}</p>
                      <p className="truncate text-[12px] font-medium text-[#667085]">{booking.phone}</p>
                    </div>
                  </Cell>

                  {isCentralAdmin && (
                    <Cell>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[#22292f]">{booking.agency}</p>
                        <p className="truncate text-[12px] font-medium text-[#667085]">by {booking.createdBy}</p>
                      </div>
                    </Cell>
                  )}

                  <Cell>
                    <div className="grid min-w-0 justify-items-start gap-1">
                      <ServiceBadge service={booking.service} />
                      <span className="truncate text-[12px] font-medium text-[#667085]">
                        {bookingServiceLabels[booking.service]}
                      </span>
                    </div>
                  </Cell>

                  <Cell>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#22292f]">{booking.flights}</p>
                      <p className="truncate text-[12px] font-medium text-[#667085]">{booking.flightTime}</p>
                    </div>
                  </Cell>

                  <Cell>
                    <AgencyStatusBadge status={booking.status} />
                  </Cell>

                  <Cell>
                    <TableActionsMenu
                      label={booking.name}
                      viewHref={`/agency-booking/${originalIndex}`}
                      onEdit={() => router.push(`/agency-booking/${originalIndex}/edit`)}
                      onDelete={() => setDeleteTarget({ booking, originalIndex })}
                    />
                  </Cell>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <TablePagination total={bookings.length} itemLabel="agency bookings" />

      <DeleteConfirmationModal
        title="Agency Booking"
        label={deleteTarget?.booking.name ?? ""}
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        onDelete={() => {
          if (!deleteTarget) return;
          setBookings((current) => current.filter((entry) => entry.originalIndex !== deleteTarget.originalIndex));
          setDeleteTarget(null);
        }}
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

function Cell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex min-h-[46px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f] ${className}`}>
      {children}
    </div>
  );
}
