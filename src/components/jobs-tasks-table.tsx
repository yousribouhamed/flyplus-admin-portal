"use client";

import { useState, type ReactNode } from "react";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { LiveUpdateStatus, RecentUpdateMark, recentlyUpdatedRowClass } from "@/components/live-update-status";
import { JOB_TASK_DETAIL, JOB_TASKS, type JobTask } from "@/data";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(130px,0.85fr)_minmax(160px,0.95fr)_minmax(160px,0.95fr)_minmax(120px,0.7fr)_minmax(190px,1fr)_minmax(170px,0.95fr)_minmax(90px,0.5fr)]";

const columns = [
  { key: "jobId", label: "Jobs ID" },
  { key: "createdAt", label: "Created at" },
  { key: "assignedType", label: "Assigned type" },
  { key: "agentId", label: "Agent ID" },
  { key: "status", label: "Status" },
  { key: "assignedAgent", label: "Assigned Agent" },
  { key: "details", label: "" },
];

const jobStatusMeta: Record<JobTask["status"], { label: string; tone: StatusBadgeTone }> = {
  cancelled: { label: "Cancelled", tone: "Delivery Failed" },
  "in-progress": { label: "in Progress", tone: "In Pickup" },
  complete: { label: "Complete", tone: "Delivered" },
  "out-for-delivery": { label: "Out for delivery", tone: "Out for Delivery" },
};

function FilterSelect({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <button
      className={`flex h-9 min-w-0 items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-left text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] ${className}`}
    >
      <span className="truncate">{children}</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

function SecondaryButton({ children }: { children: ReactNode }) {
  return (
    <button className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-white px-3 py-2 text-[14px] font-semibold whitespace-nowrap text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
      {children}
    </button>
  );
}

function PrimaryButton({
  children,
  onClick,
  ariaExpanded,
}: {
  children: ReactNode;
  onClick?: () => void;
  ariaExpanded?: boolean;
}) {
  return (
    <button
      aria-expanded={ariaExpanded}
      onClick={onClick}
      className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-brand px-3 py-2 text-[14px] font-semibold whitespace-nowrap text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-transparent ring-inset transition duration-100 ease-linear hover:brightness-95"
    >
      {children}
    </button>
  );
}

function StatusTabs() {
  const tabs = ["All", "New", "In Progress", "Completed", "Failed"];

  return (
    <div className="inline-flex h-10 items-center gap-0.5 rounded-lg bg-[#f9fafb] p-1 text-[14px] font-semibold text-[#667085] ring-1 ring-[#eaecf0] ring-inset">
      {tabs.map((tab, index) => (
        <button
          key={tab}
          className={`h-8 rounded-md px-3 transition duration-100 ease-linear ${
            index === 0
              ? "bg-white text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.06)] ring-1 ring-[#d0d5dd] ring-inset"
              : "hover:bg-white hover:text-[#344054]"
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

function JobStatusBadge({ status }: { status: JobTask["status"] }) {
  const meta = jobStatusMeta[status];
  return <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>;
}

export function JobsTasksTable() {
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex h-9 w-full max-w-[460px] items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
            <Search width={16} height={16} className="text-[#98a2b3]" />
            <input
              placeholder="Search"
              className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
            />
          </div>
          <LiveUpdateStatus label="Jobs & tasks" />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#eaecf0] pt-3">
          <StatusTabs />
          <div className="flex flex-wrap items-center gap-2.5">
            <FilterSelect className="w-[150px]">Type</FilterSelect>
            <FilterSelect className="w-[170px]">Assigned Agent</FilterSelect>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[1120px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {columns.map((column) => (
              <HeaderCell key={column.key}>
                {column.label && (
                  <>
                    <span>{column.label}</span>
                    <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
                  </>
                )}
              </HeaderCell>
            ))}
          </div>

          <div className="rounded-xl">
            {JOB_TASKS.map((job, index) => {
              const recentlyUpdated = index === 1 || index === 4;

              return (
                <div
                  key={job.jobId}
                  className={`grid w-full ${COLS} items-center ${
                    recentlyUpdated ? recentlyUpdatedRowClass : ""
                  } ${index !== JOB_TASKS.length - 1 ? "border-b border-[#d5dde2]" : ""}`}
                >
                  <Cell>{job.jobId}</Cell>
                  <Cell>{job.createdAt}</Cell>
                  <Cell>{job.assignedType}</Cell>
                  <Cell>{job.agentId}</Cell>
                  <Cell>
                    <div className="grid gap-1">
                      <JobStatusBadge status={job.status} />
                      {index === 1 && <RecentUpdateMark label="Status synced" />}
                    </div>
                  </Cell>
                  <Cell>
                    <div className="grid gap-1">
                      <span>{job.assignedAgent}</span>
                      {index === 4 && <RecentUpdateMark label="Assignment synced" />}
                    </div>
                  </Cell>
                  <Cell>
                    <button
                      aria-expanded={expandedJobId === job.jobId}
                      aria-label={`Show details for job ${job.jobId}`}
                      className="grid size-8 place-items-center rounded-md text-[#1f232c] transition duration-100 ease-linear hover:bg-black/[0.03]"
                      onClick={() =>
                        setExpandedJobId((current) => (current === job.jobId ? null : job.jobId))
                      }
                    >
                      <ChevronDown
                        width={18}
                        height={18}
                        className={`transition duration-100 ease-linear ${
                          expandedJobId === job.jobId ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </Cell>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {expandedJobId && <JobDetailPanel />}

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

function JobDetailPanel() {
  const [isRearrangeOpen, setIsRearrangeOpen] = useState(false);
  const [rearrangeMode, setRearrangeMode] = useState<"add" | "separate">("add");

  return (
    <section className="rounded-xl border border-[#e4e7ec] bg-[#f9fafb] p-3">
      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-[#eaecf0] pb-3">
        <div className="flex flex-wrap items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full bg-[#dbeafe] text-[14px] font-semibold text-brand">
              HT
            </div>
            <div>
              <p className="text-[12px] font-semibold text-[#98a2b3]">Assigned to</p>
              <p className="text-[14px] font-semibold text-[#22292f]">{JOB_TASK_DETAIL.assignedTo}</p>
            </div>
          </div>

          <div>
            <p className="text-[12px] font-semibold text-[#98a2b3]">Agent ID</p>
            <p className="text-[14px] font-semibold text-[#22292f]">{JOB_TASK_DETAIL.agentId}</p>
          </div>

          <div>
            <p className="text-[12px] font-semibold text-[#98a2b3]">Status</p>
            <div className="mt-1">
              <StatusBadge tone="Scheduled">{JOB_TASK_DETAIL.status}</StatusBadge>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SecondaryButton>Extract</SecondaryButton>
          <PrimaryButton
            ariaExpanded={isRearrangeOpen}
            onClick={() => setIsRearrangeOpen((current) => !current)}
          >
            Re-arrange
            <ChevronDown width={16} height={16} className="text-white/80" />
          </PrimaryButton>
        </div>

        {isRearrangeOpen && (
          <RearrangePanel
            selectedMode={rearrangeMode}
            onSelectMode={setRearrangeMode}
          />
        )}
      </div>

      <div className="divide-y divide-[#eaecf0]">
        {JOB_TASK_DETAIL.tasks.map((task, index) => (
          <div
            key={`${task.taskId}-${index}`}
            className="grid grid-cols-[36px_minmax(120px,0.7fr)_minmax(220px,1.3fr)_minmax(120px,0.7fr)_minmax(120px,0.7fr)_minmax(120px,0.7fr)] items-center gap-4 py-3"
          >
            <span className="grid size-5 place-items-center rounded-md border border-[#d0d5dd] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]" />
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-[#7f93a4]">Task ID</p>
              <p className="text-[14px] font-medium text-[#22292f]">{task.taskId}</p>
            </div>
            <p className="min-w-0 truncate text-[14px] font-medium text-[#22292f]">{task.taskName}</p>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-[#7f93a4]">Booking ID</p>
              <p className="text-[14px] font-medium text-[#22292f]">{task.bookingId}</p>
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-[#7f93a4]">Number of bags</p>
              <p className="text-[14px] font-medium text-[#22292f]">{task.bags}</p>
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-[#7f93a4]">Status</p>
              <div className="mt-1">
                <StatusBadge tone="Delivery Failed">{task.status}</StatusBadge>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function RearrangePanel({
  selectedMode,
  onSelectMode,
}: {
  selectedMode: "add" | "separate";
  onSelectMode: (mode: "add" | "separate") => void;
}) {
  return (
    <div className="absolute right-0 top-[calc(100%+12px)] z-20 w-full max-w-[420px] rounded-xl border border-[#eaecf0] bg-white p-4 shadow-[0_12px_24px_rgba(16,24,40,0.12)]">
      <div className="flex flex-col gap-3">
        <RearrangeOption
          title="Add another job"
          description="Transfer selected order to another job"
          isSelected={selectedMode === "add"}
          onSelect={() => onSelectMode("add")}
        />
        <RearrangeOption
          title="Create a separate job"
          description="Create a separate job for this specific booking"
          isSelected={selectedMode === "separate"}
          onSelect={() => onSelectMode("separate")}
        />
      </div>

      <button className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg bg-brand px-4 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition duration-100 ease-linear hover:brightness-95">
        Proceed
      </button>
    </div>
  );
}

function RearrangeOption({
  title,
  description,
  isSelected,
  onSelect,
}: {
  title: string;
  description: string;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      className="flex w-full items-start gap-3 rounded-lg p-2 text-left transition duration-100 ease-linear hover:bg-[#f9fafb]"
      onClick={onSelect}
    >
      <span
        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition duration-100 ease-linear ${
          isSelected ? "border-brand bg-brand" : "border-[#98a2b3] bg-white"
        }`}
      >
        {isSelected && <span className="size-2 rounded-full bg-white" />}
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] font-semibold text-[#22292f]">{title}</span>
        <span className="mt-0.5 block text-[13px] leading-5 text-[#7f93a4]">
          {description}
        </span>
      </span>
    </button>
  );
}

function HeaderCell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-9 min-w-0 items-center gap-1 px-3 text-[14px] font-medium whitespace-nowrap text-[#22292f]">
      {children}
    </div>
  );
}

function Cell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[46px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f]">
      {children}
    </div>
  );
}
