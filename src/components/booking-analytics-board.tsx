"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Calendar, ChevronDown } from "@/icons";

/* ------------------------------------------------------------------ */
/* Data                                                               */
/* ------------------------------------------------------------------ */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const overviewBookings = [380, 420, 460, 510, 540, 600, 650, 690, 720, 760, 830, 910];

const typeSeries = [
  { label: "Door to door", color: "#207ce1" },
  { label: "Door to airport", color: "#12b5a5" },
  { label: "Airport to door", color: "#f79009" },
];
const typeMonths = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const typeData = [
  [120, 90, 60],
  [140, 100, 70],
  [130, 110, 80],
  [150, 120, 90],
  [170, 130, 95],
  [190, 150, 110],
];

const statusSegments = [
  { label: "Completed", value: 1186, color: "#17b26a" },
  { label: "Pending", value: 62, color: "#f79009" },
  { label: "Failed", value: 36, color: "#f04438" },
];

const stats = [
  { label: "Total bookings", value: "1,284", delta: 12.5, positive: true, spark: [4, 5, 4.5, 6, 6.5, 7, 8.5], color: "#207ce1" },
  { label: "Completion rate", value: "92.4%", delta: 3.1, positive: true, spark: [6, 6.2, 6.1, 6.6, 6.8, 7, 7.4], color: "#17b26a" },
  { label: "Avg. delivery ETA", value: "38 min", delta: -6, positive: true, unit: "min", spark: [8, 7.6, 7.8, 6.9, 6.4, 6.1, 5.6], color: "#7a5af8" },
  { label: "Cancelled", value: "2.8%", delta: -0.7, positive: true, spark: [5, 4.6, 4.8, 4.2, 3.9, 3.4, 3.1], color: "#f04438" },
];

/* ------------------------------------------------------------------ */
/* Small building blocks                                              */
/* ------------------------------------------------------------------ */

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
    <button className="flex h-10 min-w-[150px] items-center justify-between gap-3 rounded-lg bg-white px-3.5 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
      <span className="truncate">{children}</span>
      <Icon width={17} height={17} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

function Legend({ items }: { items: Array<{ label: string; color: string }> }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2 text-[13px] font-semibold text-[#475467]">
          <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
          {item.label}
        </div>
      ))}
    </div>
  );
}

function Sparkline({ points, color }: { points: number[]; color: string }) {
  const w = 96;
  const h = 32;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;
  const coords = points.map((p, i) => ({
    x: (i / (points.length - 1)) * w,
    y: h - ((p - min) / span) * (h - 4) - 2,
  }));
  const line = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
  const area = `${line} L ${w} ${h} L 0 ${h} Z`;
  const gid = useId();
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-8 w-24" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StatTile({ stat }: { stat: (typeof stats)[number] }) {
  const up = stat.delta >= 0;
  const good = stat.positive;
  const DeltaIcon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-[#d5dde2] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-[#667085]">{stat.label}</p>
        <p className="mt-1.5 text-[26px] font-bold leading-none tracking-tight text-[#101828]">{stat.value}</p>
        <div className="mt-2.5 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[12px] font-semibold ${
              good ? "bg-[#ecfdf3] text-[#027a48]" : "bg-[#fef3f2] text-[#b42318]"
            }`}
          >
            <DeltaIcon width={12} height={12} />
            {Math.abs(stat.delta)}
            {stat.unit ? ` ${stat.unit}` : "%"}
          </span>
          <span className="text-[12px] font-medium text-[#98a2b3]">vs last period</span>
        </div>
      </div>
      <Sparkline points={stat.spark} color={stat.color} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Area / line trend chart                                            */
/* ------------------------------------------------------------------ */

function niceCeil(value: number, step: number) {
  return Math.ceil(value / step) * step;
}

function smoothPath(pts: Array<{ x: number; y: number }>) {
  if (pts.length < 2) return "";
  const d = [`M ${pts[0].x} ${pts[0].y}`];
  const t = 0.18;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) * t;
    const c1y = p1.y + (p2.y - p0.y) * t;
    const c2x = p2.x - (p3.x - p1.x) * t;
    const c2y = p2.y - (p3.y - p1.y) * t;
    d.push(`C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`);
  }
  return d.join(" ");
}

function BookingOverviewChart() {
  const [active, setActive] = useState<number | null>(null);
  const gid = useId();

  const W = 960;
  const H = 340;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const yMax = niceCeil(Math.max(...overviewBookings), 200);
  const ticks = Array.from({ length: yMax / 200 + 1 }, (_, i) => yMax - i * 200);

  const x = (i: number) => padL + (i / (overviewBookings.length - 1)) * innerW;
  const y = (v: number) => padT + (1 - v / yMax) * innerH;

  const pts = overviewBookings.map((v, i) => ({ x: x(i), y: y(v) }));
  const line = smoothPath(pts);
  const area = `${line} L ${pts[pts.length - 1].x} ${padT + innerH} L ${pts[0].x} ${padT + innerH} Z`;

  return (
    <div className="mt-5 w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Monthly booking volume trend">
        <defs>
          <linearGradient id={`area-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#207ce1" stopOpacity="0.20" />
            <stop offset="100%" stopColor="#207ce1" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* gridlines + y labels */}
        {ticks.map((tick) => {
          const gy = y(tick);
          return (
            <g key={tick}>
              <line x1={padL} y1={gy} x2={W - padR} y2={gy} stroke="#eef2f6" strokeWidth="1" />
              <text x={padL - 10} y={gy + 4} textAnchor="end" fontSize="12" fontWeight="600" fill="#98a2b3">
                {tick}
              </text>
            </g>
          );
        })}

        {/* x labels */}
        {MONTHS.map((m, i) => (
          <text key={m} x={x(i)} y={H - 10} textAnchor="middle" fontSize="12" fontWeight="600" fill="#98a2b3">
            {m}
          </text>
        ))}

        <path d={area} fill={`url(#area-${gid})`} />
        <path d={line} fill="none" stroke="#207ce1" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />

        {/* active guide + marker */}
        {active !== null && (
          <g>
            <line x1={x(active)} y1={padT} x2={x(active)} y2={padT + innerH} stroke="#207ce1" strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />
            <circle cx={x(active)} cy={y(overviewBookings[active])} r="5.5" fill="#207ce1" stroke="#fff" strokeWidth="2.5" />
          </g>
        )}

        {/* tooltip */}
        {active !== null &&
          (() => {
            const cx = x(active);
            const cy = y(overviewBookings[active]);
            const boxW = 108;
            const boxH = 44;
            const tx = Math.min(Math.max(cx - boxW / 2, padL), W - padR - boxW);
            const ty = Math.max(cy - boxH - 14, 4);
            return (
              <g pointerEvents="none">
                <rect x={tx} y={ty} width={boxW} height={boxH} rx="8" fill="#101828" />
                <text x={tx + 12} y={ty + 18} fontSize="12" fontWeight="600" fill="#98a2b3">
                  {MONTHS[active]}
                </text>
                <text x={tx + 12} y={ty + 34} fontSize="14" fontWeight="700" fill="#ffffff">
                  {overviewBookings[active].toLocaleString()} bookings
                </text>
              </g>
            );
          })()}

        {/* hover hit areas */}
        {overviewBookings.map((_, i) => {
          const left = i === 0 ? padL : (x(i - 1) + x(i)) / 2;
          const right = i === overviewBookings.length - 1 ? W - padR : (x(i) + x(i + 1)) / 2;
          return (
            <rect
              key={i}
              x={left}
              y={padT}
              width={right - left}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            />
          );
        })}
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Grouped bar chart                                                  */
/* ------------------------------------------------------------------ */

function GroupedBarChart({
  series,
  labels,
  data,
}: {
  series: Array<{ label: string; color: string }>;
  labels: string[];
  data: number[][];
}) {
  const [active, setActive] = useState<{ g: number; s: number } | null>(null);

  const W = 520;
  const H = 300;
  const padL = 36;
  const padR = 12;
  const padT = 16;
  const padB = 30;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const yMax = niceCeil(Math.max(...data.flat()), 50);
  const ticks = Array.from({ length: yMax / 50 + 1 }, (_, i) => yMax - i * 50);

  const groupW = innerW / data.length;
  const barGap = 5;
  const barW = Math.min(16, (groupW * 0.62 - barGap * (series.length - 1)) / series.length);
  const clusterW = barW * series.length + barGap * (series.length - 1);

  const yBase = padT + innerH;
  const yFor = (v: number) => (v / yMax) * innerH;

  return (
    <div className="mt-4 w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Grouped bar chart">
        {ticks.map((tick) => {
          const gy = padT + (1 - tick / yMax) * innerH;
          return (
            <g key={tick}>
              <line x1={padL} y1={gy} x2={W - padR} y2={gy} stroke="#eef2f6" strokeWidth="1" />
              <text x={padL - 8} y={gy + 4} textAnchor="end" fontSize="11" fontWeight="600" fill="#98a2b3">
                {tick}
              </text>
            </g>
          );
        })}

        {data.map((group, g) => {
          const groupStart = padL + g * groupW + (groupW - clusterW) / 2;
          return (
            <g key={g}>
              {group.map((value, s) => {
                const bx = groupStart + s * (barW + barGap);
                const bh = yFor(value);
                const isActive = active?.g === g && active?.s === s;
                return (
                  <g key={s}>
                    <rect
                      x={bx}
                      y={yBase - bh}
                      width={barW}
                      height={bh}
                      rx="3"
                      fill={series[s].color}
                      opacity={active && !isActive ? 0.4 : 1}
                      onMouseEnter={() => setActive({ g, s })}
                      onMouseLeave={() => setActive(null)}
                    />
                    {isActive && (
                      <text x={bx + barW / 2} y={yBase - bh - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill="#101828">
                        {value}
                      </text>
                    )}
                  </g>
                );
              })}
              <text x={padL + g * groupW + groupW / 2} y={H - 9} textAnchor="middle" fontSize="11" fontWeight="600" fill="#98a2b3">
                {labels[g]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Donut chart                                                        */
/* ------------------------------------------------------------------ */

function DonutChart({ segments }: { segments: typeof statusSegments }) {
  const [active, setActive] = useState<number | null>(null);
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  const size = 200;
  const stroke = 26;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;

  let offset = 0;
  const arcs = segments.map((seg) => {
    const frac = seg.value / total;
    const dash = frac * circ;
    const arc = { seg, dash, gap: circ - dash, rotation: (offset / total) * 360 };
    offset += seg.value;
    return arc;
  });

  const center = active === null ? { top: total.toLocaleString(), sub: "Total bookings" } : { top: `${((segments[active].value / total) * 100).toFixed(1)}%`, sub: segments[active].label };

  return (
    <div className="mt-2 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" role="img" aria-label="Booking status distribution">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f2f4f7" strokeWidth={stroke} />
          {arcs.map((arc, i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={arc.seg.color}
              strokeWidth={active === i ? stroke + 5 : stroke}
              strokeDasharray={`${arc.dash} ${arc.gap}`}
              strokeDashoffset={-((arc.rotation / 360) * circ)}
              strokeLinecap="butt"
              opacity={active === null || active === i ? 1 : 0.35}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              style={{ transition: "stroke-width 100ms linear, opacity 100ms linear" }}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[28px] font-bold leading-none tracking-tight text-[#101828]">{center.top}</span>
          <span className="mt-1.5 text-[12px] font-semibold text-[#667085]">{center.sub}</span>
        </div>
      </div>

      <div className="flex w-full max-w-[220px] flex-col gap-1">
        {segments.map((seg, i) => (
          <button
            key={seg.label}
            type="button"
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            className={`flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition duration-100 ease-linear ${
              active === i ? "bg-[#f9fafb]" : ""
            }`}
          >
            <span className="flex items-center gap-2.5 text-[13px] font-semibold text-[#344054]">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
              {seg.label}
            </span>
            <span className="flex items-baseline gap-1.5">
              <span className="text-[14px] font-bold text-[#101828]">{seg.value.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-[#98a2b3]">{((seg.value / total) * 100).toFixed(1)}%</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Board                                                              */
/* ------------------------------------------------------------------ */

export function BookingAnalyticsBoard() {
  return (
    <div className="space-y-6 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatTile key={stat.label} stat={stat} />
        ))}
      </div>

      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[18px] font-semibold text-[#101828]">Booking Overview</h1>
            <p className="mt-1 text-[14px] font-medium text-[#667085]">Monthly booking volume · hover to inspect a month</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Legend items={[{ label: "Bookings", color: "#207ce1" }]} />
            <FilterButton>All Services</FilterButton>
            <FilterButton icon="calendar">From - to</FilterButton>
          </div>
        </div>
        <BookingOverviewChart />
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="text-[16px] font-semibold text-[#101828]">Booking Type</h2>
            <FilterButton icon="calendar">From - to</FilterButton>
          </div>
          <div className="mt-5">
            <Legend items={typeSeries} />
          </div>
          <GroupedBarChart series={typeSeries} labels={typeMonths} data={typeData} />
        </Card>

        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h2 className="text-[16px] font-semibold text-[#101828]">Booking Status</h2>
            <FilterButton icon="calendar">From - to</FilterButton>
          </div>
          <DonutChart segments={statusSegments} />
        </Card>
      </div>
    </div>
  );
}
