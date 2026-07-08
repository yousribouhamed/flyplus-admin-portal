"use client";

import { useMemo, useState, type ReactNode } from "react";
import { StatusBadge } from "@/components/status-badge";
import { Tabs } from "@/components/base/tabs";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { AGENTS, type AgentRole, type AgentStatus } from "@/data";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(100px,0.6fr)_minmax(180px,1.1fr)_minmax(180px,1.1fr)_minmax(140px,0.85fr)_minmax(150px,0.9fr)_minmax(190px,1.2fr)_minmax(90px,0.5fr)]";

const columns = [
  "ID",
  "Agent Name",
  "Contact Details",
  "Status",
  "Nationality",
  "Services",
  "Actions",
];

type TabKey = "all" | AgentStatus;
type AgentTypeFilter = "all" | AgentRole;

const statusTabs: Array<{ id: TabKey; label: string }> = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "inactive", label: "Inactive" },
  { id: "pending", label: "Pending" },
];

const agentTypeOptions: Array<{ id: AgentTypeFilter; label: string }> = [
  { id: "all", label: "All Types" },
  { id: "Mover", label: "Mover" },
  { id: "Driver", label: "Driver" },
  { id: "Check-in desk", label: "Check-in desk" },
  { id: "Travel Agent", label: "Travel Agent" },
];

function AgentStatusBadge({ status }: { status: AgentStatus }) {
  if (status === "active") return <StatusBadge tone="On Track">Active</StatusBadge>;
  if (status === "pending") return <StatusBadge tone="Pending">Pending</StatusBadge>;
  return <StatusBadge tone="Critical">Inactive</StatusBadge>;
}

export function AgentManagementBoard() {
  const [tab, setTab] = useState<TabKey>("all");
  const [agentType, setAgentType] = useState<AgentTypeFilter>("all");
  const [query, setQuery] = useState("");

  const agents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AGENTS.filter((a) => (tab === "all" ? true : a.status === tab))
      .filter((a) => (agentType === "all" ? true : a.role === agentType))
      .filter(
      (a) =>
        !q ||
        a.id.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.contact.toLowerCase().includes(q) ||
        a.nationality.toLowerCase().includes(q) ||
        a.service.toLowerCase().includes(q),
    );
  }, [tab, agentType, query]);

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
        <Button iconLeading={Plus}>Add Agent</Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          selectedKey={tab}
          onSelectionChange={(key) => setTab(key as TabKey)}
          className="w-fit shrink-0"
        >
          <Tabs.List
            type="button-minimal"
            aria-label="Filter agents by status"
            className="w-fit self-start"
          >
            {statusTabs.map((item) => (
              <Tabs.Item key={item.id} id={item.id}>
                {item.label}
              </Tabs.Item>
            ))}
          </Tabs.List>
        </Tabs>

        <label className="relative w-full sm:w-[180px]">
          <span className="sr-only">Filter agents by type</span>
          <select
            value={agentType}
            onChange={(event) => setAgentType(event.target.value as AgentTypeFilter)}
            className="h-10 w-full appearance-none rounded-lg bg-white px-3 pr-9 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] outline-none ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] focus:ring-2 focus:ring-brand"
          >
            {agentTypeOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronsUpDown
            width={16}
            height={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]"
          />
        </label>
      </div>

      {/* Table */}
      <div className="flex flex-col gap-4">
        <div className="overflow-x-auto">
          <div className="min-w-[1040px]">
            <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
              {columns.map((label) => (
                <HeaderCell key={label}>
                  <span>{label}</span>
                  <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                </HeaderCell>
              ))}
            </div>

            <div className="rounded-xl">
              {agents.length === 0 ? (
                <div className="flex min-h-[120px] items-center justify-center text-[14px] text-[#667085]">
                  No agents match your filters.
                </div>
              ) : (
                agents.map((agent, index) => (
                  <div
                    key={agent.id}
                    className={`grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                      index !== agents.length - 1 ? "border-b border-[#d5dde2]" : ""
                    }`}
                  >
                    <Cell className="font-semibold">{agent.id}</Cell>
                    <Cell>{agent.name}</Cell>
                    <Cell className="text-[#475467]">{agent.contact}</Cell>
                    <Cell>
                      <AgentStatusBadge status={agent.status} />
                    </Cell>
                    <Cell className="text-[#475467]">{agent.nationality}</Cell>
                    <Cell>
                      <span className="truncate">{agent.service}</span>
                    </Cell>
                    <Cell>
                      <TableActionsMenu label={agent.name} />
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
