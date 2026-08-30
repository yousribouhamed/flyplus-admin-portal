"use client";

import { useState, type ReactNode } from "react";
import { Calendar, ChevronDown } from "@/icons";

const overviewPoints = [380, 420, 455, 505, 535, 600, 650, 690, 720, 760, 830, 910];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "De"];

const bookingTypeSeries = [
  { label: "Door to door", color: "#2b7ddd", values: [120, 140, 130, 150, 170, 190] },
  { label: "Door to airport", color: "#17b3a4", values: [90, 100, 110, 120, 130, 150] },
  { label: "Airport to door", color: "#fb8c00", values: [60, 70, 80, 90, 95, 110] },
] as const;

const bookingStatus = [
  { label: "Completed", value: 1186, percent: "92.4%", color: "#18b56f" },
  { label: "Pending", value: 62, percent: "4.8%", color: "#fb8c00" },
  { label: "Failed", value: 36, percent: "2.8%", color: "#f04438" },
] as const;

const leftBehindOverviewPoints = [82, 96, 91, 110, 124, 119, 138, 146, 153, 162, 174, 188];

const leftBehindTypeSeries = [
  { label: "Airport desk", color: "#2b7ddd", values: [38, 44, 41, 52, 57, 63] },
  { label: "Airline handoff", color: "#17b3a4", values: [26, 29, 34, 37, 41, 46] },
  { label: "Customer report", color: "#fb8c00", values: [18, 20, 22, 24, 27, 31] },
] as const;

const leftBehindStatus = [
  { label: "Completed", value: 426, percent: "84.5%", color: "#18b56f" },
  { label: "In Progress", value: 58, percent: "11.5%", color: "#fb8c00" },
  { label: "Cancelled", value: 20, percent: "4.0%", color: "#f04438" },
] as const;

const kpis = [
  {
    label: "Total bookings",
    value: "1,284",
    trend: "12.5%",
    color: "#2b7ddd",
    points: [18, 15, 12, 10, 8],
  },
  {
    label: "Completion rate",
    value: "92.4%",
    trend: "3.1%",
    color: "#18b56f",
    points: [16, 14, 15, 11, 9],
  },
  {
    label: "Avg. delivery ETA",
    value: "38 min",
    trend: "6 min",
    color: "#7a5af8",
    points: [8, 10, 9, 13, 15, 17, 20],
  },
  {
    label: "Cancelled",
    value: "2.8%",
    trend: "0.7%",
    color: "#f04438",
    points: [8, 10, 9, 13, 15, 18],
  },
];

const leftBehindKpis = [
  { label: "Total requests", value: "504", trend: "9.8%", color: "#2b7ddd", points: [10, 13, 12, 16, 19] },
  { label: "Recovery rate", value: "84.5%", trend: "4.2%", color: "#18b56f", points: [11, 12, 14, 15, 18] },
  { label: "Avg. resolution time", value: "6.4 hrs", trend: "0.8 hrs", color: "#7a5af8", points: [20, 18, 17, 15, 13] },
  { label: "Cancelled", value: "4.0%", trend: "0.5%", color: "#f04438", points: [17, 15, 14, 12, 10] },
];

type KpiItem = {
  label: string;
  value: string;
  trend: string;
  color: string;
  points: number[];
};

type AnalyticsSeries = readonly {
  label: string;
  color: string;
  values: readonly number[];
}[];

type AnalyticsStatus = readonly {
  label: string;
  value: number;
  percent: string;
  color: string;
}[];

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-xl border border-[#d5dde2] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)] ${className}`}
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
      className="flex h-9 min-w-[134px] items-center justify-between gap-3 rounded-lg bg-white px-3 text-[13px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
    >
      <span className="truncate">{children}</span>
      <Icon width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

function Sparkline({ points, color }: { points: number[]; color: string }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const coords = points
    .map((point, index) => {
      const x = (index / Math.max(1, points.length - 1)) * 74 + 3;
      const y = 24 - ((point - min) / Math.max(1, max - min)) * 18;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg viewBox="0 0 82 30" className="h-8 w-24" aria-hidden="true">
      <defs>
        <linearGradient id={`spark-${color.replace("#", "")}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`${coords} 77,30 3,30`} fill={`url(#spark-${color.replace("#", "")})`} stroke="none" />
      <polyline points={coords} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function KpiCard({ item }: { item: KpiItem }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-semibold text-[#667085]">{item.label}</p>
          <p className="mt-1 text-[24px] font-semibold leading-8 text-[#101828]">{item.value}</p>
        </div>
        <Sparkline points={item.points} color={item.color} />
      </div>
      <div className="mt-3 flex items-center gap-2 text-[12px] font-medium text-[#98a2b3]">
        <span className="rounded-full bg-[#dcfce7] px-2 py-0.5 text-[#067647]">+ {item.trend}</span>
        <span>vs last period</span>
      </div>
    </Card>
  );
}

function BookingOverviewChart({ points: chartPoints, unit }: { points: readonly number[]; unit: string }) {
  const [activeIndex, setActiveIndex] = useState(7);
  const min = 0;
  const max = 1000;
  const chartMax = Math.max(200, Math.ceil(Math.max(...chartPoints) / 200) * 200);
  const points = chartPoints
    .map((value, index) => {
      const x = (index / (overviewPoints.length - 1)) * 100;
      const y = 100 - ((value - min) / (chartMax - min)) * 100;
      return `${x},${y}`;
    })
    .join(" ");
  const area = `0,100 ${points} 100,100`;
  const activeX = (activeIndex / (chartPoints.length - 1)) * 100;
  const activeY = 100 - (chartPoints[activeIndex] / chartMax) * 100;

  return (
    <div className="mt-6 h-[360px]">
      <div className="grid h-full grid-cols-[48px_1fr] gap-4">
        <div className="flex flex-col justify-between pb-8 pt-1 text-[13px] font-semibold text-[#8c9ab0]">
          {Array.from({ length: 6 }, (_, index) => chartMax - index * (chartMax / 5)).map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div className="relative">
          <div className="absolute inset-x-0 bottom-8 top-0 flex flex-col justify-between">
            {Array.from({ length: 6 }).map((_, index) => (
              <span key={index} className="h-px bg-[#e7edf5]" />
            ))}
          </div>
          <svg className="pointer-events-none absolute inset-x-0 bottom-8 top-0 h-[calc(100%-32px)] w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="booking-area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#2b7ddd" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#2b7ddd" stopOpacity="0" />
              </linearGradient>
            </defs>
            <polygon points={area} fill="url(#booking-area)" />
            <polyline points={points} fill="none" stroke="#2b7ddd" strokeWidth="0.8" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
            <line x1={activeX} x2={activeX} y1="0" y2="100" stroke="#8ec5ff" strokeDasharray="4 4" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
            <circle cx={activeX} cy={activeY} r="1.8" fill="#2b7ddd" stroke="white" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="absolute inset-x-0 bottom-8 top-0 grid grid-cols-12">
            {chartPoints.map((value, index) => (
              <button
                key={`${months[index]}-${value}`}
                type="button"
                aria-label={`${months[index]} ${value} ${unit}`}
                className="h-full cursor-crosshair rounded-sm outline-none transition duration-100 hover:bg-[#2b7ddd]/5 focus-visible:bg-[#2b7ddd]/5"
                onFocus={() => setActiveIndex(index)}
                onMouseEnter={() => setActiveIndex(index)}
              />
            ))}
          </div>
          <div
            className="pointer-events-none absolute -translate-x-1/2 rounded-lg bg-[#101828] px-4 py-3 text-white shadow-sm transition duration-100"
            style={{
              left: `clamp(72px, ${activeX}%, calc(100% - 72px))`,
              top: `clamp(18px, calc(${activeY}% - 48px), 238px)`,
            }}
          >
            <p className="text-[12px] font-semibold text-[#d0d5dd]">{months[activeIndex]}</p>
            <p className="text-[16px] font-semibold">{chartPoints[activeIndex].toLocaleString()} {unit}</p>
          </div>
          <div className="absolute inset-x-0 bottom-0 grid grid-cols-12 text-[13px] font-semibold text-[#8c9ab0]">
            {months.map((month) => (
              <span key={month}>{month}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BookingTypeChart({ series, unit }: { series: AnalyticsSeries; unit: string }) {
  const [activeBar, setActiveBar] = useState<{ month: string; label: string; value: number; color: string } | null>(null);
  const labels = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <div className="mt-6 grid h-[300px] grid-cols-[36px_1fr] gap-3">
      <div className="flex flex-col justify-between pb-7 pt-1 text-[12px] font-semibold text-[#8c9ab0]">
        {[200, 150, 100, 50, 0].map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="relative">
        {activeBar && (
          <div className="absolute right-2 top-0 z-20 rounded-lg bg-[#101828] px-3 py-2 text-white shadow-sm">
            <p className="text-[12px] font-semibold text-[#d0d5dd]">{activeBar.month}</p>
            <p className="text-[13px] font-semibold">{activeBar.label}</p>
            <p className="text-[12px] text-[#d0d5dd]">{activeBar.value} bookings</p>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-7 top-0 flex flex-col justify-between">
          {Array.from({ length: 5 }).map((_, index) => (
            <span key={index} className="h-px bg-[#e7edf5]" />
          ))}
        </div>
        <div className="relative z-10 grid h-full grid-cols-6 gap-5 pb-7">
          {labels.map((label, index) => (
            <div key={label} className="flex min-w-0 flex-col justify-end gap-3">
              <div className="flex h-[230px] items-end justify-center gap-2">
                {series.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    aria-label={`${label} ${item.label} ${item.values[index]} ${unit}`}
                    className="w-4 rounded-t-[4px] outline-none transition duration-100 hover:opacity-75 focus-visible:ring-2 focus-visible:ring-[#98c8ff]"
                    style={{ height: `${item.values[index]}px`, backgroundColor: item.color }}
                    onBlur={() => setActiveBar(null)}
                    onFocus={() => setActiveBar({ month: label, label: item.label, value: item.values[index], color: item.color })}
                    onMouseEnter={() => setActiveBar({ month: label, label: item.label, value: item.values[index], color: item.color })}
                    onMouseLeave={() => setActiveBar(null)}
                  />
                ))}
              </div>
              <span className="text-center text-[12px] font-medium text-[#8c9ab0]">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DonutChart({ statuses, total, unit }: { statuses: AnalyticsStatus; total: number; unit: string }) {
  const [activeStatus, setActiveStatus] = useState<AnalyticsStatus[number] | null>(statuses[0]);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="mt-7 flex flex-wrap items-center justify-center gap-10">
      <div className="relative size-[190px]">
        <svg viewBox="0 0 140 140" className="size-full -rotate-90">
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#f2f4f7" strokeWidth="20" />
          {statuses.map((item) => {
            const dash = (item.value / total) * circumference;
            const circle = (
              <circle
                key={item.label}
                tabIndex={0}
                aria-label={`${item.label} ${item.value} ${unit} ${item.percent}`}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth={activeStatus?.label === item.label ? "23" : "20"}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
                className="cursor-pointer outline-none transition duration-100"
                onBlur={() => setActiveStatus(statuses[0])}
                onFocus={() => setActiveStatus(item)}
                onMouseEnter={() => setActiveStatus(item)}
                onMouseLeave={() => setActiveStatus(statuses[0])}
              />
            );
            offset += dash;
            return circle;
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-[24px] font-semibold text-[#101828]">{(activeStatus?.value ?? total).toLocaleString()}</p>
            <p className="text-[12px] font-semibold text-[#667085]">{activeStatus?.label ?? `Total ${unit}`}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {statuses.map((item) => (
          <button
            key={item.label}
            type="button"
            className={`flex items-center gap-2 rounded-md px-2 py-1 text-left text-[13px] font-semibold text-[#344054] outline-none transition duration-100 hover:bg-[#f9fafb] focus-visible:bg-[#f9fafb] ${
              activeStatus?.label === item.label ? "bg-[#f9fafb]" : ""
            }`}
            onFocus={() => setActiveStatus(item)}
            onMouseEnter={() => setActiveStatus(item)}
          >
            <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
            <span>{item.label}</span>
            <span className="text-[#101828]">{item.value.toLocaleString()}</span>
            <span className="text-[#8c9ab0]">{item.percent}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Legend({ items }: { items: readonly { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2 text-[12px] font-semibold text-[#344054]">
          <span className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
          {item.label}
        </div>
      ))}
    </div>
  );
}

export function CustomerBookingAnalyticsBoard({ variant = "booking" }: { variant?: "booking" | "left-behind" }) {
  const isLeftBehind = variant === "left-behind";
  const activeKpis = isLeftBehind ? leftBehindKpis : kpis;
  const activeOverview = isLeftBehind ? leftBehindOverviewPoints : overviewPoints;
  const activeSeries = isLeftBehind ? leftBehindTypeSeries : bookingTypeSeries;
  const activeStatuses = isLeftBehind ? leftBehindStatus : bookingStatus;
  const total = activeStatuses.reduce((sum, item) => sum + item.value, 0);
  const unit = isLeftBehind ? "requests" : "bookings";

  return (
    <div className="space-y-5 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {activeKpis.map((item) => (
          <KpiCard key={item.label} item={item} />
        ))}
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[17px] font-semibold text-[#101828]">{isLeftBehind ? "Left Behind Overview" : "Booking Overview"}</h1>
            <p className="mt-1 text-[13px] font-medium text-[#667085]">Monthly {isLeftBehind ? "request" : "booking"} volume · hover to inspect a month</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[#344054]">
              <span className="size-2.5 rounded-full bg-[#2b7ddd]" />
              {isLeftBehind ? "Requests" : "Bookings"}
            </div>
            <FilterButton>All Services</FilterButton>
            <FilterButton icon="calendar">From - to</FilterButton>
          </div>
        </div>
        <BookingOverviewChart points={activeOverview} unit={unit} />
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#101828]">{isLeftBehind ? "Request Source" : "Booking Type"}</h2>
              <div className="mt-7">
                <Legend items={activeSeries} />
              </div>
            </div>
            <FilterButton icon="calendar">From - to</FilterButton>
          </div>
          <BookingTypeChart series={activeSeries} unit={unit} />
        </Card>

        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="text-[16px] font-semibold text-[#101828]">{isLeftBehind ? "Request Status" : "Booking Status"}</h2>
            <FilterButton icon="calendar">From - to</FilterButton>
          </div>
          <DonutChart statuses={activeStatuses} total={total} unit={unit} />
        </Card>
      </div>
    </div>
  );
}
