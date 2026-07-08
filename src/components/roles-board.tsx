"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { ROLES } from "@/data";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(200px,1fr)_minmax(280px,1.6fr)_minmax(150px,0.8fr)_minmax(110px,0.5fr)]";

const columns = ["Role", "Description", "Number of users", "Actions"];

export function RolesBoard() {
  const [query, setQuery] = useState("");

  const roles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROLES.filter(
      (r) =>
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="flex flex-col gap-5" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-11 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={18} height={18} className="text-[#98a2b3]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#98a2b3]"
          />
        </div>
        <Button iconLeading={Plus}>Add Role</Button>
      </div>

      {/* Filter */}
      <div className="flex justify-end">
        <button className="flex h-10 w-[220px] items-center justify-between gap-2 rounded-lg bg-white px-3.5 text-[14px] font-medium text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
          <span>Role</span>
          <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
        </button>
      </div>

      {/* Table */}
      <div className="flex flex-col gap-4">
        <div className="overflow-x-auto">
          <div className="min-w-[820px]">
            <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
              {columns.map((label) => (
                <HeaderCell key={label}>
                  <span>{label}</span>
                  <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                </HeaderCell>
              ))}
            </div>

            <div className="rounded-xl">
              {roles.length === 0 ? (
                <div className="flex min-h-[120px] items-center justify-center text-[14px] text-[#667085]">
                  No roles match your search.
                </div>
              ) : (
                roles.map((role, index) => (
                  <div
                    key={role.name}
                    className={`relative grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                      index !== roles.length - 1 ? "border-b border-[#d5dde2]" : ""
                    }`}
                  >
                    <Cell className="font-semibold">{role.name}</Cell>
                    <Cell className="text-[#475467]">
                      <span className="truncate">{role.description}</span>
                    </Cell>
                    <Cell>{role.users}</Cell>
                    <Cell>
                      <TableActionsMenu label={role.name} />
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
      className={`flex min-h-[64px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f] ${className}`}
    >
      {children}
    </div>
  );
}
