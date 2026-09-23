"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { StatusBadge } from "@/components/status-badge";
import { Tabs } from "@/components/base/tabs";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TablePagination } from "@/components/table-pagination";
import { DeleteConfirmationModal } from "@/components/delete-confirmation-modal";
import { TRAVEL_AGENCIES, type AgencyType, type TravelAgency, type TravelAgencyStatus } from "@/data";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  Search,
} from "@/icons";
import { useDeletedIds } from "@/hooks/use-deleted-ids";

const COLS =
  "grid-cols-[minmax(230px,1.4fr)_minmax(220px,1.25fr)_minmax(120px,0.7fr)_minmax(170px,0.95fr)_minmax(90px,0.5fr)]";

/** Grouped per the Figma review: agency identity and branch location each read as one column. */
const columns = ["Agency Details", "Branch Details", "Status", "Primary contact name", "Actions"];

type TabKey = "all" | "active" | "inactive";

function AgencyTypeBadge({ type }: { type: AgencyType }) {
  return type === "Service Partner" ? (
    <StatusBadge tone="Service Partner">Service Partner</StatusBadge>
  ) : (
    <StatusBadge tone="Scheduled">Travel Agency</StatusBadge>
  );
}

function AgencyStatusBadge({ status }: { status: TravelAgencyStatus }) {
  return status === "active" ? (
    <StatusBadge tone="On Track">Active</StatusBadge>
  ) : (
    <StatusBadge tone="Critical">Inactive</StatusBadge>
  );
}

export function TravelAgencyBoard() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<TravelAgency[]>(TRAVEL_AGENCIES);
  const deletedRows = useDeletedIds("agency");
  const [deleteTarget, setDeleteTarget] = useState<TravelAgency | null>(null);

  const agencies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((a) => !deletedRows.has(a.agency)).filter((a) => (tab === "all" ? true : a.status === tab)).filter(
      (a) =>
        !q ||
        a.agency.toLowerCase().includes(q) ||
        a.branch.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.agencyType.toLowerCase().includes(q) ||
        a.contact.toLowerCase().includes(q),
    );
  }, [rows, deletedRows, tab, query]);

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={16} height={16} className="text-[#98a2b3]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by agency name, type, or city"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
          />
        </div>
        <Button iconLeading={Plus} onClick={() => router.push("/travel-agency/add")}>
          Add Agency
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
            aria-label="Filter agencies by status"
            className="w-fit self-start"
          >
            <Tabs.Item id="all">All</Tabs.Item>
            <Tabs.Item id="active">Active</Tabs.Item>
            <Tabs.Item id="inactive">Inactive</Tabs.Item>
          </Tabs.List>
        </Tabs>
      </div>

      {/* Table */}
      <div className="flex flex-col gap-4">
        <div className="overflow-x-auto">
          <div className="min-w-[1020px]">
            <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
              {columns.map((label) => (
                <HeaderCell key={label}>
                  <span>{label}</span>
                  <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                </HeaderCell>
              ))}
            </div>

            <div className="rounded-xl">
              {agencies.length === 0 ? (
                <div className="flex min-h-[120px] items-center justify-center text-[14px] text-[#667085]">
                  No agencies match your search.
                </div>
              ) : (
                agencies.map((agency, index) => (
                  <div
                    key={index}
                    className={`grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                      index !== agencies.length - 1 ? "border-b border-[#d5dde2]" : ""
                    }`}
                  >
                    <Cell>
                      <div className="flex min-w-0 flex-col items-start gap-1.5">
                        <span className="max-w-full truncate font-semibold">{agency.agency}</span>
                        <AgencyTypeBadge type={agency.agencyType} />
                      </div>
                    </Cell>
                    <Cell>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-medium text-[#22292f]">{agency.branch}</p>
                        <p className="truncate text-[12px] text-[#859bab]">
                          {agency.city}, {agency.country}
                        </p>
                      </div>
                    </Cell>
                    <Cell>
                      <AgencyStatusBadge status={agency.status} />
                    </Cell>
                    <Cell>
                      <span className="truncate">{agency.contact}</span>
                    </Cell>
                    <Cell>
                      <TableActionsMenu
                        label={agency.agency}
                        viewHref={`/travel-agency/${encodeURIComponent(agency.agency)}`}
                        onEdit={() => router.push(`/travel-agency/${encodeURIComponent(agency.agency)}/edit`)}
                        onDelete={() => setDeleteTarget(agency)}
                      />
                    </Cell>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <TablePagination total={agencies.length} itemLabel="agencies" />
      </div>

      <DeleteConfirmationModal
        title="Agency"
        label={deleteTarget?.agency ?? ""}
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onDelete={() => {
          if (!deleteTarget) return;
          setRows((current) => current.filter((item) => item.agency !== deleteTarget.agency));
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
    <div
      className={`flex min-h-[56px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f] ${className}`}
    >
      {children}
    </div>
  );
}
