"use client";

import { useMemo, useState } from "react";
import { BriefcaseBusiness, ClipboardList, PlaneTakeoff } from "lucide-react";
import { Tabs } from "@/components/base/tabs";
import { LiveUpdateStatus } from "@/components/live-update-status";
import {
  LIVE_DRIVERS,
  type DriverAvailability,
  type LiveDriver,
  type LiveTaskStatus,
} from "@/data";
import { Search } from "@/icons";

type SearchBy = "driver" | "booking";

const TASK_STATUS_STYLES: Record<LiveTaskStatus, string> = {
  pending: "bg-[#fef3c7] text-[#92400e]",
  "in-progress": "bg-[#ccfbf1] text-[#115e59]",
  completed: "bg-[#dcfce7] text-[#166534]",
};

const TASK_STATUS_LABELS: Record<LiveTaskStatus, string> = {
  pending: "Pending",
  "in-progress": "In progress",
  completed: "Completed",
};

function EmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <svg width="120" height="96" viewBox="0 0 120 96" fill="none" aria-hidden="true">
        <circle cx="58" cy="42" r="22" stroke="#2E90FA" strokeWidth="4" />
        <circle cx="58" cy="42" r="14" stroke="#84CAFF" strokeWidth="3" />
        <path d="m74 58 14 14" stroke="#2E90FA" strokeWidth="4" strokeLinecap="round" />
        <path d="M18 30h14M14 42h10M22 54h12" stroke="#84CAFF" strokeWidth="3" strokeLinecap="round" />
        <path d="M96 26h10M100 38h8" stroke="#84CAFF" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <p className="mt-5 text-[18px] font-semibold text-[#101828]">Search not found</p>
      <p className="mt-1.5 max-w-[280px] text-[14px] text-[#667085]">
        We couldn&apos;t find any driver matching your search. Try a different ID
        or filter.
      </p>
    </div>
  );
}

function DriverCard({
  driver,
  selected,
  onSelect,
}: {
  driver: LiveDriver;
  selected: boolean;
  onSelect: () => void;
}) {
  const isOnJob = driver.availability === "on-job";
  return (
    <button
      onClick={onSelect}
      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition duration-100 ease-linear ${
        selected
          ? "border-brand bg-[#eff8ff] ring-1 ring-brand"
          : "border-[#eaecf0] bg-white hover:border-[#d0d5dd] hover:bg-[#fcfcfd]"
      }`}
    >
      <div className="relative shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={driver.avatar}
          alt={driver.name}
          className="size-11 rounded-full object-cover"
        />
        <span
          className={`absolute bottom-0 right-0 size-3 rounded-full border-2 border-white ${
            isOnJob ? "bg-[#12b76a]" : "bg-[#98a2b3]"
          }`}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[14px] font-semibold text-[#101828]">
            {driver.name}
          </p>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              isOnJob
                ? "bg-[#ecfdf3] text-[#027a48]"
                : "bg-[#f2f4f7] text-[#475467]"
            }`}
          >
            {isOnJob ? "On Job" : "Idle"}
          </span>
        </div>
        <p className="mt-0.5 truncate text-[12px] font-medium text-[#667085]">
          Driver ID: {driver.driverId} · {driver.vehicle}
        </p>

        {isOnJob ? (
          <div className="mt-2.5 border-t border-[#eaecf0] pt-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-1.5">
                <BriefcaseBusiness className="size-3.5 shrink-0 text-[#475467]" aria-hidden="true" />
                <span className="truncate text-[12px] font-semibold text-[#344054]">
                  Job #{driver.job?.id ?? "—"}
                </span>
              </div>
              <span className="shrink-0 text-[11px] font-medium text-[#667085]">
                {driver.job?.tasks.length ?? 0} {(driver.job?.tasks.length ?? 0) === 1 ? "task" : "tasks"}
              </span>
            </div>

            <ol className="mt-2 space-y-0">
              {driver.job?.tasks.map((task, index) => (
                <li
                  key={`${driver.id}-${task.id}`}
                  className={`relative grid grid-cols-[22px_minmax(0,1fr)] gap-2.5 ${
                    index < driver.job!.tasks.length - 1 ? "pb-3" : ""
                  }`}
                >
                  {index < driver.job!.tasks.length - 1 && (
                    <span className="absolute left-[10px] top-5 h-[calc(100%-12px)] w-px bg-[#d0d5dd]" aria-hidden="true" />
                  )}
                  <span className="relative z-10 grid size-[22px] place-items-center rounded-full bg-[#eff8ff] text-[10px] font-bold text-brand">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold text-[#101828]">{task.type}</p>
                        <p className="mt-0.5 text-[10px] font-medium text-[#667085]">Task #{task.id}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${TASK_STATUS_STYLES[task.status]}`}>
                        {TASK_STATUS_LABELS[task.status]}
                      </span>
                    </div>
                    <div className="mt-1.5 flex min-w-0 items-start gap-1.5 text-[11px] text-[#475467]">
                      {index === driver.job!.tasks.length - 1 ? (
                        <PlaneTakeoff className="mt-px size-3 shrink-0" aria-hidden="true" />
                      ) : (
                        <ClipboardList className="mt-px size-3 shrink-0" aria-hidden="true" />
                      )}
                      <p className="min-w-0 leading-4">
                        <span className="font-semibold text-[#344054]">Booking #{task.bookingId}</span>
                        <span className="text-[#98a2b3]"> · </span>
                        <span>{task.bookingType}</span>
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#667085]">
            <span className="size-1.5 rounded-full bg-[#98a2b3]" />
            Available · near {driver.locationLabel}
          </p>
        )}
      </div>
    </button>
  );
}

const LAT_MIN = 24.2385;
const LAT_MAX = 24.2538;
const LNG_MIN = 55.7018;
const LNG_MAX = 55.7162;

function projectDriver(driver: LiveDriver) {
  const x = ((driver.lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * 84 + 8;
  const y = (1 - (driver.lat - LAT_MIN) / (LAT_MAX - LAT_MIN)) * 80 + 10;
  return { x, y };
}

function MapCanvas() {
  return (
    <svg
      className="absolute inset-0 size-full"
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="800" height="600" fill="#eef1f5" />
      {/* blocks */}
      <g fill="#f7f9fc" stroke="#e4e7ec">
        <rect x="40" y="40" width="200" height="150" rx="8" />
        <rect x="40" y="220" width="200" height="150" rx="8" />
        <rect x="560" y="60" width="200" height="180" rx="8" />
        <rect x="590" y="400" width="170" height="150" rx="8" />
        <rect x="60" y="410" width="180" height="140" rx="8" />
      </g>
      {/* park */}
      <path
        d="M300 120c60-40 150-30 170 30s-20 130-90 140-150-20-150-90 10-50 70-80Z"
        fill="#e6f4ea"
        stroke="#cfe9d6"
      />
      {/* roads casing */}
      <g stroke="#e4e7ec" strokeWidth="22" fill="none" strokeLinecap="round">
        <path d="M-20 200 H820" />
        <path d="M470 -20 V620" />
        <path d="M-20 470 L820 380" />
      </g>
      {/* roads */}
      <g stroke="#ffffff" strokeWidth="16" fill="none" strokeLinecap="round">
        <path d="M-20 200 H820" />
        <path d="M470 -20 V620" />
        <path d="M-20 470 L820 380" />
      </g>
      {/* roundabout */}
      <circle cx="470" cy="430" r="46" fill="none" stroke="#e4e7ec" strokeWidth="22" />
      <circle cx="470" cy="430" r="46" fill="none" stroke="#ffffff" strokeWidth="16" />
      <circle cx="470" cy="430" r="20" fill="#e6f4ea" stroke="#cfe9d6" />
    </svg>
  );
}

function MapPanel({
  drivers,
  selectedId,
  onSelect,
}: {
  drivers: LiveDriver[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const selected = drivers.find((d) => d.id === selectedId);

  return (
    <div className="relative h-full min-h-[420px] w-full overflow-hidden rounded-2xl border border-[#eaecf0] bg-[#eef1f5]">
      <MapCanvas />

      {/* Driver pins */}
      {drivers.map((driver) => {
        const { x, y } = projectDriver(driver);
        const isSelected = driver.id === selectedId;
        const isOnJob = driver.availability === "on-job";
        return (
          <button
            key={driver.id}
            onClick={() => onSelect(driver.id)}
            aria-label={driver.name}
            className="absolute -translate-x-1/2 -translate-y-full"
            style={{ left: `${x}%`, top: `${y}%`, zIndex: isSelected ? 20 : 10 }}
          >
            {isSelected ? (
              <span className="flex flex-col items-center">
                <span className="flex items-center gap-1.5 rounded-full bg-white px-2 py-1 shadow-[0_4px_12px_rgba(16,24,40,0.18)] ring-1 ring-[#eaecf0]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={driver.avatar}
                    alt=""
                    className="size-6 rounded-full object-cover"
                  />
                  <span className="pr-1 text-[12px] font-semibold text-[#101828]">
                    {driver.name.split(" ")[0]}
                  </span>
                </span>
                <span className="-mt-0.5 size-2 rotate-45 bg-white shadow-[0_4px_12px_rgba(16,24,40,0.18)]" />
              </span>
            ) : (
              <span
                className={`block size-4 rounded-full border-2 border-white shadow-[0_2px_6px_rgba(16,24,40,0.25)] transition ${
                  isOnJob ? "bg-[#12b76a]" : "bg-[#98a2b3]"
                }`}
              />
            )}
          </button>
        );
      })}

      <LiveUpdateStatus
        label="Driver locations"
        className="pointer-events-none absolute left-4 top-4 rounded-full bg-white/95 shadow-[0_2px_8px_rgba(16,24,40,0.12)] ring-1 ring-[#eaecf0]"
      />

      {/* Zoom controls */}
      <div className="absolute right-4 top-4 flex flex-col overflow-hidden rounded-lg bg-white shadow-[0_2px_8px_rgba(16,24,40,0.12)] ring-1 ring-[#eaecf0]">
        <button className="grid size-9 place-items-center text-[18px] text-[#667085] hover:bg-[#f9fafb]">
          +
        </button>
        <span className="h-px bg-[#eaecf0]" />
        <button className="grid size-9 place-items-center text-[18px] text-[#667085] hover:bg-[#f9fafb]">
          −
        </button>
      </div>

      {/* Selected driver callout */}
      {selected && (
        <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-xl bg-white/97 p-3 shadow-[0_4px_16px_rgba(16,24,40,0.14)] ring-1 ring-[#eaecf0] backdrop-blur">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={selected.avatar}
            alt={selected.name}
            className="size-10 shrink-0 rounded-full object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold text-[#101828]">
              {selected.name}
            </p>
            <p className="truncate text-[12px] text-[#667085]">
              {selected.availability === "on-job"
                ? `Booking #${selected.bookingId} · ETA ${selected.eta}`
                : `Idle · near ${selected.locationLabel}`}
            </p>
          </div>
          <span className="shrink-0 rounded-lg bg-[#eff8ff] px-2.5 py-1 text-[12px] font-semibold text-brand">
            {selected.locationLabel}
          </span>
        </div>
      )}
    </div>
  );
}

export function LiveViewBoard() {
  const [searchBy, setSearchBy] = useState<SearchBy>("driver");
  const [tab, setTab] = useState<DriverAvailability>("on-job");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("d1");

  const counts = useMemo(
    () => ({
      "on-job": LIVE_DRIVERS.filter((d) => d.availability === "on-job").length,
      idle: LIVE_DRIVERS.filter((d) => d.availability === "idle").length,
    }),
    [],
  );

  const drivers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LIVE_DRIVERS.filter((d) => d.availability === tab).filter((d) => {
      if (!q) return true;
      return searchBy === "driver"
        ? d.driverId.toLowerCase().includes(q) ||
            d.name.toLowerCase().includes(q)
        : (d.bookingId ?? "").toLowerCase().includes(q) ||
            (d.job?.id ?? "").toLowerCase().includes(q) ||
            (d.job?.tasks ?? []).some((task) =>
              task.bookingId.toLowerCase().includes(q),
            );
    });
  }, [tab, query, searchBy]);

  return (
    <div
      className="grid h-[calc(100vh-8rem)] grid-cols-1 gap-6 lg:grid-cols-[minmax(380px,440px)_1fr]"
      style={{ fontFamily: "var(--font-ui)" }}
    >
      {/* Left: search + list */}
      <div className="flex min-h-0 flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[14px] font-semibold text-[#344054]">
            Search by:
          </span>
          <div className="flex items-center gap-4">
            {(
              [
                { key: "driver", label: "Driver ID" },
                { key: "booking", label: "Booking ID" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                onClick={() => setSearchBy(opt.key)}
                className="flex items-center gap-2 text-[14px] font-medium text-[#344054]"
              >
                <span
                  className={`grid size-4 place-items-center rounded-full border-2 ${
                    searchBy === opt.key
                      ? "border-brand"
                      : "border-[#d0d5dd]"
                  }`}
                >
                  {searchBy === opt.key && (
                    <span className="size-2 rounded-full bg-brand" />
                  )}
                </span>
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex h-11 items-center gap-2 rounded-lg bg-white px-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={18} height={18} className="text-[#98a2b3]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchBy === "driver" ? "Enter driver ID or name" : "Enter booking or job ID"}
            className="min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none placeholder:text-[#98a2b3]"
          />
        </div>

        <Tabs
          selectedKey={tab}
          onSelectionChange={(key) => setTab(key as DriverAvailability)}
          className="w-fit shrink-0"
        >
          <Tabs.List
            type="button-minimal"
            aria-label="Filter drivers by availability"
            className="w-fit"
          >
            <Tabs.Item id="on-job" badge={counts["on-job"]}>
              On Jobs
            </Tabs.Item>
            <Tabs.Item id="idle" badge={counts.idle}>
              Idle
            </Tabs.Item>
          </Tabs.List>
        </Tabs>

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {drivers.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="flex flex-col gap-2.5">
              {drivers.map((d) => (
                <DriverCard
                  key={d.id}
                  driver={d}
                  selected={selectedId === d.id}
                  onSelect={() => setSelectedId(d.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: map */}
      <div className="min-h-[420px]">
        <MapPanel
          drivers={LIVE_DRIVERS}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </div>
    </div>
  );
}
