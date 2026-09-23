"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { EditStatusActions } from "@/components/edit-status-actions";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import {
  AgencyTypeField,
  BookingCapabilities,
  FormCard,
  CITIES,
  COUNTRIES,
  Dropzone,
  FileIcon,
  ImageIcon,
  SelectField,
  type AgencyForm,
} from "@/components/add-agency-board";
import { DeactivateAgencyModal } from "@/components/deactivate-agency-modal";
import {
  USERS,
  servicePartnerCapabilities,
  travelAgencyCapabilities,
  type AgencyType,
  type TravelAgency,
  type TravelAgencyStatus,
} from "@/data";
import { ChevronDown } from "@/icons";
import { setFlash } from "@/lib/flash";
import { markDeleted } from "@/lib/deleted-records";

const agencyLogs: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "updated the booking capabilities", timestamp: "Aug 21, 2026 · 4:12 PM", category: "update" },
  { actor: "Wafa Waheeda Syed", action: "changed the agency type to Service Partner", timestamp: "Aug 20, 2026 · 11:38 AM", category: "update" },
  { actor: "Yousri Bouhamed", action: "added an agent to this agency", timestamp: "Aug 18, 2026 · 9:05 AM", category: "assignment" },
  { actor: "Rania Al-Harbi", action: "updated the primary contact details", timestamp: "Aug 15, 2026 · 2:47 PM", category: "contact" },
];

function buildInitialForm(agency: TravelAgency): AgencyForm {
  return {
    agencyName: agency.agency,
    branchName: agency.branch,
    agencyType: agency.agencyType,
    country: agency.country,
    city: agency.city,
    contactName: agency.contact,
    email: `${agency.contact.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
    phoneCode: "+971",
    phone: "58627193",
    logo: true,
    documents: true,
    users: [],
    capabilities: { ...agency.capabilities },
  };
}

export function EditAgencyBoard({ agency }: { agency: TravelAgency }) {
  const router = useRouter();
  const [status, setStatus] = useState<TravelAgencyStatus>(agency.status);
  const [form, setForm] = useState<AgencyForm>(() => buildInitialForm(agency));
  const [saving, setSaving] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);

  const set = <K extends keyof AgencyForm>(key: K, value: AgencyForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  /** Switching type resets the capability set to that type's defaults. */
  const setAgencyType = (agencyType: AgencyType) =>
    setForm((current) => ({
      ...current,
      agencyType,
      capabilities:
        agencyType === "Service Partner"
          ? { ...servicePartnerCapabilities }
          : { ...travelAgencyCapabilities },
    }));

  /** Deactivating is confirmed first; reactivating is immediate. */
  const requestStatusChange = (next: TravelAgencyStatus) => {
    if (next === "inactive" && status === "active") {
      setDeactivateOpen(true);
      return;
    }
    setStatus(next);
  };

  const addUser = (name: string) =>
    setForm((current) => (current.users.includes(name) ? current : { ...current, users: [...current.users, name] }));

  const removeUser = (name: string) =>
    setForm((current) => ({ ...current, users: current.users.filter((u) => u !== name) }));

  const canSave = useMemo(
    () =>
      form.agencyName.trim() !== "" &&
      form.branchName.trim() !== "" &&
      form.agencyType !== "" &&
      form.country !== "" &&
      form.city !== "" &&
      form.contactName.trim() !== "" &&
      form.email.trim() !== "" &&
      form.phone.trim() !== "" &&
      form.logo &&
      form.documents,
    [form],
  );

  const goToView = () => router.push(`/travel-agency/${encodeURIComponent(agency.agency)}`);

  const handleSave = () => {
    if (!canSave) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setFlash(`${agency.agency} updated successfully`);
      goToView();
    }, 700);
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title="Edit Agency"
        actions={
          <>
            <Button color="secondary" onClick={goToView}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!canSave || saving}>
              {saving ? "Saving…" : "Update"}
            </Button>
          </>
        }
      />

      <div className="grid gap-4">
      <FormCard
        title="Agency Details"
        action={
          <EditStatusActions
            status={status}
            onStatusChange={requestStatusChange}
            statusLabel="Agency status"
            deleteTitle="Agency"
            deleteLabel={agency.agency}
            onDeleted={() => {
              setFlash(`${agency.agency} deleted successfully`);
              markDeleted("agency", agency.agency);
              router.push("/travel-agency");
            }}
          />
        }
      >
          <div className="grid gap-5 md:grid-cols-2">
            <Field>
              <FieldLabel>
                Agency Name<span className="text-destructive">*</span>
              </FieldLabel>
              <Input size="lg" value={form.agencyName} onChange={(e) => set("agencyName", e.target.value)} />
            </Field>
            <AgencyTypeField value={form.agencyType} onChange={setAgencyType} />
          </div>
      </FormCard>

      <FormCard title="Branch Details">
          <div className="grid gap-5 md:grid-cols-3">
            <Field>
              <FieldLabel>
                Branch Name<span className="text-destructive">*</span>
              </FieldLabel>
              <Input size="lg" value={form.branchName} onChange={(e) => set("branchName", e.target.value)} />
            </Field>
            <SelectField label="Country" value={form.country} onChange={(v) => set("country", v)} placeholder="Select country" options={COUNTRIES} />
            <SelectField label="City" value={form.city} onChange={(v) => set("city", v)} placeholder="Select city" options={CITIES} />
          </div>
      </FormCard>

      <FormCard title="Booking Capabilities" description="Select the booking options and services available to this Agency.">
          <BookingCapabilities value={form.capabilities} onChange={(capabilities) => set("capabilities", capabilities)} />
      </FormCard>

      <FormCard title="Contact Details">
          <div className="grid gap-5 md:grid-cols-3">
            <Field>
              <FieldLabel>
                Primary Contact Name<span className="text-destructive">*</span>
              </FieldLabel>
              <Input size="lg" value={form.contactName} onChange={(e) => set("contactName", e.target.value)} />
            </Field>
            <Field>
              <FieldLabel>
                Email<span className="text-destructive">*</span>
              </FieldLabel>
              <Input size="lg" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
            </Field>
            <Field>
              <FieldLabel>
                Phone Number<span className="text-destructive">*</span>
              </FieldLabel>
              <div className="grid grid-cols-[96px_1fr] gap-2">
                <div className="relative">
                  <select
                    value={form.phoneCode}
                    onChange={(e) => set("phoneCode", e.target.value)}
                    className="h-10 w-full appearance-none rounded-lg bg-white pl-3 pr-9 text-[14px] font-semibold text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus:ring-2 focus:ring-brand"
                  >
                    <option value="+971">+971</option>
                    <option value="+966">+966</option>
                    <option value="+20">+20</option>
                  </select>
                  <ChevronDown width={14} height={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
                </div>
                <Input size="lg" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="(555) 000-0000" />
              </div>
            </Field>
          </div>
      </FormCard>

      <FormCard title="Documents & Users">
          <div className="grid gap-2">
            <p className="text-[14px] font-semibold text-[#667085]">
              Agency Logo<span className="text-destructive">*</span>
            </p>
            <Dropzone
              uploaded={form.logo}
              onUpload={() => set("logo", !form.logo)}
              icon={<ImageIcon />}
              title="Drop your image here"
              hint="SVG, PNG, JPG or GIF (max. 2MB)"
              buttonLabel="Select image"
            />
          </div>

          <div className="grid gap-2">
            <p className="text-[14px] font-semibold text-[#667085]">
              Company Documents<span className="text-destructive">*</span>
            </p>
            <Dropzone
              uploaded={form.documents}
              onUpload={() => set("documents", !form.documents)}
              icon={<FileIcon />}
              title="Upload files"
              hint="All files · Max 10 files · Up to 100MB"
            />
          </div>

          <Field>
            <FieldLabel>Users</FieldLabel>
            <Select value={null} onValueChange={(next) => next && addUser(String(next))}>
              <SelectTrigger size="lg">
                <SelectValue placeholder="Select a user to add" />
              </SelectTrigger>
              <SelectPopup>
                {USERS.map((user) => (
                  <SelectItem key={user.name} value={user.name} disabled={form.users.includes(user.name)}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
            {form.users.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {form.users.map((name) => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] px-3 py-1 text-[13px] font-semibold text-brand"
                  >
                    {name}
                    <button
                      type="button"
                      aria-label={`Remove ${name}`}
                      onClick={() => removeUser(name)}
                      className="text-brand transition duration-100 ease-linear hover:text-[#175cd3]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Field>
      </FormCard>

      <ActivityLog title="Logs" entries={agencyLogs} />
      </div>

      <DeactivateAgencyModal
        open={deactivateOpen}
        onOpenChange={setDeactivateOpen}
        onDeactivate={() => setStatus("inactive")}
      />
    </div>
  );
}
