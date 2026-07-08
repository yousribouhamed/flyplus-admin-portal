"use client";

import { useState, type FC, type ReactNode, type SVGProps } from "react";
import { Button } from "@/components/base/button";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import {
  ACTIVITY_LOGS,
  BOOKING_TREND,
  BOOKINGS,
  DASHBOARD_STATS,
  STATUS,
  type Booking,
  type DashboardStat,
} from "@/data";
import {
  Alert,
  ArrowDownRight,
  ArrowUpRight,
  Book,
  Calendar,
  ChevronDown,
  ChevronRight,
  InfoCircle,
  Luggage,
  Plus,
  Upload,
} from "@/icons";

/* ------------------------------ time range menu ---------------------------- */

const TIME_RANGES = ["Today", "Last Week", "Last 30 Days", "Last 6 months"] as const;
type TimeRange = (typeof TIME_RANGES)[number];

function TimeRangeDropdown() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<TimeRange>("Last 30 Days");

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex h-9 items-center gap-2 rounded-lg bg-white px-3.5 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
      >
        <Calendar width={16} height={16} className="text-[#667085]" />
        {value}
        <ChevronDown
          width={16}
          height={16}
          className={`text-[#98a2b3] transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <>
          <button
            aria-hidden
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <ul
            role="listbox"
            className="absolute right-0 top-11 z-20 w-[184px] overflow-hidden rounded-xl border border-[#eaecf0] bg-white p-1 shadow-[0_12px_28px_rgba(16,24,40,0.14)]"
          >
            {TIME_RANGES.map((range) => {
              const isSelected = range === value;
              return (
                <li key={range}>
                  <button
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      setValue(range);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[14px] font-medium transition duration-100 ease-linear ${
                      isSelected ? "bg-[#eff8ff] text-brand" : "text-[#344054] hover:bg-[#f9fafb]"
                    }`}
                  >
                    {range}
                    {isSelected && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path
                          d="m5 12 5 5 9-11"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

/* ---------------------------------- shells --------------------------------- */

function Card({
  title,
  subtitle,
  action,
  className = "",
  children,
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`rounded-2xl border border-[#eaecf0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ${className}`}
    >
      {(title || action) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-[16px] font-semibold text-[#101828]">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[13px] font-medium text-[#667085]">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

function ViewAll({ children }: { children: ReactNode }) {
  return (
    <button className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-90">
      {children}
      <ChevronRight width={14} height={14} />
    </button>
  );
}

/* --------------------------------- KPI cards -------------------------------- */

const statIcons: Record<DashboardStat["key"], FC<SVGProps<SVGSVGElement>>> = {
  bookings: Book,
  transit: Luggage,
  risk: Alert,
  incidents: InfoCircle,
};

const statTone: Record<DashboardStat["tone"], { box: string; icon: string }> = {
  brand: { box: "bg-[#eff8ff]", icon: "text-[#207ce1]" },
  success: { box: "bg-[#ecfdf3]", icon: "text-[#12b76a]" },
  warning: { box: "bg-[#fffaeb]", icon: "text-[#f79009]" },
  critical: { box: "bg-[#fef3f2]", icon: "text-[#d92d20]" },
};

// Direction the metric actually moved (independent of whether that's good).
const statDirection: Record<DashboardStat["key"], "up" | "down"> = {
  bookings: "up",
  transit: "up",
  risk: "up",
  incidents: "down",
};

function StatCard({ stat }: { stat: DashboardStat }) {
  const Icon = statIcons[stat.key];
  const tone = statTone[stat.tone];
  const Arrow = statDirection[stat.key] === "up" ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="rounded-2xl border border-[#eaecf0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <div className="flex items-start justify-between">
        <span className={`grid size-11 place-items-center rounded-xl ${tone.box}`}>
          <Icon width={22} height={22} className={tone.icon} />
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-semibold ${
            stat.positive ? "bg-[#ecfdf3] text-[#027a48]" : "bg-[#fef3f2] text-[#b42318]"
          }`}
        >
          <Arrow width={13} height={13} />
          {stat.delta}
        </span>
      </div>
      <p className="mt-4 text-[14px] font-medium text-[#667085]">{stat.label}</p>
      <p className="mt-1 text-[28px] leading-tight font-semibold text-[#101828]">{stat.value}</p>
      <p className="mt-1 text-[13px] font-medium text-[#98a2b3]">vs. last week</p>
    </div>
  );
}

/* ------------------------------- bookings chart ----------------------------- */

function BookingsTrendCard() {
  const max = Math.max(...BOOKING_TREND.map((p) => p.value));
  const total = BOOKING_TREND.reduce((sum, p) => sum + p.value, 0);

  return (
    <Card
      title="Bookings overview"
      subtitle="Bookings created over the last 7 days"
      action={
        <span className="inline-flex items-center rounded-lg bg-[#f9fafb] px-3 py-1.5 text-[13px] font-semibold text-[#344054] ring-1 ring-[#eaecf0] ring-inset">
          {total.toLocaleString()} total
        </span>
      }
    >
      <div className="flex h-[220px] items-end gap-3">
        {BOOKING_TREND.map((point) => {
          const isPeak = point.value === max;
          return (
            <div key={point.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="text-[12px] font-semibold text-[#344054]">{point.value}</span>
              <div
                className={`w-full max-w-[40px] rounded-t-lg transition-[height] duration-300 ease-out ${
                  isPeak ? "bg-brand" : "bg-[#bcdcff]"
                }`}
                style={{ height: `${(point.value / max) * 100}%` }}
                title={`${point.label}: ${point.value}`}
              />
              <span className="text-[12px] font-medium text-[#667085]">{point.label}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ------------------------------- status donut ------------------------------- */

const donutColors: Record<Booking["status"], string> = {
  completed: "#12b76a",
  active: "#207ce1",
  delivery: "#7a5af8",
  pending: "#f79009",
  cancelled: "#f04438",
};

function StatusDonutCard() {
  const order: Booking["status"][] = ["completed", "active", "delivery", "pending", "cancelled"];
  const counts = order
    .map((key) => ({
      key,
      label: STATUS[key].label,
      color: donutColors[key],
      value: BOOKINGS.filter((b) => b.status === key).length,
    }))
    .filter((s) => s.value > 0);

  const total = counts.reduce((sum, s) => sum + s.value, 0);
  const R = 58;
  const C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <Card title="Booking status" subtitle="Distribution across current bookings">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
        <div className="relative shrink-0">
          <svg width="160" height="160" viewBox="0 0 160 160">
            <circle cx="80" cy="80" r={R} fill="none" stroke="#f2f4f7" strokeWidth="18" />
            <g transform="rotate(-90 80 80)">
              {counts.map((s) => {
                const len = (s.value / total) * C;
                const dash = `${len} ${C - len}`;
                const dashoffset = -offset;
                offset += len;
                return (
                  <circle
                    key={s.key}
                    cx="80"
                    cy="80"
                    r={R}
                    fill="none"
                    stroke={s.color}
                    strokeWidth="18"
                    strokeDasharray={dash}
                    strokeDashoffset={dashoffset}
                  />
                );
              })}
            </g>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[24px] font-semibold text-[#101828]">{total}</span>
            <span className="text-[12px] font-medium text-[#667085]">Bookings</span>
          </div>
        </div>

        <ul className="flex-1 space-y-2.5">
          {counts.map((s) => (
            <li key={s.key} className="flex items-center gap-2.5 text-[14px]">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="flex-1 font-medium text-[#344054]">{s.label}</span>
              <span className="font-semibold text-[#101828]">{s.value}</span>
              <span className="w-10 text-right text-[13px] font-medium text-[#98a2b3]">
                {Math.round((s.value / total) * 100)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

/* ----------------------------- recent bookings ------------------------------ */

const bookingTone: Record<Booking["status"], StatusBadgeTone> = {
  completed: "Delivered",
  cancelled: "Delivery Failed",
  pending: "Pending",
  active: "Scheduled",
  delivery: "Out for Delivery",
};

function RecentBookingsCard() {
  return (
    <Card title="Recent bookings" action={<ViewAll>View all</ViewAll>}>
      <div className="flex flex-col">
        {BOOKINGS.slice(0, 5).map((booking, index) => (
          <div
            key={index}
            className={`flex items-center gap-4 py-3 ${
              index !== 4 ? "border-b border-[#f2f4f7]" : ""
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold text-[#101828]">{booking.customer}</p>
              <p className="truncate text-[13px] font-medium text-[#667085]">
                #{booking.id} · {booking.bags} bags
              </p>
            </div>
            <span className="hidden shrink-0 text-[13px] font-medium text-[#667085] sm:block">
              {booking.date}
            </span>
            <StatusBadge tone={bookingTone[booking.status]}>
              {STATUS[booking.status].label}
            </StatusBadge>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ----------------------------- recent activity ------------------------------ */

function RecentActivityCard() {
  return (
    <Card title="Recent activity" action={<ViewAll>View all</ViewAll>}>
      <ul className="flex flex-col">
        {ACTIVITY_LOGS.map((log, index) => (
          <li
            key={index}
            className={`flex items-center gap-3 py-3 ${
              index !== ACTIVITY_LOGS.length - 1 ? "border-b border-[#f2f4f7]" : ""
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={log.avatar} alt={log.user} className="size-8 shrink-0 rounded-full object-cover" />
            <p className="min-w-0 flex-1 truncate text-[14px] text-[#344054]">
              <span className="font-semibold text-[#101828]">{log.user}</span>{" "}
              <span className="text-[#667085]">{log.action}</span>{" "}
              <span className="font-medium">{log.target}</span>
            </p>
            <span className="shrink-0 text-[13px] font-medium text-[#98a2b3]">{log.time}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* --------------------------------- board ----------------------------------- */

export function DashboardBoard() {
  return (
    <div className="flex flex-col gap-6 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] leading-tight font-semibold text-[#101828]">
            Good morning, Yousri 👋
          </h1>
          <p className="mt-1 text-[14px] font-medium text-[#667085]">
            Here&apos;s what&apos;s happening across your operations today.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <TimeRangeDropdown />
          <Button color="secondary" iconLeading={Upload}>
            Export
          </Button>
          <Button iconLeading={Plus}>Create Booking</Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {DASHBOARD_STATS.map((stat) => (
          <StatCard key={stat.key} stat={stat} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <BookingsTrendCard />
        </div>
        <StatusDonutCard />
      </div>

      {/* Lists */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentBookingsCard />
        </div>
        <RecentActivityCard />
      </div>
    </div>
  );
}
