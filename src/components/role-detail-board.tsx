"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { DetailPageActions } from "@/components/detail-page-actions";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import type { Role } from "@/data";
import { ChevronDown } from "@/icons";
import { markDeleted } from "@/lib/deleted-records";

const permissionAreas = ["Vehicle", "Airport", "Jobs", "Bookings", "Desk", "Roles", "Users", "Left Behind"];
const permissionActions = ["Create", "Update", "View", "Delete"] as const;
const logs: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "updated the role details", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Yousri Bouhamed", action: "updated role permissions", timestamp: "Feb 23, 2026 · 2:30 PM", category: "assignment" },
  { actor: "Ayax", action: "updated the assigned user", timestamp: "Feb 23, 2026 · 2:30 PM", category: "assignment" },
  { actor: "Christina", action: "updated the role access", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Ayax", action: "updated the role notification settings", timestamp: "Feb 23, 2026 · 2:30 PM", category: "contact" },
];

export function RoleDetailBoard({ role }: { role: Role }) {
  const router = useRouter();
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() => Object.fromEntries(permissionAreas.map((area) => [area, true])));
  const [expanded, setExpanded] = useState<string | null>(null);
  const [permissions, setPermissions] = useState<Record<string, Record<string, boolean>>>(() =>
    Object.fromEntries(permissionAreas.map((area) => [area, { Create: true, Update: true, View: true, Delete: false }])),
  );

  return (
    <div className="flex flex-col gap-4 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <div className="flex items-center justify-between gap-4"><h1 className="text-[18px] font-semibold text-brand">Role Details</h1><DetailPageActions
          onEdit={() => router.push(`/roles/${encodeURIComponent(role.name)}/edit`)}
          deleteTitle="Role"
          deleteLabel={role.name}
          onDeleted={() => {
            markDeleted("role", role.name);
            router.push("/roles");
          }}
        /></div>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Role name" value={role.name} />
          <Detail label="Assign user" value="Hina Tariq" />
          <Detail label="Email address" value="yybouhamed@gmail.com" />
          <Detail label="Phone number" value="+971 0586 272193" />
        </dl>
      </section>

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Permissions</h2>
        <div className="mt-6 grid gap-1">
          {permissionAreas.map((area) => (
            <div key={area} className="border-b border-[#f2f4f7] py-2 last:border-0">
              <div className="flex items-center justify-between gap-4">
                <button type="button" aria-expanded={expanded === area} onClick={() => setExpanded((current) => current === area ? null : area)} className="flex min-w-0 items-center gap-2 text-[14px] font-semibold text-[#22292f]">
                  <span>{area}</span><ChevronDown width={16} height={16} className={`transition duration-100 ease-linear ${expanded === area ? "rotate-180" : ""}`} />
                </button>
                <Switch checked={enabled[area]} onCheckedChange={(checked) => setEnabled((current) => ({ ...current, [area]: checked }))} />
              </div>
              {expanded === area && (
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3">
                  {permissionActions.map((permission) => (
                    <label key={permission} className="flex cursor-pointer items-center gap-2 text-[14px] font-medium text-[#475467]">
                      <Checkbox
                        checked={permissions[area][permission]}
                        onCheckedChange={(checked) =>
                          setPermissions((current) => ({
                            ...current,
                            [area]: { ...current[area], [permission]: Boolean(checked) },
                          }))
                        }
                        className="border-[#d0d5dd] data-checked:border-[#1570ef] data-checked:bg-[#1570ef]"
                      />
                      {permission}
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
      <ActivityLog entries={logs} />
    </div>
  );
}
function Detail({ label, value }: { label: string; value: string }) { return <div><dt className="text-[14px] font-medium text-[#7890a5]">{label}</dt><dd className="mt-2 text-[16px] font-semibold text-[#22292f]">{value}</dd></div>; }
