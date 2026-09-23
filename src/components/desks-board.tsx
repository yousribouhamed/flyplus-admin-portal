"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { StatusBadge } from "@/components/status-badge";
import { Tabs } from "@/components/base/tabs";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TablePagination } from "@/components/table-pagination";
import { DeleteConfirmationModal } from "@/components/delete-confirmation-modal";
import { DESKS, type Desk, type DeskStatus } from "@/data";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  Search,
} from "@/icons";
import { useDeletedIds } from "@/hooks/use-deleted-ids";

const COLS =
  "grid-cols-[minmax(240px,1.3fr)_minmax(280px,1.5fr)_minmax(120px,0.7fr)_minmax(210px,1fr)_minmax(140px,0.8fr)_minmax(90px,0.5fr)]";

const columns = [
  "Airport Name",
  "Airport Associated",
  "Type",
  "Number Of Employees Added",
  "Status",
  "Actions",
];

type TabKey = "all" | "active" | "inactive";

function DeskStatusBadge({ status }: { status: DeskStatus }) {
  return status === "active" ? (
    <StatusBadge tone="On Track">Active</StatusBadge>
  ) : (
    <StatusBadge tone="Critical">Inactive</StatusBadge>
  );
}

export function DesksBoard() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [allDesks, setAllDesks] = useState(DESKS);
  const deletedRows = useDeletedIds("desk");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const desks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allDesks.filter((d) => !deletedRows.has(String(DESKS.indexOf(d)))).filter((d) => (tab === "all" ? true : d.status === tab)).filter(
      (d) =>
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.airport.toLowerCase().includes(q) ||
        d.type.toLowerCase().includes(q),
    );
  }, [allDesks, deletedRows, tab, query]);

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={16} height={16} className="text-[#98a2b3]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by desk name or airport"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
          />
        </div>
        <Button iconLeading={Plus} onClick={() => router.push("/desks/add")}>Add Desk</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          selectedKey={tab}
          onSelectionChange={(key) => setTab(key as TabKey)}
          className="w-fit shrink-0"
        >
          <Tabs.List
            type="button-minimal"
            aria-label="Filter desks by status"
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
          <div className="min-w-[1080px]">
            <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
              {columns.map((label) => (
                <HeaderCell key={label}>
                  <span>{label}</span>
                  <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                </HeaderCell>
              ))}
            </div>

            <div className="rounded-xl">
              {desks.length === 0 ? (
                <div className="flex min-h-[120px] items-center justify-center text-[14px] text-[#667085]">
                  No desks match your filters.
                </div>
              ) : (
                desks.map((desk, index) => {
                  const deskIndex = DESKS.indexOf(desk);
                  return (
                  <div
                    key={`${deskIndex}-${desk.name}`}
                    className={`grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                      index !== desks.length - 1 ? "border-b border-[#d5dde2]" : ""
                    }`}
                  >
                    <Cell className="font-semibold">
                      <span className="truncate">{desk.name}</span>
                    </Cell>
                    <Cell className="text-[#475467]">
                      <span className="truncate">{desk.airport}</span>
                    </Cell>
                    <Cell>{desk.type}</Cell>
                    <Cell>{desk.employees}</Cell>
                    <Cell>
                      <DeskStatusBadge status={desk.status} />
                    </Cell>
                    <Cell>
                      <TableActionsMenu label={desk.name} viewHref={`/desks/${deskIndex}`} onEdit={() => router.push(`/desks/${deskIndex}/edit`)} onDelete={() => setDeleteTarget(desk.name)} />
                    </Cell>
                  </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <TablePagination total={desks.length} itemLabel="desks" />
      </div>
      <DeleteConfirmationModal title="Desk" label={deleteTarget ?? ""} open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }} onDelete={() => { setAllDesks((current) => current.filter((desk) => desk.name !== deleteTarget)); setDeleteTarget(null); }} />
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
