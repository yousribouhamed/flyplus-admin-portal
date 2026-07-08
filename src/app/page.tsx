"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import BookingsTable, { type BookingStatusFilter } from "@/components/BookingsTable";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/base/button";
import { Tabs } from "@/components/base/tabs";
import { LiveUpdateStatus } from "@/components/live-update-status";
import { Calendar, ChevronDown, Search } from "@/icons";

const statusTabs: Array<{ id: BookingStatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "completed", label: "Completed" },
  { id: "active", label: "Active" },
  { id: "pending", label: "Payment Pending" },
  { id: "delivery", label: "Out for delivery" },
  { id: "cancelled", label: "Cancelled" },
];

function FilterSelect({ children }: { children: ReactNode }) {
  return (
    <button className="flex h-9 min-w-[170px] items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
      <span className="truncate">{children}</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

function DateRangeField() {
  return (
    <button className="flex h-9 w-[230px] min-w-0 items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
      <span className="truncate">Date range</span>
      <Calendar width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

export default function Page() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<BookingStatusFilter>("all");
  const [selectedBookings, setSelectedBookings] = useState(0);

  return (
    <AppShell activeSubItem="Customer Booking">
      {/* toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3"
        style={{ fontFamily: "var(--font-ui)" }}
      >
        <div className="flex h-11 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={18} height={18} className="text-[#98a2b3]" />
          <input
            placeholder="Search"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#98a2b3]"
          />
        </div>
        <div className="flex items-center gap-2.5">
          <LiveUpdateStatus label="Booking list" />
          <Button color="secondary">
            {selectedBookings > 0 ? `Export (${selectedBookings})` : "Export"}
          </Button>
          <Button color="primary" onClick={() => router.push("/customer-booking/analytics")}>
            Booking Analytics
          </Button>
        </div>
      </div>

      <div
        className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#eaecf0] pt-3"
        style={{ fontFamily: "var(--font-ui)" }}
      >
        <Tabs
          selectedKey={statusFilter}
          onSelectionChange={(key) => setStatusFilter(key as BookingStatusFilter)}
          className="w-fit shrink-0"
        >
          <Tabs.List
            type="button-minimal"
            aria-label="Filter customer bookings by status"
            className="w-fit self-start"
          >
            {statusTabs.map((tab) => (
              <Tabs.Item key={tab.id} id={tab.id}>
                {tab.label}
              </Tabs.Item>
            ))}
          </Tabs.List>
        </Tabs>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <DateRangeField />
          <FilterSelect>All Services</FilterSelect>
        </div>
      </div>

      <div className="mt-6">
        <BookingsTable
          statusFilter={statusFilter}
          onSelectedCountChange={setSelectedBookings}
        />
      </div>
    </AppShell>
  );
}
