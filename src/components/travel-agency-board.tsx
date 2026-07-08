"use client";

import { useMemo, useState, type ReactNode } from "react";
import { StatusBadge } from "@/components/status-badge";
import { Tabs } from "@/components/base/tabs";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TRAVEL_AGENCIES, type TravelAgencyStatus } from "@/data";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(190px,1.2fr)_minmax(170px,1fr)_minmax(160px,1fr)_minmax(150px,0.9fr)_minmax(130px,0.8fr)_minmax(180px,1.1fr)_minmax(90px,0.5fr)]";

const columns = [
  "Agency Name",
  "Branch Name",
  "Country",
  "City",
  "Status",
  "Primary contact name",
  "Actions",
];

type TabKey = "all" | "active" | "inactive";

function AgencyStatusBadge({ status }: { status: TravelAgencyStatus }) {
  return status === "active" ? (
    <StatusBadge tone="On Track">Active</StatusBadge>
  ) : (
    <StatusBadge tone="Critical">Inactive</StatusBadge>
  );
}

export function TravelAgencyBoard() {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");

  const agencies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TRAVEL_AGENCIES.filter((a) => (tab === "all" ? true : a.status === tab)).filter(
      (a) =>
        !q ||
        a.agency.toLowerCase().includes(q) ||
        a.branch.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.contact.toLowerCase().includes(q),
    );
  }, [tab, query]);

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={16} height={16} className="text-[#98a2b3]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
          />
        </div>
        <Button iconLeading={Plus}>Add Travel Agency</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          selectedKey={tab}
          onSelectionChange={(key) => setTab(key as TabKey)}
          className="w-fit shrink-0"
        >
          <Tabs.List
            type="button-minimal"
            aria-label="Filter travel agencies by status"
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
              {agencies.length === 0 ? (
                <div className="flex min-h-[120px] items-center justify-center text-[14px] text-[#667085]">
                  No travel agencies match your search.
                </div>
              ) : (
                agencies.map((agency, index) => (
                  <div
                    key={index}
                    className={`grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                      index !== agencies.length - 1 ? "border-b border-[#d5dde2]" : ""
                    }`}
                  >
                    <Cell className="font-semibold">
                      <span className="truncate">{agency.agency}</span>
                    </Cell>
                    <Cell className="text-[#475467]">
                      <span className="truncate">{agency.branch}</span>
                    </Cell>
                    <Cell className="text-[#475467]">
                      <span className="truncate">{agency.country}</span>
                    </Cell>
                    <Cell className="text-[#475467]">
                      <span className="truncate">{agency.city}</span>
                    </Cell>
                    <Cell>
                      <AgencyStatusBadge status={agency.status} />
                    </Cell>
                    <Cell>
                      <span className="truncate">{agency.contact}</span>
                    </Cell>
                    <Cell>
                      <TableActionsMenu label={agency.agency} />
                    </Cell>
                  </div>
                ))
              )}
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
