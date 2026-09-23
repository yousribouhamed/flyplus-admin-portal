"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { StatusBadge } from "@/components/status-badge";
import { Tabs } from "@/components/base/tabs";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TablePagination } from "@/components/table-pagination";
import { VEHICLES, type VehicleStatus } from "@/data";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  Search,
} from "@/icons";
import { useDeletedIds } from "@/hooks/use-deleted-ids";

const COLS =
  "grid-cols-[minmax(160px,1fr)_minmax(170px,1.1fr)_minmax(180px,1.1fr)_minmax(180px,1.1fr)_minmax(140px,0.8fr)_minmax(90px,0.5fr)]";

const columns = ["Plate Number", "Vehicle Type", "Vehicle Name", "Cities", "Status", "Actions"];

type TabKey = "all" | "active" | "inactive";

function VehicleStatusBadge({ status }: { status: VehicleStatus }) {
  return status === "active" ? (
    <StatusBadge tone="On Track">Active</StatusBadge>
  ) : (
    <StatusBadge tone="Critical">Inactive</StatusBadge>
  );
}

export function VehiclesBoard() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const deletedRows = useDeletedIds("vehicle");

  const vehicles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VEHICLES.filter((v) => !deletedRows.has(v.plate)).filter((v) => (tab === "all" ? true : v.status === tab)).filter(
      (v) =>
        !q ||
        v.plate.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q) ||
        v.cities.toLowerCase().includes(q),
    );
  }, [tab, deletedRows, query]);

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={16} height={16} className="text-[#98a2b3]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by vehicle name, plate, or city"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
          />
        </div>
        <Button iconLeading={Plus} onClick={() => router.push("/vehicles/add")}>
          Add Vehicle
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          selectedKey={tab}
          onSelectionChange={(key) => setTab(key as TabKey)}
          className="w-fit shrink-0"
        >
          <Tabs.List
            type="button-minimal"
            aria-label="Filter vehicles by status"
            className="w-fit self-start"
          >
            <Tabs.Item id="all">
              All
            </Tabs.Item>
            <Tabs.Item id="active">
              Active
            </Tabs.Item>
            <Tabs.Item id="inactive">
              Inactive
            </Tabs.Item>
          </Tabs.List>
        </Tabs>
      </div>

      {/* Table */}
      <div className="flex flex-col gap-4">
        <div className="overflow-x-auto">
          <div className="min-w-[980px]">
            <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
              {columns.map((label) => (
                <HeaderCell key={label}>
                  <span>{label}</span>
                  <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                </HeaderCell>
              ))}
            </div>

            <div className="rounded-xl">
              {vehicles.length === 0 ? (
                <div className="flex min-h-[120px] items-center justify-center text-[14px] text-[#667085]">
                  No vehicles match your filters.
                </div>
              ) : (
                vehicles.map((vehicle, index) => (
                  <div
                    key={vehicle.plate}
                    className={`grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                      index !== vehicles.length - 1 ? "border-b border-[#d5dde2]" : ""
                    }`}
                  >
                    <Cell className="font-semibold">{vehicle.plate}</Cell>
                    <Cell className="text-[#475467]">{vehicle.type}</Cell>
                    <Cell>{vehicle.name}</Cell>
                    <Cell className="text-[#475467]">
                      <span className="truncate">{vehicle.cities}</span>
                    </Cell>
                    <Cell>
                      <VehicleStatusBadge status={vehicle.status} />
                    </Cell>
                    <Cell>
                      <TableActionsMenu
                        label={vehicle.plate}
                        viewHref={`/vehicles/${encodeURIComponent(vehicle.plate)}`}
                        onEdit={() => router.push(`/vehicles/${encodeURIComponent(vehicle.plate)}/edit`)}
                      />
                    </Cell>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <TablePagination total={vehicles.length} itemLabel="vehicles" />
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
    <div
      className={`flex min-h-[56px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f] ${className}`}
    >
      {children}
    </div>
  );
}
