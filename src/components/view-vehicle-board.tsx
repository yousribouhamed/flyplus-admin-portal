"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { Button } from "@/components/base/button";
import { DetailPageActions } from "@/components/detail-page-actions";
import type { Vehicle } from "@/data";
import { markDeleted } from "@/lib/deleted-records";

function InfoCard({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#d5dde2] bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-semibold text-brand">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-5">{children}</div>;
}

function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-[14px] font-medium text-[#7890a5]">{label}</p>
      <div className="mt-1 text-[15px] font-semibold text-[#22292f]">{value}</div>
    </div>
  );
}

const assignedAgents = [
  { id: "4928", name: "Alistair Valerian", contact: "95733958" },
  { id: "8593", name: "Evander Rosalie", contact: "68395739" },
];

const logs: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "changed the user name to Ahmed", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Yousri Bouhamed", action: "changed the user name to Ahmed", timestamp: "Feb 23, 2026 · 2:30 PM", category: "contact" },
  { actor: "Ayax", action: "updated the city to Jeddah", timestamp: "Feb 23, 2026 · 2:30 PM", category: "location" },
  { actor: "Christina", action: "updated the airport to King Saaoud airport", timestamp: "Feb 23, 2026 · 2:30 PM", category: "flight" },
  { actor: "Ayax", action: "updated the city to Jeddah", timestamp: "Feb 23, 2026 · 2:30 PM", category: "shipment" },
];

export function ViewVehicleBoard({ vehicle }: { vehicle: Vehicle }) {
  const router = useRouter();
  const [agents, setAgents] = useState(assignedAgents);
  const [isEditingAgent, setIsEditingAgent] = useState(false);

  return (
    <div className="flex flex-col gap-5 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <InfoCard
        title="Vehicle Details"
        action={
          <DetailPageActions
            onEdit={() => router.push(`/vehicles/${encodeURIComponent(vehicle.plate)}/edit`)}
            editLabel="Edit Vehicle"
            deleteTitle="Vehicle"
            deleteLabel={vehicle.plate}
            onDeleted={() => {
              markDeleted("vehicle", vehicle.plate);
              router.push("/vehicles");
            }}
          />
        }
      >
        <FieldGrid>
          <Field label="Vehicle Name" value={vehicle.name} />
          <Field label="Plate Number" value={vehicle.plate} />
          <Field label="Vehicle Type" value={vehicle.type} />
          <Field label="Assigned Airport City" value={vehicle.cities} />
          <Field label="Status" value={<VehicleStatus value={vehicle.status} />} />
        </FieldGrid>
        <div className="mt-5">
          <p className="text-[14px] font-medium text-[#7890a5]">Note</p>
          <p className="mt-1 text-[15px] font-semibold text-[#22292f]">N/A</p>
        </div>
      </InfoCard>

      <InfoCard title="Driver Assignment" action={<Button onClick={() => setIsEditingAgent((current) => !current)}>{isEditingAgent ? "Save Agent" : "Edit Agent"}</Button>}>
        <div className="overflow-x-auto">
          <div className="min-w-[680px] overflow-hidden rounded-xl border border-[#d5dde2]">
            <div className="grid grid-cols-[1fr_1.2fr_1fr_72px] items-center rounded-t-lg bg-[#eceff2]">
              <div className="flex h-9 min-w-0 items-center px-3 text-[14px] font-medium text-[#22292f]">Agent ID</div>
              <div className="flex h-9 min-w-0 items-center px-3 text-[14px] font-medium text-[#22292f]">Agent Name</div>
              <div className="flex h-9 min-w-0 items-center px-3 text-[14px] font-medium text-[#22292f]">Contact Number</div>
              <div className="flex h-9 min-w-0 items-center justify-end px-3 text-[14px] font-medium text-[#22292f]">Actions</div>
            </div>
            {agents.length === 0 ? (
              <div className="px-4 py-6 text-center text-[13px] font-medium text-[#98a2b3]">
                No agents assigned to this vehicle.
              </div>
            ) : (
              agents.map((agent, index) => (
                <div
                  key={agent.id}
                  className={`grid grid-cols-[1fr_1.2fr_1fr_72px] items-center text-[14px] font-medium text-[#22292f] transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                    index !== agents.length - 1 ? "border-b border-[#d5dde2]" : ""
                  }`}
                >
                  <div className="flex min-h-14 min-w-0 items-center px-3 py-3">{agent.id}</div>
                  <div className="flex min-h-14 min-w-0 items-center px-3 py-3">{agent.name}</div>
                  <div className="flex min-h-14 min-w-0 items-center px-3 py-3">{agent.contact}</div>
                  <div className="flex min-h-14 min-w-0 items-center justify-end px-3 py-3">
                    <button
                      type="button"
                      aria-label={`Remove ${agent.name}`}
                      onClick={() => setAgents((current) => current.filter((a) => a.id !== agent.id))}
                      className="grid size-7 place-items-center rounded-full text-[#22292f] transition duration-100 ease-linear hover:bg-black/[0.04]"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                        <path d="M8 12h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </InfoCard>

      <ActivityLog entries={logs} />
    </div>
  );
}

function VehicleStatus({ value }: { value: "active" | "inactive" }) {
  const active = value === "active";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[13px] font-semibold ${active ? "bg-[#dcfae6] text-[#067647]" : "bg-[#fee4e2] text-[#d92d20]"}`}>{active ? "Active" : "Inactive"}</span>;
}
