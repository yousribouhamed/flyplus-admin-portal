"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Tabs } from "@/components/base/tabs";
import { Button } from "@/components/base/button";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import type {
  BatchStatus,
  ControlFlightDetail,
  FlightBatch,
  FlightPassenger,
  PassengerBagStatus,
  StageTone,
} from "@/data";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Clock,
  Download,
  FileText,
  Plane,
  Search,
} from "@/icons";

const riskStyles: Record<ControlFlightDetail["status"], { bg: string; label: string }> = {
  "on-track": { bg: "bg-[#12b76a]", label: "On Track" },
  "at-risk": { bg: "bg-[#f79009]", label: "At Risk" },
  critical: { bg: "bg-[#f04438]", label: "Critical" },
};

const stageBar: Record<StageTone, string> = {
  warning: "bg-[#f79009]",
  info: "bg-[#207ce1]",
  neutral: "bg-[#1f232c]",
  success: "bg-[#12b76a]",
  amber: "bg-[#f5a623]",
};

const passengerBadge: Record<PassengerBagStatus, { label: string; tone: StatusBadgeTone }> = {
  processed: { label: "All Bags Processed", tone: "Delivered" },
  "in-transit": { label: "Bags In Transit", tone: "In Transit" },
  pending: { label: "Pending Entry", tone: "Pending" },
};

const batchTone: Record<BatchStatus, StatusBadgeTone> = {
  "in-progress": "At Risk",
  completed: "On Track",
  delayed: "Critical",
};

const batchLabel: Record<BatchStatus, string> = {
  "in-progress": "In Progress",
  completed: "Completed",
  delayed: "Delayed",
};

export function ControlTowerDetailBoard({ detail }: { detail: ControlFlightDetail }) {
  const [tab, setTab] = useState("overview");
  const [batchQuery, setBatchQuery] = useState("");
  const risk = riskStyles[detail.status];

  return (
    <div className="flex flex-col gap-6 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0b1220] p-6 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              "radial-gradient(120% 140% at 85% 0%, rgba(32,124,225,0.35) 0%, rgba(11,18,32,0) 55%)",
          }}
        />
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold">
              {detail.flight} <span className="text-white/60">—</span> {detail.airline}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-medium text-white/70">
              <span className="inline-flex items-center gap-1.5">
                <Plane width={15} height={15} className="text-white/60" />
                STD {detail.std}
              </span>
              <span className="text-white/30">·</span>
              <span>{detail.date}</span>
              <span className="text-white/30">·</span>
              <span>{detail.pax} pax</span>
            </p>
            <p className="mt-5 text-[14px] font-medium text-white/85">
              {detail.expectedBags} expected bags
              <span className="mx-2 text-white/30">·</span>
              {detail.actualBags} actual bags
            </p>
          </div>

          <div className="flex flex-col items-end gap-3">
            <div className="flex items-center gap-3">
              <span className="text-[15px] font-semibold">
                Screened: {detail.screened}{" "}
                <span className="text-white/50">/ {detail.expectedBags}</span>
              </span>
              <span
                className={`inline-flex h-7 items-center rounded-full px-3 text-[13px] font-semibold text-white ${risk.bg}`}
              >
                {risk.label}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold text-[#344054] shadow-[0_2px_8px_rgba(0,0,0,0.18)]">
              <Clock width={14} height={14} className="text-[#667085]" />
              SLA: {detail.slaRemaining} remaining
            </span>
          </div>
        </div>
      </section>

      {/* Flight manifest */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#eaecf0] bg-[#f9fafb] p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-white text-brand ring-1 ring-[#eaecf0]">
            <FileText width={20} height={20} />
          </span>
          <div>
            <h2 className="text-[16px] font-semibold text-[#101828]">Flight Manifest</h2>
            <p className="text-[13px] font-medium text-[#667085]">
              {detail.flight} · {detail.date} · {detail.passengersCount} passengers ·{" "}
              {detail.bagsCount} bags · Generated {detail.generatedAt}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button color="secondary" iconLeading={Download}>
            Download TXT
          </Button>
          <Button color="secondary" iconLeading={Download}>
            Download CSV
          </Button>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs selectedKey={tab} onSelectionChange={(key) => setTab(key as string)} className="w-fit shrink-0">
          <Tabs.List type="button-minimal" aria-label="Flight detail sections" className="w-fit self-start">
            <Tabs.Item id="overview">Overview</Tabs.Item>
            <Tabs.Item id="passengers">Passenger List</Tabs.Item>
            <Tabs.Item id="batches">Batches</Tabs.Item>
          </Tabs.List>
        </Tabs>

        {tab === "batches" && (
          <div className="ml-auto flex min-w-[280px] flex-1 justify-end">
            <div className="w-full max-w-[520px]">
              <SearchField
                value={batchQuery}
                onChange={setBatchQuery}
                placeholder="Search batch ID, name, pickup point..."
              />
            </div>
          </div>
        )}
      </div>

      {tab === "overview" && <OverviewView detail={detail} />}
      {tab === "passengers" && <PassengerListView passengers={detail.passengers} />}
      {tab === "batches" && (
        <BatchesView batches={detail.batches} query={batchQuery} onQueryChange={setBatchQuery} />
      )}
    </div>
  );
}

/* --------------------------------- overview -------------------------------- */

function OverviewView({ detail }: { detail: ControlFlightDetail }) {
  return (
    <>
      <section>
        <h2 className="text-[18px] font-semibold text-brand">Bag Distribution by Stage</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {detail.stages.map((stage) => (
            <div
              key={stage.stage}
              className="rounded-xl border border-[#eaecf0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.05)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-semibold text-[#101828]">{stage.stage}</span>
                <span className="text-[16px] font-semibold text-[#101828]">{stage.count}</span>
              </div>
              <div className="mt-4 flex items-center gap-2.5">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#eaecf0]">
                  <div
                    className={`h-full rounded-full ${stageBar[stage.tone]}`}
                    style={{ width: `${Math.min(100, (stage.current / stage.total) * 100)}%` }}
                  />
                </div>
                <span className="shrink-0 text-[12px] font-medium text-[#98a2b3]">
                  {stage.current}/{stage.total}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#eaecf0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
        <h2 className="text-[18px] font-semibold text-brand">SLA Countdown</h2>
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {detail.cutoffs.map((cutoff) => (
            <div key={cutoff.label}>
              <p className="text-[14px] font-medium text-[#98a2b3]">{cutoff.label}</p>
              <p className="mt-1.5 text-[18px] font-semibold text-[#101828]">{cutoff.value}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/* ------------------------------ passenger list ----------------------------- */

const passengerCols =
  "grid-cols-[minmax(200px,1.3fr)_minmax(160px,1fr)_minmax(150px,0.9fr)_minmax(140px,0.8fr)_minmax(200px,1.1fr)]";
const passengerColumns = ["Passenger Name", "Passport", "Weight Total", "Bags Entered", "Bag status"];

function PassengerListView({ passengers }: { passengers: FlightPassenger[] }) {
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return passengers.filter(
      (p) => !q || p.name.toLowerCase().includes(q) || p.passport.toLowerCase().includes(q),
    );
  }, [passengers, query]);

  return (
    <div className="flex flex-col gap-4">
      <SearchField value={query} onChange={setQuery} placeholder="Search" />

      <TableFrame minWidth={980} columns={passengerColumns} cols={passengerCols}>
        {rows.map((passenger, index) => (
          <div
            key={index}
            className={`grid w-full ${passengerCols} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
              index !== rows.length - 1 ? "border-b border-[#d5dde2]" : ""
            }`}
          >
            <Cell className="font-semibold">{passenger.name}</Cell>
            <Cell className="text-[#475467]">{passenger.passport}</Cell>
            <Cell className="text-[#475467]">{passenger.weight}</Cell>
            <Cell>{passenger.bagsEntered}</Cell>
            <Cell>
              <PassengerStatusBadge status={passenger.status} />
            </Cell>
          </div>
        ))}
      </TableFrame>

      <Pagination />
    </div>
  );
}

function PassengerStatusBadge({ status }: { status: PassengerBagStatus }) {
  const s = passengerBadge[status];
  return <StatusBadge tone={s.tone}>{s.label}</StatusBadge>;
}

/* --------------------------------- batches --------------------------------- */

const batchCols =
  "grid-cols-[minmax(130px,0.8fr)_minmax(300px,1.9fr)_minmax(90px,0.5fr)_minmax(80px,0.5fr)_minmax(110px,0.6fr)_minmax(100px,0.6fr)_minmax(90px,0.5fr)_minmax(120px,0.7fr)]";
const batchColumns = [
  "Batch ID / Name",
  "Pickup Point",
  "Expected",
  "Actual",
  "Warehouse",
  "Screened",
  "Airport",
  "Status",
];

type BatchTab = "all" | BatchStatus;

const batchTabs: { key: BatchTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "in-progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
  { key: "delayed", label: "Delayed" },
];

function BatchesView({
  batches,
  query,
}: {
  batches: FlightBatch[];
  query: string;
  onQueryChange: (query: string) => void;
}) {
  const [tab, setTab] = useState<BatchTab>("all");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return batches
      .filter((b) => (tab === "all" ? true : b.status === tab))
      .filter(
        (b) =>
          !q ||
          b.id.toLowerCase().includes(q) ||
          b.pickups.some((p) => p.toLowerCase().includes(q)),
      );
  }, [batches, tab, query]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          selectedKey={tab}
          onSelectionChange={(key) => setTab(key as BatchTab)}
          className="w-fit shrink-0"
        >
          <Tabs.List type="button-minimal" aria-label="Filter batches by status" className="w-fit">
            {batchTabs.map((t) => (
              <Tabs.Item key={t.key} id={t.key}>
                {t.label}
              </Tabs.Item>
            ))}
          </Tabs.List>
        </Tabs>

        <div className="ml-auto flex items-center gap-2.5">
          <span className="whitespace-nowrap text-[14px] font-medium text-[#667085]">Grouped by:</span>
          <button className="flex h-10 min-w-[130px] items-center justify-between gap-2 rounded-lg bg-white px-3.5 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
            None
            <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
          </button>
        </div>
      </div>

      <TableFrame minWidth={1240} columns={batchColumns} cols={batchCols}>
        {rows.map((batch, index) => (
          <div
            key={index}
            className={`grid w-full ${batchCols} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
              index !== rows.length - 1 ? "border-b border-[#d5dde2]" : ""
            }`}
          >
            <Cell className="font-semibold">{batch.id}</Cell>
            <Cell>
              <PickupChips pickups={batch.pickups} />
            </Cell>
            <Cell className="text-[#475467]">{batch.expected}</Cell>
            <Cell className="text-[#475467]">{batch.actual}</Cell>
            <Cell className="text-[#475467]">{batch.warehouse}</Cell>
            <Cell className="text-[#475467]">{batch.screened}</Cell>
            <Cell className="text-[#475467]">{batch.airport}</Cell>
            <Cell>
              <StatusBadge tone={batchTone[batch.status]}>{batchLabel[batch.status]}</StatusBadge>
            </Cell>
          </div>
        ))}
      </TableFrame>

      <Pagination />
    </div>
  );
}

function PickupChips({ pickups }: { pickups: string[] }) {
  const visible = pickups.slice(0, 3);
  const remaining = pickups.length - visible.length;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      {visible.map((pickup) => (
        <span
          key={pickup}
          className="max-w-[150px] truncate rounded-md bg-[#f2f4f7] px-2 py-1 text-[12px] font-medium text-[#344054]"
        >
          {pickup}
        </span>
      ))}
      {remaining > 0 && (
        <span className="rounded-md bg-[#f2f4f7] px-2 py-1 text-[12px] font-medium text-[#667085]">
          +{remaining} More
        </span>
      )}
    </div>
  );
}

/* ------------------------------ shared table ------------------------------- */

function TableFrame({
  minWidth,
  columns,
  cols,
  children,
}: {
  minWidth: number;
  columns: string[];
  cols: string;
  children: ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <div style={{ minWidth }}>
        <div className={`grid w-full ${cols} items-center rounded-lg bg-[#eceff2]`}>
          {columns.map((label) => (
            <HeaderCell key={label}>
              <span>{label}</span>
              <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
            </HeaderCell>
          ))}
        </div>
        <div className="rounded-xl">{children}</div>
      </div>
    </div>
  );
}

function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
}) {
  return (
    <div className="flex h-11 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
      <Search width={18} height={18} className="text-[#98a2b3]" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#98a2b3]"
      />
    </div>
  );
}

function Pagination() {
  return (
    <div className="flex items-center justify-between">
      <button className="grid size-9 place-items-center rounded-md border border-[#e4e4e4] text-[#22292f] hover:bg-black/[0.03]">
        <ChevronLeft width={18} height={18} />
      </button>
      <p className="text-[15px] font-medium text-muted">
        Page <span className="text-[#22292f]">1</span> of <span className="text-[#22292f]">10</span>
      </p>
      <button className="grid size-9 place-items-center rounded-md border border-[#e4e4e4] text-[#22292f] hover:bg-black/[0.03]">
        <ChevronRight width={18} height={18} />
      </button>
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
