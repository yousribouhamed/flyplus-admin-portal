"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Tabs as BaseTabs } from "@/components/base/tabs";
import { TablePagination } from "@/components/table-pagination";
import { Calendar, ChevronDown, ChevronsUpDown, Search } from "@/icons";

const tabs = ["Comparative", "Delays", "Peak Hours", "Performance"] as const;

const stageSeries = [
  { key: "pickup", label: "Luggage pickup", color: "#fb7a3c" },
  { key: "checkin", label: "Luggage checkin", color: "#e6387d" },
  { key: "transit", label: "Luggage transit", color: "#57208a" },
  { key: "checkout", label: "Luggage check out", color: "#1f075f" },
  { key: "delivery", label: "Luggage delivery", color: "#56cbd3" },
] as const;

const airportRows = [
  { airport: "King Khaled Airport", pickup: 38, checkin: 41, transit: 66, checkout: 44, delivery: 132, bookings: 23 },
  { airport: "Jeddah Airport", pickup: 47, checkin: 33, transit: 35, checkout: 95, delivery: 112, bookings: 23 },
  { airport: "Riyadh Airport", pickup: 47, checkin: 33, transit: 35, checkout: 95, delivery: 112, bookings: 23 },
  { airport: "Abha Airport", pickup: 47, checkin: 33, transit: 35, checkout: 75, delivery: 132, bookings: 23 },
  { airport: "Abha Airport Terminal 2", pickup: 47, checkin: 33, transit: 35, checkout: 95, delivery: 112, bookings: 23 },
  { airport: "Abha Airport North", pickup: 47, checkin: 33, transit: 35, checkout: 95, delivery: 112, bookings: 23 },
  { airport: "Abha Airport South", pickup: 47, checkin: 33, transit: 35, checkout: 95, delivery: 112, bookings: 23 },
  { airport: "Super Admin", pickup: 42, checkin: 38, transit: 48, checkout: 71, delivery: 121, bookings: 23 },
  { airport: "Super Admin", pickup: 40, checkin: 36, transit: 52, checkout: 76, delivery: 116, bookings: 23 },
  { airport: "Super Admin", pickup: 45, checkin: 34, transit: 56, checkout: 74, delivery: 113, bookings: 23 },
];

type StageKey = (typeof stageSeries)[number]["key"];

const delayRows = [
  { airport: "King Khaled Airport", pickup: 4, checkin: 2, transit: 3, checkout: 8, delivery: 7 },
  { airport: "Jeddah Airport", pickup: 4, checkin: 3, transit: 3, checkout: 7, delivery: 5 },
  { airport: "Riyadh Airport", pickup: 8, checkin: 5, transit: 6, checkout: 16, delivery: 19 },
  { airport: "Abha Airport", pickup: 8, checkin: 5, transit: 6, checkout: 13, delivery: 22 },
  { airport: "Dammam Airport", pickup: 7, checkin: 6, transit: 6, checkout: 16, delivery: 18 },
  { airport: "Madinah Airport", pickup: 6, checkin: 5, transit: 8, checkout: 14, delivery: 17 },
  { airport: "Taif Airport", pickup: 5, checkin: 6, transit: 7, checkout: 15, delivery: 14 },
] as const;

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-xl border border-[#d5dde2] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${className}`}
      style={{ fontFamily: "var(--font-ui)" }}
    >
      {children}
    </section>
  );
}

function FilterButton({ children, icon = "chevron" }: { children: string; icon?: "chevron" | "calendar" }) {
  const Icon = icon === "calendar" ? Calendar : ChevronDown;

  return (
    <button
      type="button"
      className="flex h-9 min-w-[140px] items-center justify-between gap-3 rounded-lg bg-white px-3 text-[13px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
    >
      <span className="truncate">{children}</span>
      <Icon width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {stageSeries.map((item) => (
        <div key={item.key} className="flex items-center gap-2 text-[13px] font-semibold text-[#475467]">
          <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
          {item.label}
        </div>
      ))}
    </div>
  );
}

function SearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative w-full max-w-[420px]">
      <Search width={18} height={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by airport"
        className="h-10 w-full rounded-lg bg-white pl-10 pr-3 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
      />
    </div>
  );
}

function getStageValue(row: (typeof airportRows)[number], key: StageKey) {
  return row[key];
}

function StageTimeChart({ activeTab }: { activeTab: (typeof tabs)[number] }) {
  const [activeRow, setActiveRow] = useState<string | null>(null);

  const rows = airportRows.slice(0, 7).map((row, index) => {
    const multiplier = activeTab === "Delays" ? 0.32 : activeTab === "Peak Hours" ? 1.08 : activeTab === "Performance" ? 0.82 : 1;
    const values = stageSeries.map((stage) => Math.round(getStageValue(row, stage.key) * multiplier));
    return {
      id: `${row.airport}-${index}`,
      airport: row.airport,
      values,
      total: values.reduce((sum, value) => sum + value, 0),
    };
  });

  const maxTotal = Math.max(...rows.map((row) => row.total));

  return (
    <div className="mt-6">
      <div className="mb-3 grid grid-cols-[minmax(140px,190px)_1fr_64px] gap-4 px-1 text-[12px] font-semibold text-[#667085]">
        <span>Airport</span>
        <span>Time spent by stage</span>
        <span className="text-right">Total</span>
      </div>

      <div className="grid gap-2">
        {rows.map((row) => {
          const isActive = activeRow === row.id;
          return (
            <button
              key={row.id}
              type="button"
              onMouseEnter={() => setActiveRow(row.id)}
              onMouseLeave={() => setActiveRow(null)}
              className={`grid grid-cols-[minmax(140px,190px)_1fr_64px] items-center gap-4 rounded-lg px-1 py-2 text-left transition duration-100 ease-linear ${
                isActive ? "bg-[#f9fafb]" : "hover:bg-[#fcfcfd]"
              }`}
            >
              <span className="text-[13px] font-semibold leading-5 text-[#344054]">{row.airport}</span>
              <span className="flex h-9 overflow-hidden rounded-md bg-[#f2f4f7]">
                {stageSeries.map((stage, index) => {
                  const width = (row.values[index] / maxTotal) * 100;
                  return (
                    <span
                      key={stage.key}
                      className="relative h-full min-w-[10px]"
                      style={{
                        width: `${width}%`,
                        backgroundColor: stage.color,
                        opacity: isActive || activeRow === null ? 1 : 0.55,
                      }}
                      title={`${stage.label}: ${row.values[index]} min`}
                    />
                  );
                })}
              </span>
              <span className="text-right text-[13px] font-semibold text-[#101828]">{row.total}m</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DelayChart() {
  const [activeAirport, setActiveAirport] = useState<string | null>(null);
  const [visibleStages, setVisibleStages] = useState<Set<StageKey>>(() => new Set(stageSeries.map((stage) => stage.key)));
  const maxValue = 60;
  const ticks = [60, 50, 40, 30, 20, 10, 0];
  const plotHeight = 240;

  function toggleStage(key: StageKey) {
    setVisibleStages((current) => {
      const next = new Set(current);
      if (next.has(key) && next.size > 1) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2" aria-label="Delay stage filters">
        {stageSeries.map((stage) => {
          const isVisible = visibleStages.has(stage.key);
          return (
            <button
              key={stage.key}
              type="button"
              aria-pressed={isVisible}
              onClick={() => toggleStage(stage.key)}
              className={`flex items-center gap-2 text-[13px] font-semibold transition duration-100 ease-linear ${isVisible ? "text-[#475467]" : "text-[#98a2b3]"}`}
            >
              <span className="size-2.5 rounded-full" style={{ backgroundColor: stage.color, opacity: isVisible ? 1 : 0.25 }} />
              {stage.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 overflow-x-auto pb-2">
        <div className="grid min-w-[920px] grid-cols-[40px_1fr] gap-3">
          <div className="relative" style={{ height: plotHeight }} aria-hidden="true">
            {ticks.map((tick) => (
              <span
                key={tick}
                className="absolute right-0 -translate-y-1/2 pr-1 text-[12px] font-medium text-[#667085]"
                style={{ top: `${(1 - tick / maxValue) * 100}%` }}
              >
                {tick}
              </span>
            ))}
          </div>

          <div>
            <div className="relative border-b border-[#d5dde2]" style={{ height: plotHeight }}>
              {ticks.map((tick) => (
                <span
                  key={tick}
                  className="pointer-events-none absolute inset-x-0 border-t border-[#eaecf0]"
                  style={{ top: `${(1 - tick / maxValue) * 100}%` }}
                />
              ))}

              <div className="absolute inset-0 grid grid-cols-7 gap-6 px-4">
                {delayRows.map((row) => {
                  const values = stageSeries.map((stage) => ({ stage, value: visibleStages.has(stage.key) ? row[stage.key] : 0 }));
                  const total = values.reduce((sum, item) => sum + item.value, 0);
                  const isActive = activeAirport === row.airport;
                  const barHeight = Math.max(8, (total / maxValue) * plotHeight);

                  return (
                    <button
                      key={row.airport}
                      type="button"
                      onMouseEnter={() => setActiveAirport(row.airport)}
                      onMouseLeave={() => setActiveAirport(null)}
                      onFocus={() => setActiveAirport(row.airport)}
                      onBlur={() => setActiveAirport(null)}
                      onClick={() => setActiveAirport((current) => current === row.airport ? null : row.airport)}
                      className="group relative flex min-w-0 items-end justify-center outline-none"
                      aria-label={`${row.airport}: ${total} delays`}
                    >
                      <span className="relative flex w-full max-w-[72px] flex-col-reverse overflow-visible">
                        <span
                          className={`flex w-full flex-col-reverse overflow-hidden rounded-t-md shadow-[0_0_0_1px_rgba(16,24,40,0.04)] transition duration-100 ease-linear ${isActive ? "brightness-95 ring-2 ring-brand ring-offset-2" : ""}`}
                          style={{ height: barHeight }}
                        >
                          {values.map(({ stage, value }) => value > 0 && (
                            <span
                              key={stage.key}
                              className="block w-full transition duration-100 ease-linear"
                              style={{ height: `${(value / total) * 100}%`, backgroundColor: stage.color }}
                            />
                          ))}
                        </span>
                        <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[12px] font-semibold text-[#344054]">{total}</span>
                      </span>

                      {isActive && (
                        <span className="absolute left-1/2 top-0 z-20 w-[180px] -translate-x-1/2 -translate-y-[calc(100%+8px)] rounded-lg bg-[#101828] p-3 text-left text-white shadow-lg">
                          <span className="block text-[12px] font-semibold">{row.airport}</span>
                          <span className="mt-2 grid gap-1">
                            {values.map(({ stage, value }) => value > 0 && (
                              <span key={stage.key} className="flex items-center justify-between gap-3 text-[11px]">
                                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ backgroundColor: stage.color }} />{stage.label}</span>
                                <strong>{value}</strong>
                              </span>
                            ))}
                          </span>
                          <span className="mt-2 flex justify-between border-t border-white/20 pt-2 text-[11px] font-semibold"><span>Total</span><span>{total}</span></span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-7 gap-6 px-4 pt-2">
              {delayRows.map((row) => (
                <span key={row.airport} className="min-w-0 text-center text-[12px] font-semibold leading-4 text-[#475467]">
                  {row.airport}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AirportTable({ rows }: { rows: typeof airportRows }) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[720px]">
        <div className="grid grid-cols-[minmax(280px,1fr)_minmax(180px,0.35fr)] items-center rounded-lg bg-[#eceff2]">
          <AnalyticsHeaderCell>
            <span>Airport</span>
            <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
          </AnalyticsHeaderCell>
          <AnalyticsHeaderCell>
            <span>Number of booking</span>
            <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
          </AnalyticsHeaderCell>
        </div>

        <div className="rounded-xl">
          {rows.length === 0 ? (
            <div className="flex min-h-[120px] items-center justify-center text-[14px] font-medium text-[#667085]">
              No airports match your search.
            </div>
          ) : (
            rows.map((row, index) => (
              <div
                key={`${row.airport}-${index}`}
                className={`grid grid-cols-[minmax(280px,1fr)_minmax(180px,0.35fr)] items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                  index !== rows.length - 1 ? "border-b border-[#d5dde2]" : ""
                }`}
              >
                <AnalyticsCell className="font-semibold">
                  <span className="truncate">{row.airport}</span>
                </AnalyticsCell>
                <AnalyticsCell>{row.bookings}</AnalyticsCell>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function AnalyticsHeaderCell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-9 min-w-0 items-center gap-1 px-3 text-[14px] font-medium whitespace-nowrap text-[#22292f]">
      {children}
    </div>
  );
}

function AnalyticsCell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`flex min-h-[56px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f] ${className}`}>
      {children}
    </div>
  );
}

export function BookingAnalyticsBoard() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Comparative");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredRows = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return airportRows;
    return airportRows.filter((row) => row.airport.toLowerCase().includes(normalized));
  }, [query]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const startIndex = filteredRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(filteredRows.length, safePage * pageSize);
  const pageRows = filteredRows.slice(startIndex - 1, endIndex);

  return (
    <div className="space-y-5 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BaseTabs
          selectedKey={activeTab}
          onSelectionChange={(key) => setActiveTab(key as (typeof tabs)[number])}
          className="w-fit shrink-0"
        >
          <BaseTabs.List type="button-minimal" aria-label="Analytics chart view" className="w-fit self-start">
            {tabs.map((tab) => (
              <BaseTabs.Item key={tab} id={tab}>
                {tab}
              </BaseTabs.Item>
            ))}
          </BaseTabs.List>
        </BaseTabs>

        <div className="flex flex-wrap items-center gap-2">
          <FilterButton>X Axis</FilterButton>
          <FilterButton>Booking type</FilterButton>
        </div>
      </div>

      <Card>
        {activeTab !== "Delays" && <Legend />}

        <div className={`${activeTab === "Delays" ? "" : "mt-5 border-t border-[#eaecf0] pt-5"} flex items-center justify-between gap-4`}>
          <div>
            <h1 className="text-[16px] font-semibold text-[#101828]">{activeTab === "Delays" ? "Delays by airport" : "Stage time by airport"}</h1>
            <p className="mt-1 text-[13px] font-medium text-[#667085]">{activeTab === "Delays" ? "Number of delays across each baggage handling stage." : "Time spent in minutes across baggage handling stages."}</p>
          </div>
          <FilterButton icon="calendar">From - to</FilterButton>
        </div>

        {activeTab === "Delays" ? <DelayChart /> : <StageTimeChart activeTab={activeTab} />}
      </Card>

      {activeTab !== "Delays" && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SearchField value={query} onChange={setQuery} />
            <p className="text-[13px] font-semibold text-[#667085]">
              Showing <span className="text-[#101828]">{filteredRows.length}</span> airports
            </p>
          </div>

          <div className="mt-4">
            <AirportTable rows={pageRows} />
          </div>

          <TablePagination
            className="mt-4"
            total={filteredRows.length}
            itemLabel="airports"
            page={safePage}
            pageCount={pageCount}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </Card>
      )}
    </div>
  );
}
