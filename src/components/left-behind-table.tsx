"use client";

import { useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Tabs } from "@/components/base/tabs";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { LEFT_BEHIND_REQUESTS, type LeftBehindRequest } from "@/data";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(108px,0.75fr)_minmax(52px,0.35fr)_minmax(88px,0.55fr)_minmax(160px,1.05fr)_minmax(126px,0.8fr)_minmax(48px,0.35fr)_minmax(128px,0.85fr)_minmax(126px,0.8fr)_minmax(220px,1.35fr)_minmax(64px,0.35fr)]";

const columns = [
  { key: "tracerId", label: "World Tracer ID" },
  { key: "cost", label: "Cost" },
  { key: "bookingId", label: "Booking ID" },
  { key: "customer", label: "Customer Details" },
  { key: "status", label: "Service Status" },
  { key: "bags", label: "Bags" },
  { key: "organization", label: "Organizations" },
  { key: "airport", label: "Airport" },
  { key: "pickup", label: "Pickup/Drop-off" },
  { key: "actions", label: "Actions", align: "center" },
];

const leftBehindStatusMeta: Record<
  LeftBehindRequest["status"],
  { label: string; tone: StatusBadgeTone }
> = {
  completed: { label: "Completed", tone: "Delivered" },
  cancelled: { label: "Cancelled", tone: "Delivery Failed" },
  "in-progress": { label: "In Progress", tone: "Bag Details Required" },
};

type ServiceStatusFilter = LeftBehindRequest["status"] | "all";

const serviceStatusTabs: Array<{ id: ServiceStatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "completed", label: "Completed" },
  { id: "in-progress", label: "In Progress" },
  { id: "cancelled", label: "Cancelled" },
];

function PrimaryButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...props}
      className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-brand px-3 py-2 text-[14px] font-semibold whitespace-nowrap text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition duration-100 ease-linear hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

function SecondaryButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...props}
      className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-white px-3 py-2 text-[14px] font-semibold whitespace-nowrap text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

function LeftBehindStatusBadge({ status }: { status: LeftBehindRequest["status"] }) {
  const meta = leftBehindStatusMeta[status];
  return <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>;
}

export function LeftBehindTable() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<ServiceStatusFilter>("all");
  const filteredRequests = LEFT_BEHIND_REQUESTS.map((request, originalIndex) => ({
    request,
    originalIndex,
  })).filter(({ request }) => statusFilter === "all" || request.status === statusFilter);

  const getRequestHref = (request: LeftBehindRequest, index: number) =>
    `/left-behind/${encodeURIComponent(
      `left-behind-${index}-${request.customer.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    )}`;

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex h-9 w-[420px] max-w-full items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
            <Search width={16} height={16} className="text-[#98a2b3]" />
            <input
              placeholder="Booking ID, Tracer ID"
              className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
            />
          </div>

          <div className="flex items-center gap-2">
            <SecondaryButton>Left Behind Analytics</SecondaryButton>
            <PrimaryButton onClick={() => router.push("/left-behind/add")}>Add Left Behind Request</PrimaryButton>
          </div>
        </div>

        <Tabs
          selectedKey={statusFilter}
          onSelectionChange={(key) => setStatusFilter(key as ServiceStatusFilter)}
          className="w-fit"
        >
          <Tabs.List
            type="button-minimal"
            aria-label="Filter left behind requests by service status"
            className="w-fit"
          >
            {serviceStatusTabs.map((tab) => (
              <Tabs.Item key={tab.id} id={tab.id}>
                {tab.label}
              </Tabs.Item>
            ))}
          </Tabs.List>
        </Tabs>
      </div>

      <div className="min-w-0 overflow-x-auto">
        <div className="min-w-[1040px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {columns.map((column) => (
              <HeaderCell key={column.key} className={column.align === "center" ? "justify-center text-center" : ""}>
                {column.label && (
                  <>
                    <span>{column.label}</span>
                    <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                  </>
                )}
              </HeaderCell>
            ))}
          </div>

          <div className="rounded-xl">
            {filteredRequests.map(({ request, originalIndex }, index) => (
              <div
                key={`${request.tracerId}-${request.customer}-${index}`}
                className={`grid w-full ${COLS} items-center ${
                  index !== filteredRequests.length - 1 ? "border-b border-[#d5dde2]" : ""
                }`}
              >
                <Cell>{request.tracerId}</Cell>
                <Cell>{request.cost}</Cell>
                <Cell>{request.bookingId}</Cell>
                <Cell>
                  <div>
                    <p className="text-[14px] font-medium text-[#22292f]">{request.customer}</p>
                    <p className="text-[12px] text-[#859bab]">{request.phone}</p>
                  </div>
                </Cell>
                <Cell>
                  <LeftBehindStatusBadge status={request.status} />
                </Cell>
                <Cell>{request.bags}</Cell>
                <Cell>
                  <span className="truncate">{request.organization}</span>
                </Cell>
                <Cell>
                  <span className="line-clamp-2 leading-5">{request.airport}</span>
                </Cell>
                <Cell>
                  <div className="min-w-0 leading-[1.5]">
                    <p className="truncate">Pickup: {request.pickup}</p>
                    <p className="truncate">Drop-off: {request.dropoff}</p>
                  </div>
                </Cell>
                <Cell className="justify-center">
                  <TableActionsMenu label={request.customer} viewHref={getRequestHref(request, originalIndex)} />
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

function HeaderCell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex h-9 min-w-0 items-center gap-1 px-2.5 text-[13px] font-semibold whitespace-nowrap text-[#344054] ${className}`}>
      {children}
    </div>
  );
}

function Cell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex min-h-[50px] min-w-0 items-center px-2.5 py-2 text-[13px] font-medium text-[#22292f] ${className}`}>
      {children}
    </div>
  );
}
