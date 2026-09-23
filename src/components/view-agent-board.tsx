"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { DetailPageActions } from "@/components/detail-page-actions";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import type { Agent, AgentStatus } from "@/data";
import { Alert, Download, MoreVertical, Pin, Trash } from "@/icons";
import { markDeleted } from "@/lib/deleted-records";

const agentStatusMeta: Record<AgentStatus, { label: string; tone: StatusBadgeTone }> = {
  active: { label: "Active", tone: "On Track" },
  inactive: { label: "Inactive", tone: "Critical" },
  pending: { label: "Pending", tone: "Pending" },
};

function InfoCard({
  title,
  action,
  children,
}: {
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#d5dde2] bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[16px] font-semibold text-brand">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">{children}</div>;
}

function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-[14px] font-medium text-[#7890a5]">{label}</p>
      <div className="mt-1 text-[15px] font-semibold text-[#22292f]">{value}</div>
    </div>
  );
}

function PendingInviteBanner() {
  const [resent, setResent] = useState(false);

  return (
    <span className="inline-flex items-center gap-2 rounded-lg bg-[#fef3e2] px-3 py-1.5 text-[13px] font-semibold text-[#b54708]">
      <Alert width={16} height={16} className="text-[#f79009]" />
      <span>
        {resent ? "Invitation resent." : <>Pending Invitation.{" "}<button type="button" onClick={() => setResent(true)} className="text-[#dc6803] underline decoration-[#dc6803] underline-offset-2 transition duration-100 ease-linear hover:text-[#b54708]">Resend Invite</button></>}
      </span>
    </span>
  );
}

function LastActivePill({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef2f2] px-2.5 py-1 text-[13px] font-semibold text-[#22292f]">
      <span className="size-1.5 rounded-full bg-[#f04438]" />
      {value}
    </span>
  );
}

function AgentDetails({ agent }: { agent: Agent }) {
  const router = useRouter();
  const isPending = agent.status === "pending";
  return (
    <InfoCard
      title={<><span>Agent Details</span>{isPending && <PendingInviteBanner />}</>}
      action={
        <DetailPageActions
          onEdit={() => router.push(`/agent-management/${encodeURIComponent(agent.id)}/edit`)}
          deleteTitle="Agent"
          deleteLabel={agent.name}
          onDeleted={() => {
            markDeleted("agent", agent.id);
            router.push("/agent-management");
          }}
        />
      }
    >
      <FieldGrid>
        <Field label="Agent ID" value={agent.id} />
        <Field label="Type" value={agent.role} />
        <Field label="Nationality" value={agent.nationality} />
        <Field label="Contact number" value={`+971${agent.contact}`} />
        <Field label="Airport" value="King Khalid Int'l" />
        <Field label="Last active" value={<LastActivePill value="12 min ago" />} />
      </FieldGrid>
    </InfoCard>
  );
}

function WorkSchedule() {
  return (
    <span className="text-[15px] font-semibold text-[#22292f]">
      09:45 <span className="text-brand">AM</span> - 17:30 <span className="text-brand">PM</span>
    </span>
  );
}

function ShiftDetails({ agent }: { agent: Agent }) {
  return (
    <InfoCard title="Shift Details" action={<Button>Edit</Button>}>
      <FieldGrid>
        <Field label="Shift name" value="Lewis Hamilton" />
        <Field label="Shift Type" value="Afternoon" />
        <Field label="Nationality" value={agent.nationality} />
        <Field label="Work Schedule" value={<WorkSchedule />} />
        <Field label="Days-off" value="Friday, Sunday, Monday" />
      </FieldGrid>
    </InfoCard>
  );
}

const documents = ["Driver License", "National ID Front", "National ID Back"];

function DocumentActionsMenu({ label }: { label: string }) {
  return (
    <Menu>
      <MenuTrigger
        aria-label={`Actions for ${label}`}
        className="grid size-8 place-items-center rounded-md text-[#1f232c] transition duration-100 ease-linear hover:bg-black/[0.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#207ce1]"
      >
        <MoreVertical width={18} height={18} />
      </MenuTrigger>
      <MenuPopup align="end" sideOffset={6} className="w-40">
        <MenuItem>View</MenuItem>
        <MenuItem>
          <span className="flex items-center gap-2">
            <Download width={16} height={16} />
            Download
          </span>
        </MenuItem>
        <MenuSeparator />
        <MenuItem variant="destructive">
          <span className="flex items-center gap-2">
            <Trash width={16} height={16} />
            Delete
          </span>
        </MenuItem>
      </MenuPopup>
    </Menu>
  );
}

function Documents() {
  return (
    <InfoCard title="Documents">
      <div className="overflow-x-auto">
        <div className="min-w-[520px] overflow-hidden rounded-xl border border-[#d5dde2]">
          <div className="grid grid-cols-[1fr_72px] items-center rounded-t-lg bg-[#eceff2]">
            <div className="flex h-9 min-w-0 items-center px-3 text-[14px] font-medium text-[#22292f]">Documents</div>
            <div className="flex h-9 min-w-0 items-center justify-end px-3 text-[14px] font-medium text-[#22292f]">Actions</div>
          </div>
          {documents.map((doc, index) => (
            <div
              key={doc}
              className={`grid grid-cols-[1fr_72px] items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                index !== documents.length - 1 ? "border-b border-[#d5dde2]" : ""
              }`}
            >
              <div className="flex min-h-14 min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f]">{doc}</div>
              <div className="flex min-h-14 min-w-0 items-center justify-end px-3 py-3">
                <DocumentActionsMenu label={doc} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </InfoCard>
  );
}

function LocationField({ label, placeholder }: { label: string; placeholder: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[13px] font-semibold text-[#101828]">{label}</label>
      <input
        placeholder={placeholder}
        className="h-10 w-full rounded-lg bg-white px-3 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
      />
    </div>
  );
}

function CurrentLocation() {
  return (
    <InfoCard title="Current/Last Location">
      <div className="relative h-[240px] overflow-hidden rounded-xl border border-[#eaecf0]">
        {/* faux map surface */}
        <div className="absolute inset-0 bg-[#eef1f4]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(253,242,242,0.9),transparent_45%),radial-gradient(circle_at_75%_65%,rgba(236,253,245,0.8),transparent_40%)]" />
        {/* roads */}
        <div className="absolute left-0 top-[38%] h-[10px] w-full -rotate-[6deg] bg-white/90" />
        <div className="absolute left-0 top-[70%] h-[8px] w-full rotate-[3deg] bg-white/90" />
        <div className="absolute left-[30%] top-0 h-full w-[9px] rotate-[8deg] bg-white/90" />
        <div className="absolute left-[68%] top-0 h-full w-[7px] -rotate-[5deg] bg-[#f7f4ef]" />
        <div className="absolute left-[48%] top-[10%] h-[60%] w-[6px] rotate-[18deg] bg-white/80" />
        {/* pins */}
        <span className="absolute left-[62%] top-[52%]">
          <Pin width={26} height={26} className="text-[#f04438] drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)]" />
        </span>
        <span className="absolute left-[80%] top-[74%]">
          <Pin width={22} height={22} className="text-[#475467]" />
        </span>

        {/* Longitude / Latitude overlay */}
        <div className="absolute left-4 top-4 w-[min(360px,70%)] rounded-xl border border-[#eaecf0] bg-white/95 p-4 shadow-[0_8px_24px_rgba(16,24,40,0.12)] backdrop-blur">
          <div className="grid grid-cols-2 gap-3">
            <LocationField label="Longitude" placeholder="Area" />
            <LocationField label="Latitude" placeholder="Building" />
          </div>
        </div>
      </div>
    </InfoCard>
  );
}

const logs: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "changed the user name to Ahmed", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Yousri Bouhamed", action: "changed the user name to Ahmed", timestamp: "Feb 23, 2026 · 2:30 PM", category: "contact" },
  { actor: "Ayax", action: "updated the city to Jeddah", timestamp: "Feb 23, 2026 · 2:30 PM", category: "location" },
  { actor: "Christina", action: "updated the airport to King Saaoud airport", timestamp: "Feb 23, 2026 · 2:30 PM", category: "flight" },
  { actor: "Ayax", action: "updated the city to Jeddah", timestamp: "Feb 23, 2026 · 2:30 PM", category: "shipment" },
];

function Logs() {
  return <ActivityLog entries={logs} />;
}

export function ViewAgentBoard({ agent }: { agent: Agent }) {
  const statusMeta = agentStatusMeta[agent.status];

  return (
    <div className="flex flex-col gap-5 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[14px] font-semibold text-[#22292f]">
          <span>Status:</span>
          <StatusBadge tone={statusMeta.tone}>{statusMeta.label}</StatusBadge>
        </div>
        <Button color="secondary">Push Agent</Button>
      </div>

      <AgentDetails agent={agent} />
      <ShiftDetails agent={agent} />
      <Documents />
      <CurrentLocation />
      <Logs />
    </div>
  );
}
