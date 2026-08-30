"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/base/breadcrumbs";
import { ControlTowerFlightsTable } from "@/components/control-tower-board";
import { ImportFlightsModal } from "@/components/import-flights-modal";
import { Bell, ChevronDown, Clock, Globe, Monitor, Plus, Search, Settings } from "@/icons";

/* ---------------------------------- data ----------------------------------- */

const EXP = 2065;
const ACT = 1571;
const filledPct = Math.round((ACT / EXP) * 100);

const quickStats = [
  { label: "Exceptions Open", value: 33, color: "#d92d20" },
  { label: "Entered at Hotel", value: 1744, color: "#f79009" },
  { label: "Screened", value: 1120, color: "#12b76a" },
];

const bagsByStage = [
  { label: "Hotel", value: 1744, color: "#f79009" },
  { label: "Warehouse", value: 520, color: "#7f56d9" },
  { label: "Screening", value: 1120, color: "#207ce1" },
  { label: "Loaded", value: 1400, color: "#2563eb" },
  { label: "Airport", value: 340, color: "#12b76a" },
];

const riskBreakdown = [
  { label: "On Track", value: 1, color: "#12b76a" },
  { label: "At Risk", value: 4, color: "#f79009" },
  { label: "Critical", value: 1, color: "#f04438" },
];

/* -------------------------------- primitives ------------------------------- */

function Donut({
  segments,
  size = 150,
  thickness = 18,
  center,
}: {
  segments: { value: number; color: string }[];
  size?: number;
  thickness?: number;
  center?: ReactNode;
}) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  let offset = 0;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {segments.map((s, i) => {
            const len = (s.value / total) * c;
            const dash = `${len} ${c - len}`;
            const dashoffset = -offset;
            offset += len;
            return (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={thickness}
                strokeDasharray={dash}
                strokeDashoffset={dashoffset}
              />
            );
          })}
        </g>
      </svg>
      {center && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">{center}</div>
      )}
    </div>
  );
}

function LegendDot({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <li className="flex items-center gap-2 text-[14px]">
      <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <span className="flex-1 font-medium text-[#344054]">{label}</span>
      <span className="font-semibold text-[#101828]">{value.toLocaleString()}</span>
    </li>
  );
}

function Widget({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-[18px] font-semibold text-brand">{title}</h2>
      <div className="flex min-h-[196px] flex-1 items-center rounded-2xl border border-[#eaecf0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
        {children}
      </div>
    </div>
  );
}

/* --------------------------------- widgets --------------------------------- */

function ExpectedVsActual() {
  return (
    <Widget title="Expected vs Actual Bags">
      <div className="flex w-full flex-col items-center gap-4">
        <Donut
          segments={[
            { value: ACT, color: "#2563eb" },
            { value: EXP - ACT, color: "#7f56d9" },
          ]}
          center={
            <div className="text-center">
              <p className="text-[22px] font-semibold text-[#101828]">{filledPct}%</p>
              <p className="text-[12px] font-medium text-[#667085]">filled</p>
            </div>
          }
        />
        <div className="flex items-center gap-5 text-[14px] font-medium">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#7f56d9]" />
            Exp <span className="font-semibold text-[#101828]">{EXP.toLocaleString()}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#2563eb]" />
            Act <span className="font-semibold text-[#101828]">{ACT.toLocaleString()}</span>
          </span>
        </div>
      </div>
    </Widget>
  );
}

function QuickStats() {
  return (
    <Widget title="Quick Stats">
      <ul className="flex w-full flex-col gap-4">
        {quickStats.map((stat) => (
          <li key={stat.label} className="flex items-center justify-between gap-3">
            <span className="text-[15px] font-medium text-[#344054]">{stat.label}</span>
            <span className="text-[16px] font-semibold" style={{ color: stat.color }}>
              {stat.value.toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

function BagsByStage() {
  const max = Math.max(...bagsByStage.map((s) => s.value));
  return (
    <Widget title="Bags by Stage">
      <ul className="flex w-full flex-col gap-3">
        {bagsByStage.map((stage) => (
          <li key={stage.label} className="flex items-center gap-3">
            <span className="w-[76px] shrink-0 text-[13px] font-medium text-[#475467]">
              {stage.label}
            </span>
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#f2f4f7]">
              <div
                className="h-full rounded-full"
                style={{ width: `${(stage.value / max) * 100}%`, backgroundColor: stage.color }}
                title={`${stage.label}: ${stage.value}`}
              />
            </div>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

function RiskBreakdown() {
  return (
    <Widget title="Risk Breakdown">
      <div className="flex w-full items-center gap-4">
        <Donut segments={riskBreakdown} size={130} thickness={16} />
        <ul className="flex-1 space-y-2.5">
          {riskBreakdown.map((r) => (
            <LegendDot key={r.label} color={r.color} label={r.label} value={r.value} />
          ))}
        </ul>
      </div>
    </Widget>
  );
}

/* ------------------------------ chrome + toolbar --------------------------- */

function IconButtonLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#101828] text-white shadow-[0_1px_2px_rgba(16,24,40,0.12)] transition duration-100 ease-linear hover:bg-[#1f2937]"
    >
      {children}
    </Link>
  );
}

export function ControlTowerPresentationBoard() {
  return (
    <div className="flex h-screen min-h-screen w-full flex-col overflow-hidden bg-white">
      {/* Top bar */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#eaecf0] bg-white px-6">
        <Breadcrumbs
          items={[
            { label: "Operations", href: "/live-view" },
            { label: "Control Tower", href: "/control-tower" },
          ]}
        />
        <div className="flex items-center gap-1.5">
          <button className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[14px] font-medium text-[#344054] transition duration-100 ease-linear hover:bg-[#f9fafb]">
            <Globe width={18} height={18} className="text-[#667085]" />
            En
            <ChevronDown width={15} height={15} className="text-[#98a2b3]" />
          </button>
          <span className="mx-1 h-6 w-px bg-[#eaecf0]" />
          <button
            aria-label="Notifications"
            className="relative grid size-9 place-items-center rounded-lg text-[#667085] transition duration-100 ease-linear hover:bg-[#f9fafb] hover:text-[#344054]"
          >
            <Bell width={20} height={20} />
            <span className="absolute right-2 top-2 size-2 rounded-full border-2 border-white bg-[#207ce1]" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://i.pravatar.cc/80?img=45"
            alt="Yousri Bouhamed"
            className="ml-1 size-9 rounded-full object-cover"
          />
        </div>
      </header>

      <main
        className="flex-1 overflow-auto px-6 py-6 xl:px-10"
        style={{ fontFamily: "var(--font-ui)" }}
      >
        <div className="flex flex-col gap-6">
          {/* Analytics widgets */}
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 xl:grid-cols-4">
            <ExpectedVsActual />
            <QuickStats />
            <BagsByStage />
            <RiskBreakdown />
          </div>

          {/* Refresh row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eaecf0] pt-5">
            <span className="flex items-center gap-1.5 text-[13px] font-medium text-[#667085]">
              <Clock width={16} height={16} className="text-[#98a2b3]" />
              Last refreshed 7:26:48 AM
            </span>
            <div className="flex items-center gap-2.5">
              <IconButtonLink href="/control-tower" label="Exit presentation mode">
                <Monitor width={18} height={18} />
              </IconButtonLink>
              <button
                aria-label="Board settings"
                className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] hover:text-[#344054]"
              >
                <Settings width={18} height={18} />
              </button>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
              <Search width={16} height={16} className="text-[#98a2b3]" />
              <input
                placeholder="Search by flight, airline, or pickup location"
                className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button className="flex h-10 w-[170px] items-center gap-2 rounded-lg bg-white px-3 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
                <Clock width={16} height={16} className="shrink-0 text-[#98a2b3]" />
                <span className="flex-1 text-left">Next 6 hours</span>
                <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
              </button>
              <ImportFlightsModal />
              <Link
                href="/control-tower/add"
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-brand px-3.5 text-[14px] font-semibold whitespace-nowrap text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-transparent ring-inset transition duration-100 ease-linear hover:brightness-95"
              >
                <Plus width={16} height={16} />
                Add Flight
              </Link>
            </div>
          </div>

          <ControlTowerFlightsTable />
        </div>
      </main>
    </div>
  );
}
