"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { EditDeleteAction } from "@/components/edit-delete-action";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { Role } from "@/data";
import { setFlash } from "@/lib/flash";
const areas = [
  "Vehicle",
  "Airport",
  "Jobs",
  "Bookings",
  "Desk",
  "Roles",
  "Users",
  "Left Behind",
];
export function AddRoleBoard({ role }: { role?: Role }) {
  const router = useRouter();
  const isEdit = Boolean(role);
  const [name, setName] = useState(role?.name ?? "");
  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState("Jobs");
  const [permissions, setPermissions] = useState<Record<string, boolean>>({
    Create: true,
    Update: true,
    View: true,
    Delete: false,
  });
  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader title={isEdit ? "Edit Role" : "Add Role"} actions={<>
        {isEdit && (
          <EditDeleteAction
            title="Role"
            label={role?.name ?? name}
            onDeleted={() => { setFlash(`${name.trim() || "Role"} deleted successfully`); router.push("/roles"); }}
          />
        )}
        <Button color="secondary" onClick={() => router.push("/roles")}>
          Dismiss
        </Button>
        <Button
          disabled={!name.trim()}
          onClick={() => {
            setFlash(`${name.trim()} added successfully`);
            router.push(`/roles/${encodeURIComponent(name.trim())}`);
          }}
        >
          {isEdit ? "Update" : "Create"}
        </Button>
      </>} />
      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="grid max-w-[840px] gap-5 md:grid-cols-2">
          <Field>
            <FieldLabel>
              Role name<span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              size="lg"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter role name"
            />
          </Field>
          <Field>
            <FieldLabel>User</FieldLabel>
            <Select>
              <SelectTrigger size="lg">
                <SelectValue placeholder="Select user" />
              </SelectTrigger>
              <SelectPopup>
                <SelectItem value="yousri">Yousri Bouhamed</SelectItem>
              </SelectPopup>
            </Select>
            <FieldDescription>
              Assigning a role overrides the user’s existing role.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Email Address</FieldLabel>
            <Input size="lg" type="email" placeholder="name@mailbox.com" />
          </Field>
          <Field>
            <FieldLabel>Phone Number</FieldLabel>
            <Input size="lg" type="tel" placeholder="+971 (555) 000-0000" />
          </Field>
        </div>
      </section>
      <section className="mt-4 rounded-lg border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Permissions</h2>
        <div className="mt-5 grid gap-1">
          {areas.map((area) => (
            <div
              key={area}
              className="border-b border-[#f2f4f7] py-2 last:border-0"
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setExpanded(expanded === area ? "" : area)}
                  className="text-[14px] font-semibold text-foreground"
                >
                  {expanded === area ? "⌄" : "›"} {area}
                </button>
                <Switch
                  checked={Boolean(enabled[area])}
                  onCheckedChange={(value) =>
                    setEnabled((current) => ({ ...current, [area]: value }))
                  }
                />
              </div>
              {expanded === area && (
                <div className="mt-3 flex flex-wrap gap-4">
                  {["Create", "Update", "View", "Delete"].map((permission) => (
                    <label
                      key={permission}
                      className="flex items-center gap-2 text-[14px] font-medium text-foreground"
                    >
                      <Checkbox
                        checked={Boolean(permissions[permission])}
                        onCheckedChange={(checked) =>
                          setPermissions((current) => ({
                            ...current,
                            [permission]: Boolean(checked),
                          }))
                        }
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
    </div>
  );
}
