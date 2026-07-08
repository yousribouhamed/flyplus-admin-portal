"use client";

import type { ReactNode } from "react";
import { Tabs } from "@/components/base/tabs";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { INCIDENTS } from "@/data";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(130px,0.9fr)_minmax(180px,1.05fr)_minmax(180px,1.05fr)_minmax(170px,0.95fr)_minmax(150px,0.85fr)_minmax(170px,0.95fr)_minmax(150px,0.8fr)_minmax(90px,0.5fr)]";

const columns = [
  "ID",
  "Type",
  "Related to",
  "User",
  "Status",
  "Date",
  "Severity",
  "Actions",
];

function StatusTabs() {
  const tabs = ["All", "New", "Open", "In Progress", "Closed", "On Hold"];

  return (
    <Tabs defaultSelectedKey="All" className="w-fit shrink-0">
      <Tabs.List
        type="button-minimal"
        aria-label="Filter incidents by status"
        className="w-fit self-start"
      >
        {tabs.map((tab) => (
          <Tabs.Item key={tab} id={tab}>
            {tab}
          </Tabs.Item>
        ))}
      </Tabs.List>
    </Tabs>
  );
}

export function IncidentsTable() {
  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
            <Search width={16} height={16} className="text-[#98a2b3]" />
            <input
              placeholder="Search"
              className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
            />
          </div>
          <Button iconLeading={Plus}>Add Incident</Button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#eaecf0] pt-3">
          <StatusTabs />
          <button className="flex h-10 w-full items-center justify-between gap-2 rounded-lg bg-white px-3.5 text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] sm:w-[220px]">
            <span>Date range</span>
            <Calendar width={16} height={16} className="shrink-0 text-[#98a2b3]" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1120px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {columns.map((label) => (
              <HeaderCell key={label}>
                <span>{label}</span>
                <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
              </HeaderCell>
            ))}
          </div>

          <div className="rounded-xl">
            {INCIDENTS.map((incident, index) => (
              <div
                key={`${incident.date}-${index}`}
                className={`grid w-full ${COLS} items-center ${
                  index !== INCIDENTS.length - 1 ? "border-b border-[#d5dde2]" : ""
                }`}
              >
                <Cell>{incident.id}</Cell>
                <Cell>{incident.type}</Cell>
                <Cell>
                  <div className="leading-[1.35]">
                    <p>
                      ID: <span className="text-[#7f93a4]">{incident.relatedId}</span>
                    </p>
                    <p>
                      Type: <span className="text-[#7f93a4]">{incident.relatedType}</span>
                    </p>
                  </div>
                </Cell>
                <Cell>{incident.user}</Cell>
                <Cell>
                  <StatusBadge tone={incident.active ? "On Track" : "Critical"}>
                    {incident.active ? "Active" : "Inactive"}
                  </StatusBadge>
                </Cell>
                <Cell>{incident.date}</Cell>
                <Cell>{incident.severity}</Cell>
                <Cell>
                  <TableActionsMenu label={incident.id} />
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
    <div className="flex min-h-[56px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f]">
      {children}
    </div>
  );
}
