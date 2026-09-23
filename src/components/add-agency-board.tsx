"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AGENCY_TYPES,
  USERS,
  servicePartnerCapabilities,
  travelAgencyCapabilities,
  type AgencyCapabilities,
  type AgencyType,
} from "@/data";
import { Check, ChevronDown, Upload } from "@/icons";
import { setFlash } from "@/lib/flash";

export const COUNTRIES = [
  "Saudi Arabia",
  "United Arab Emirates",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "France",
];
export const CITIES = ["Riyadh", "Jeddah", "Dammam", "Mecca", "Medina", "Taif"];

export function SelectField({
  label,
  value,
  onChange,
  placeholder,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: string[];
}) {
  return (
    <Field>
      <FieldLabel>
        {label}
        <span className="text-destructive">*</span>
      </FieldLabel>
      <Select value={value || null} onValueChange={(next) => onChange(String(next ?? ""))}>
        <SelectTrigger size="lg">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectPopup>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </Field>
  );
}

export function ImageIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="m21 15-5-5L5 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FileIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 17v-5M9.5 14l2.5-2.5 2.5 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Dropzone({
  uploaded,
  onUpload,
  icon,
  title,
  hint,
  buttonLabel,
}: {
  uploaded: boolean;
  onUpload: () => void;
  icon: React.ReactNode;
  title: string;
  hint: string;
  buttonLabel?: string;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-8 text-center transition duration-100 ease-linear ${
        uploaded ? "border-brand bg-[#f5f9ff]" : "border-[#cfd8e3] bg-white"
      }`}
    >
      <span
        className={`grid size-12 place-items-center rounded-full border ${
          uploaded ? "border-brand bg-white text-brand" : "border-[#eaecf0] bg-[#f9fafb] text-[#667085]"
        }`}
      >
        {uploaded ? <Check width={22} height={22} /> : icon}
      </span>
      <div>
        <p className="text-[15px] font-semibold text-[#101828]">{uploaded ? "File uploaded" : title}</p>
        <p className="mt-1 text-[13px] font-medium text-[#667085]">{hint}</p>
      </div>
      {buttonLabel && (
        <button
          type="button"
          onClick={onUpload}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
        >
          <Upload width={16} height={16} />
          {uploaded ? "Replace" : buttonLabel}
        </button>
      )}
      {!buttonLabel && (
        <button
          type="button"
          onClick={onUpload}
          className="text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-95"
        >
          {uploaded ? "Replace files" : "Browse files"}
        </button>
      )}
    </div>
  );
}

export interface AgencyForm {
  agencyName: string;
  branchName: string;
  agencyType: AgencyType | "";
  country: string;
  city: string;
  contactName: string;
  email: string;
  phoneCode: string;
  phone: string;
  logo: boolean;
  documents: boolean;
  users: string[];
  capabilities: AgencyCapabilities;
}

const initialForm: AgencyForm = {
  agencyName: "",
  branchName: "",
  agencyType: "",
  country: "",
  city: "",
  contactName: "",
  email: "",
  phoneCode: "+971",
  phone: "",
  logo: false,
  documents: false,
  users: [],
  capabilities: { individualBooking: false, groupBooking: false, d2a: false, a2d: false, d2d: false },
};

/**
 * Agency Type decides how the Agency uses Fly+ services and pre-fills the
 * capability set. Existing agencies default to Travel Agency.
 */
export function AgencyTypeField({
  value,
  onChange,
}: {
  value: AgencyForm["agencyType"];
  onChange: (value: AgencyType) => void;
}) {
  return (
    <Field>
      <FieldLabel>
        Agency Type<span className="text-destructive">*</span>
      </FieldLabel>
      <Select value={value || null} onValueChange={(next) => next && onChange(String(next) as AgencyType)}>
        <SelectTrigger size="lg">
          <SelectValue placeholder="Select agency type" />
        </SelectTrigger>
        <SelectPopup>
          {AGENCY_TYPES.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
      <p className="text-[13px] font-medium text-[#667085]">Select how this Agency will use Fly+ services.</p>
    </Field>
  );
}

/** Capabilities split by category — Booking Type vs Service Type. */
export const capabilityGroups: Array<{
  title: string;
  fields: Array<{ key: keyof AgencyCapabilities; label: string }>;
}> = [
  {
    title: "Booking Type",
    fields: [
      { key: "individualBooking", label: "Individual" },
      { key: "groupBooking", label: "Group" },
    ],
  },
  {
    title: "Service Type",
    fields: [
      { key: "d2a", label: "Door to Airport (D2A)" },
      { key: "a2d", label: "Airport to Door (A2D)" },
      { key: "d2d", label: "Door to Door (D2D)" },
    ],
  },
];

/** Groups related agency fields into their own card, per the Figma review. */
export function FormCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-[16px] font-semibold text-brand">{title}</h2>
        {action}
      </div>
      {description && <p className="mt-1 text-[13px] font-medium text-[#667085]">{description}</p>}
      <div className="mt-5 grid max-w-[920px] gap-5">{children}</div>
    </section>
  );
}

/** Controls which booking options and services this Agency can use. */
export function BookingCapabilities({
  value,
  onChange,
}: {
  value: AgencyCapabilities;
  onChange: (value: AgencyCapabilities) => void;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
        {capabilityGroups.map((group) => (
          <div key={group.title} className="grid content-start gap-3">
            <p className="text-[13px] font-semibold text-[#667085]">{group.title}</p>
            <div className="grid gap-3">
              {group.fields.map((field) => (
                <label
                  key={field.key}
                  className="flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[#344054]"
                >
                  <Checkbox
                    checked={value[field.key]}
                    onCheckedChange={(checked) => onChange({ ...value, [field.key]: Boolean(checked) })}
                  />
                  {field.label}
                </label>
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}

export function AddAgencyBoard() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<AgencyForm>(initialForm);

  const set = <K extends keyof AgencyForm>(key: K, value: AgencyForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  /** Picking a type pre-fills the capability set; it stays editable afterwards. */
  const setAgencyType = (agencyType: AgencyType) =>
    setForm((current) => ({
      ...current,
      agencyType,
      capabilities:
        agencyType === "Service Partner"
          ? { ...servicePartnerCapabilities }
          : { ...travelAgencyCapabilities },
    }));

  const addUser = (name: string) =>
    setForm((current) => (current.users.includes(name) ? current : { ...current, users: [...current.users, name] }));

  const removeUser = (name: string) =>
    setForm((current) => ({ ...current, users: current.users.filter((u) => u !== name) }));

  const valid = useMemo(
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
      form.documents &&
      form.users.length > 0,
    [form],
  );

  const handleCreate = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 900);
  };

  if (submitted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" style={{ fontFamily: "var(--font-ui)" }}>
        <div className="w-full max-w-[440px] rounded-2xl border border-[#eaecf0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#ecfdf3] text-[#12b76a]">
            <Check width={28} height={28} />
          </span>
          <h1 className="mt-5 text-[20px] font-semibold text-[#101828]">Agency created</h1>
          <p className="mt-2 text-[14px] font-medium text-[#667085]">
            {form.agencyName} has been added to your agencies.
          </p>
          <div className="mt-6 flex justify-center gap-2.5">
            <Button color="secondary" onClick={() => router.push("/travel-agency")}>
              Back to agencies
            </Button>
            <Button
              onClick={() => {
                setSubmitted(false);
                setForm(initialForm);
              }}
            >
              Add another
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title="Add Agency"
        actions={
          <>
            <Button color="secondary" onClick={() => router.push("/travel-agency")}>
              Dismiss
            </Button>
            <Button onClick={handleCreate} disabled={!valid || submitting}>
              {submitting ? "Creating…" : "Create"}
            </Button>
          </>
        }
      />
      <div className="grid gap-4">
      <FormCard title="Agency Details">
          <div className="grid gap-5 md:grid-cols-2">
            <Field>
              <FieldLabel>
                Agency Name<span className="text-destructive">*</span>
              </FieldLabel>
              <Input size="lg" value={form.agencyName} onChange={(e) => set("agencyName", e.target.value)} placeholder="Enter agency name" />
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
              <Input size="lg" value={form.branchName} onChange={(e) => set("branchName", e.target.value)} placeholder="Enter branch name" />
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
              <Input size="lg" value={form.contactName} onChange={(e) => set("contactName", e.target.value)} placeholder="Enter contact name" />
            </Field>
            <Field>
              <FieldLabel>
                Email<span className="text-destructive">*</span>
              </FieldLabel>
              <Input size="lg" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="Enter email address" />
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
            <FieldLabel>
              Users<span className="text-destructive">*</span>
            </FieldLabel>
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
      </div>
    </div>
  );
}
