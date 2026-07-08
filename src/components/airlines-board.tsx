"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/base/button";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { ACTIVITY_LOGS, AIRLINE_LINKS } from "@/data";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ExternalLink,
  Plus,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(200px,1.4fr)_minmax(150px,0.9fr)_minmax(180px,1fr)_minmax(170px,1fr)_minmax(110px,0.6fr)]";

const columns = [
  "Airline Name",
  "IATA Code",
  "Instruction Link (URL)",
  "Last Updated",
  "Actions",
];

function AirlinesTable() {
  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto">
        <div className="min-w-[880px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {columns.map((label) => (
              <HeaderCell key={label}>
                <span>{label}</span>
                <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
              </HeaderCell>
            ))}
          </div>

          <div className="rounded-xl">
            {AIRLINE_LINKS.map((airline, index) => (
              <div
                key={airline.iata}
                className={`relative grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                  index !== AIRLINE_LINKS.length - 1
                    ? "border-b border-[#d5dde2]"
                    : ""
                }`}
              >
                <Cell className="font-semibold">{airline.name}</Cell>
                <Cell>{airline.iata}</Cell>
                <Cell>
                  <a
                    href={airline.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${airline.name} instructions`}
                    className="grid size-8 place-items-center rounded-md text-brand ring-1 ring-inset ring-[#d0d5dd] transition duration-100 ease-linear hover:bg-[#eff8ff]"
                  >
                    <ExternalLink width={16} height={16} />
                  </a>
                </Cell>
                <Cell className="text-[#475467]">{airline.lastUpdated}</Cell>
                <Cell>
                  <TableActionsMenu label={airline.name} />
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

function LogsPanel() {
  return (
    <div className="rounded-2xl border border-[#eaecf0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <h2 className="text-[16px] font-semibold text-brand">Logs</h2>
      <ul className="mt-3 flex flex-col">
        {ACTIVITY_LOGS.map((log, index) => (
          <li
            key={index}
            className={`flex items-center gap-3 py-3 ${
              index !== ACTIVITY_LOGS.length - 1 ? "border-b border-[#f2f4f7]" : ""
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={log.avatar}
              alt={log.user}
              className="size-8 shrink-0 rounded-full object-cover"
            />
            <p className="min-w-0 flex-1 truncate text-[14px] text-[#344054]">
              <span className="font-semibold text-[#101828]">{log.user}</span>{" "}
              <span className="text-[#667085]">{log.action}</span>{" "}
              <span className="font-medium">{log.target}</span>
            </p>
            <span className="shrink-0 text-[13px] text-[#98a2b3]">{log.time}</span>
            <TableActionsMenu label={log.target} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AirlinesBoard() {
  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={16} height={16} className="text-[#98a2b3]" />
          <input
            placeholder="Search"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
          />
        </div>

        <Button iconLeading={Plus}>Add Airline Link</Button>
      </div>

      <AirlinesTable />
      <LogsPanel />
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
