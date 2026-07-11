"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { FC, ReactNode, SVGProps } from "react";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { Button } from "@/components/base/button";
import { CreateFlightModal } from "@/components/create-flight-modal";
import { ImportFlightsModal } from "@/components/import-flights-modal";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { Drawer, DrawerClose, DrawerPopup } from "@/components/ui/drawer";
import {
  CONTROL_FLIGHTS,
  CONTROL_TOWER_METRICS,
  CONTROL_TOWER_STAGES,
  type ControlFlight,
  type ControlTowerMetric,
} from "@/data";
import {
  Building,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Clock,
  InfoCircle,
  Luggage,
  Alert,
  Monitor,
  Plane,
  Search,
  Settings,
  Shield,
  Warehouse,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(84px,0.6fr)_minmax(150px,1fr)_minmax(184px,1.1fr)_minmax(72px,0.5fr)_minmax(260px,1.7fr)_minmax(90px,0.6fr)_minmax(64px,0.45fr)_minmax(120px,0.7fr)_minmax(110px,0.65fr)_minmax(116px,0.7fr)_minmax(116px,0.7fr)_minmax(56px,0.4fr)]";

const columns = [
  "Flight",
  "Airline",
  "Stage Progress",
  "STD",
  "Pickup",
  "Batches",
  "Pax",
  "Expected Bags",
  "Actual Bags",
  "Exceptions",
  "Status",
  "Actions",
];

const metricIcons: Record<string, FC<SVGProps<SVGSVGElement>>> = {
  flights: Plane,
  expected: Luggage,
  actual: Luggage,
  hotel: Building,
  warehouse: Warehouse,
  screened: Shield,
  risk: Alert,
  exceptions: InfoCircle,
};

const metricToneStyles: Record<
  ControlTowerMetric["tone"],
  { box: string; icon: string }
> = {
  neutral: { box: "bg-[#eff8ff]", icon: "text-[#207ce1]" },
  warning: { box: "bg-[#fffaeb]", icon: "text-[#f79009]" },
  critical: { box: "bg-[#fef3f2]", icon: "text-[#d92d20]" },
};

const statusTone: Record<ControlFlight["status"], StatusBadgeTone> = {
  "on-track": "On Track",
  "at-risk": "At Risk",
  critical: "Critical",
};

const statusLabel: Record<ControlFlight["status"], string> = {
  "on-track": "On Track",
  "at-risk": "At Risk",
  critical: "Critical",
};

function StatCard({ metric }: { metric: ControlTowerMetric }) {
  const Icon = metricIcons[metric.key] ?? Luggage;
  const tone = metricToneStyles[metric.tone];
  return (
    <div className="flex items-center gap-3.5 rounded-xl border border-[#eaecf0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
      <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${tone.box}`}>
        <Icon width={20} height={20} className={tone.icon} />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[13px] font-medium text-[#667085]">
          {metric.label}
        </p>
        <p className="text-[22px] leading-tight font-semibold text-[#101828]">
          {metric.value.toLocaleString()}
        </p>
      </div>
    </div>
  );
}

function StageProgress({ stage }: { stage: ControlFlight["stage"] }) {
  const index = CONTROL_TOWER_STAGES.indexOf(stage);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-brand" />
        <span className="text-[13px] font-semibold text-[#344054]">{stage}</span>
      </div>
      <div className="flex items-center gap-1">
        {CONTROL_TOWER_STAGES.map((s, i) => (
          <span
            key={s}
            title={s}
            className={`h-1.5 flex-1 rounded-full ${
              i <= index ? "bg-brand" : "bg-[#eaecf0]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function PickupChips({ pickups }: { pickups: string[] }) {
  const visible = pickups.slice(0, 2);
  const remaining = pickups.length - visible.length;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      {visible.map((p) => (
        <span
          key={p}
          className="max-w-[150px] truncate rounded-md bg-[#f2f4f7] px-2 py-1 text-[12px] font-medium text-[#344054]"
        >
          {p}
        </span>
      ))}
      {remaining > 0 && (
        <span className="rounded-md bg-[#f2f4f7] px-2 py-1 text-[12px] font-medium text-[#667085]">
          +{remaining} more
        </span>
      )}
    </div>
  );
}

function ExceptionCount({ count }: { count: number }) {
  if (count === 0) {
    return <span className="text-[#98a2b3]">0</span>;
  }
  return (
    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#fffaeb] px-2 text-[12px] font-semibold text-[#b54708]">
      {count}
    </span>
  );
}

function FilterSelect({
  children,
  icon: Icon,
  className = "",
}: {
  children: ReactNode;
  icon?: FC<SVGProps<SVGSVGElement>>;
  className?: string;
}) {
  return (
    <button
      className={`flex h-10 min-w-0 items-center gap-2 rounded-lg bg-white px-3 py-2 text-left text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] ${className}`}
    >
      {Icon && <Icon width={16} height={16} className="shrink-0 text-[#98a2b3]" />}
      <span className="truncate">{children}</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

function IconButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: FC<SVGProps<SVGSVGElement>>;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] hover:text-[#344054]"
    >
      <Icon width={18} height={18} />
    </button>
  );
}

export function ControlTowerBoard() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const router = useRouter();

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      {/* KPI grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {CONTROL_TOWER_METRICS.map((metric) => (
          <StatCard key={metric.key} metric={metric} />
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eaecf0] pt-6">
        <div className="flex h-10 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={16} height={16} className="text-[#98a2b3]" />
          <input
            placeholder="Search flight, airline or pickup"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex items-center gap-1.5 text-[13px] font-medium whitespace-nowrap text-[#667085]">
            <Clock width={16} height={16} className="text-[#98a2b3]" />
            Last refreshed 7:26:48 AM
          </span>
          <IconButton
            icon={Monitor}
            label="Presentation mode"
            onClick={() => router.push("/control-tower/presentation")}
          />
          <IconButton
            icon={Settings}
            label="Board settings"
            onClick={() => setSettingsOpen(true)}
          />
          <FilterSelect icon={Clock} className="w-[170px]">
            Next 6 hours
          </FilterSelect>
          <ImportFlightsModal />
          <CreateFlightModal />
        </div>
      </div>

      <ControlTowerSettingsDrawer open={settingsOpen} onOpenChange={setSettingsOpen} />

      <ControlTowerFlightsTable />
    </div>
  );
}

export function ControlTowerFlightsTable() {
  return (
    <>
      <div className="overflow-x-auto">
        <div className="min-w-[1460px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {columns.map((label, i) => (
              <HeaderCell key={i}>
                {label && (
                  <>
                    <span>{label}</span>
                    <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                  </>
                )}
              </HeaderCell>
            ))}
          </div>

          <div className="rounded-xl">
            {CONTROL_FLIGHTS.map((flight, index) => (
              <div
                key={flight.flight}
                className={`grid w-full ${COLS} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                  index !== CONTROL_FLIGHTS.length - 1
                    ? "border-b border-[#d5dde2]"
                    : ""
                }`}
              >
                <Cell className="font-semibold">{flight.flight}</Cell>
                <Cell>{flight.airline}</Cell>
                <Cell>
                  <StageProgress stage={flight.stage} />
                </Cell>
                <Cell>{flight.std}</Cell>
                <Cell>
                  <PickupChips pickups={flight.pickups} />
                </Cell>
                <Cell>{flight.batches}</Cell>
                <Cell>{flight.pax}</Cell>
                <Cell>{flight.expectedBags}</Cell>
                <Cell>{flight.actualBags}</Cell>
                <Cell>
                  <ExceptionCount count={flight.exceptions} />
                </Cell>
                <Cell>
                  <StatusBadge tone={statusTone[flight.status]}>
                    {statusLabel[flight.status]}
                  </StatusBadge>
                </Cell>
                <Cell>
                  <TableActionsMenu
                    label={flight.flight}
                    viewHref={`/control-tower/${encodeURIComponent(flight.flight)}`}
                  />
                </Cell>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pagination */}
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
    </>
  );
}

function ControlTowerSettingsDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [direction, setDirection] = useState<"arrivals" | "departures">("arrivals");
  const [settings, setSettings] = useState({
    monitoringWindow: "70",
    bagRatio: "70",
    warehouseIntake: "1.5",
    screeningCompletion: "6",
    loadingCompletion: "3",
    finalReadiness: "1",
    atRiskThreshold: "70",
    criticalThreshold: "40",
  });

  const updateSetting = (key: keyof typeof settings) => (value: string) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup className="max-w-[580px] overflow-hidden bg-[#f8fafc]" position="right">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="sticky top-0 z-10 border-b border-[#eaecf0] bg-white px-6 py-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[#667085]">Control Tower</p>
                <h2 className="mt-1 text-[20px] font-semibold text-[#101828]">
                  Settings
                </h2>
                <p className="mt-1 text-[14px] font-medium leading-5 text-[#667085]">
                  Configure flight monitoring, bag estimates, stage cutoffs and risk rules.
                </p>
              </div>
              <DrawerClose
                render={
                  <button
                    className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#d0d5dd] bg-white text-[20px] leading-none text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition duration-100 ease-linear hover:bg-[#f9fafb] hover:text-[#344054]"
                    aria-label="Close settings"
                  >
                    ×
                  </button>
                }
              />
            </div>

            <div
              className="mt-5 grid grid-cols-2 rounded-lg bg-[#f2f4f7] p-1 text-[14px] font-semibold text-[#667085]"
              aria-label="Flight direction"
            >
              <button
                type="button"
                onClick={() => setDirection("arrivals")}
                className={`h-9 rounded-md transition duration-100 ease-linear ${
                  direction === "arrivals"
                    ? "bg-white text-[#22292f] shadow-[0_1px_2px_rgba(16,24,40,0.06)] ring-1 ring-[#d0d5dd] ring-inset"
                    : "hover:bg-white hover:text-[#344054]"
                }`}
              >
                Arrivals
              </button>
              <button
                type="button"
                onClick={() => setDirection("departures")}
                className={`h-9 rounded-md transition duration-100 ease-linear ${
                  direction === "departures"
                    ? "bg-white text-[#22292f] shadow-[0_1px_2px_rgba(16,24,40,0.06)] ring-1 ring-[#d0d5dd] ring-inset"
                    : "hover:bg-white hover:text-[#344054]"
                }`}
              >
                Departures
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            <div className="flex flex-col gap-4">
              <SettingsSection
                icon={Plane}
                iconClassName="bg-[#eff8ff] text-brand"
                title="Flight Monitoring"
              >
                <SettingCard
                  title="Monitoring window"
                  description="How far ahead of schedule time of departure to begin tracking flights"
                  value={settings.monitoringWindow}
                  onChange={updateSetting("monitoringWindow")}
                  suffix="hours"
                />
              </SettingsSection>

              <SettingsSection
                icon={Luggage}
                iconClassName="bg-[#f4ebff] text-[#7f56d9]"
                title="Bag Estimation"
              >
                <SettingCard
                  title="Default bag ratio"
                  description="Bags per passenger for expected bag calculation"
                  value={settings.bagRatio}
                  onChange={updateSetting("bagRatio")}
                  suffix="bags/pax"
                  note="Example: 200 passengers x 1.5 = 300 expected bags"
                />
              </SettingsSection>

              <SettingsSection
                icon={Clock}
                iconClassName="bg-[#eff8ff] text-brand"
                title="Bag Distribution Stage Cutoffs"
                description="Define when each stage must be completed, relative to schedule time of departure (STD)"
              >
                <CutoffRow label="Warehouse Intake" value={settings.warehouseIntake} onChange={updateSetting("warehouseIntake")} suffix="hrs before STD" />
                <CutoffRow label="Screening Completion" value={settings.screeningCompletion} onChange={updateSetting("screeningCompletion")} suffix="hrs before STD" />
                <CutoffRow label="Loading Completion" value={settings.loadingCompletion} onChange={updateSetting("loadingCompletion")} suffix="hrs before STD" />
                <CutoffRow label="Final Readiness" value={settings.finalReadiness} onChange={updateSetting("finalReadiness")} suffix="hrs before STD" />
              </SettingsSection>

              <SettingsSection
                icon={Alert}
                iconClassName="bg-[#fef3f2] text-[#d92d20]"
                title="Risk Rules"
                description="Percentage of bags that must reach the expected stage by cutoff. Below these, flights are flagged."
              >
                <RiskRow color="#f79009" label="At risk threshold" value={settings.atRiskThreshold} onChange={updateSetting("atRiskThreshold")} />
                <RiskRow color="#f04438" label="Critical threshold" value={settings.criticalThreshold} onChange={updateSetting("criticalThreshold")} />
              </SettingsSection>
            </div>
          </div>

          <div className="sticky bottom-0 z-10 border-t border-[#eaecf0] bg-white px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-[#667085]">
                Changes apply to all monitored flights.
              </p>
              <div className="flex items-center gap-2">
                <DrawerClose render={<Button color="secondary">Cancel</Button>} />
                <Button onClick={() => onOpenChange(false)}>Save Settings</Button>
              </div>
            </div>
          </div>
        </div>
      </DrawerPopup>
    </Drawer>
  );
}

function SettingsSection({
  icon: Icon,
  iconClassName,
  title,
  description,
  children,
}: {
  icon: FC<SVGProps<SVGSVGElement>>;
  iconClassName: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#eaecf0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-start gap-3">
        <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${iconClassName}`}>
          <Icon width={16} height={16} />
        </span>
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-[#101828]">{title}</h3>
          {description && (
            <p className="mt-2 text-[14px] font-medium leading-5 text-[#7890a5]">{description}</p>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-3">{children}</div>
    </section>
  );
}

function SettingCard({
  title,
  description,
  value,
  onChange,
  suffix,
  note,
}: {
  title: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
  suffix: string;
  note?: string;
}) {
  return (
    <div className="rounded-lg bg-[#f8fafc] p-3 ring-1 ring-[#eaecf0] ring-inset">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-[#101828]">{title}</p>
          <p className="mt-1 text-[14px] font-medium leading-5 text-[#667085]">{description}</p>
        </div>
        <EditableValueField value={value} onChange={onChange} suffix={suffix} ariaLabel={title} />
      </div>
      {note && (
        <div className="mt-3 rounded-md bg-white px-3 py-2 text-[12px] font-medium text-[#667085] ring-1 ring-[#eaecf0] ring-inset">
          {note}
        </div>
      )}
    </div>
  );
}

function CutoffRow({
  label,
  value,
  onChange,
  suffix,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  suffix: string;
}) {
  return (
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-3 rounded-lg bg-[#f8fafc] px-3 py-2 ring-1 ring-[#eaecf0] ring-inset">
      <span className="text-[14px] font-semibold text-[#22292f]">{label}</span>
      <EditableValueField value={value} onChange={onChange} suffix={suffix} ariaLabel={label} />
    </div>
  );
}

function RiskRow({
  color,
  label,
  value,
  onChange,
}: {
  color: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-3 rounded-lg bg-[#f8fafc] px-3 py-2 ring-1 ring-[#eaecf0] ring-inset">
      <span className="flex items-center gap-2 text-[14px] font-semibold text-[#22292f]">
        <span className="size-2 rounded-full" style={{ backgroundColor: color }} />
        {label}
      </span>
      <span className="flex items-center gap-2 text-[14px] font-medium text-[#667085]">
        Below
        <EditableValueField value={value} onChange={onChange} suffix="%" ariaLabel={label} className="min-w-[92px]" />
      </span>
    </div>
  );
}

function EditableValueField({
  value,
  onChange,
  suffix,
  ariaLabel,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  suffix: string;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <label
      className={`inline-flex h-9 min-w-[126px] shrink-0 items-center rounded-lg bg-white text-[14px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus-within:ring-2 focus-within:ring-brand ${className}`}
    >
      <input
        aria-label={ariaLabel}
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/[^\d.]/g, ""))}
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-right text-[14px] font-semibold text-[#101828] outline-none"
      />
      <span className="shrink-0 pr-3 font-medium whitespace-nowrap text-[#9aabba]">{suffix}</span>
    </label>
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
