"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { EditDeleteAction } from "@/components/edit-delete-action";
import { DatePicker } from "@/components/ui/date-picker";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { User } from "@/data";
import { setFlash } from "@/lib/flash";

function SelectField({ label, required, value, onChange, options }: { label: string; required?: boolean; value: string; onChange: (value: string) => void; options: string[] }) { const fieldName = label.replace(" (Optional)", ""); return <Field><FieldLabel>{label}{required && <span className="text-destructive">*</span>}</FieldLabel><Select value={value || null} onValueChange={(value) => onChange(String(value ?? ""))}><SelectTrigger size="lg"><SelectValue placeholder={`Select ${fieldName.charAt(0).toLowerCase()}${fieldName.slice(1)}`} /></SelectTrigger><SelectPopup>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectPopup></Select></Field>; }

export function AddUserBoard({ user }: { user?: User }) {
  const router = useRouter();
  const isEdit = Boolean(user);
  const [firstFromName = "", ...restFromName] = (user?.name ?? "").split(" ");
  const [form, setForm] = useState({
    first: firstFromName,
    last: restFromName.join(" "),
    gender: "",
    nationality: user?.nationality ?? "",
    dob: "",
    role: user?.role ?? "",
  });
  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const valid = isEdit
    ? Boolean(form.first && form.last && form.nationality && form.role)
    : Object.values(form).every(Boolean);

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader title={isEdit ? "Edit User" : "Add User"} actions={<>
        {isEdit && <EditDeleteAction title="User" label={user?.name ?? `${form.first} ${form.last}`} onDeleted={() => { setFlash(`${user?.name ?? "User"} deleted successfully`); router.push("/users"); }} />}
        <Button color="secondary" onClick={() => router.push("/users")}>Cancel</Button>
        <Button
          disabled={!valid}
          onClick={() => {
            const fullName = `${form.first} ${form.last}`.trim();
            setFlash(isEdit ? `${fullName} updated successfully` : `${fullName} added successfully`);
            router.push(`/users/${encodeURIComponent(fullName)}`);
          }}
        >
          {isEdit ? "Update" : "Create User"}
        </Button>
      </>} />
      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="grid max-w-[920px] gap-5 md:grid-cols-2">
          <TextField label="First Name" required value={form.first} onChange={(value) => update("first", value)} placeholder="Enter first name" />
          <TextField label="Last Name" required value={form.last} onChange={(value) => update("last", value)} placeholder="Enter last name" />
          <TextField label="Email Address" type="email" placeholder="e.g., name@example.com" />
          <TextField label="Phone Number" type="tel" value={user?.contact} placeholder="+971 (555) 000-0000" />
          <SelectField label="Gender" required value={form.gender} onChange={(value) => update("gender", value)} options={["Female", "Male"]} />
          <SelectField label="Nationality" required value={form.nationality} onChange={(value) => update("nationality", value)} options={["Saudi Arabian", "Emirati", "Indian", "Brazilian", "Japanese", "Kenyan", "Swedish", "Mexican"]} />
          <TextField label="Date of Birth" required type="date" value={form.dob} onChange={(value) => update("dob", value)} />
          <SelectField label="Role" required value={form.role} onChange={(value) => update("role", value)} options={["Admin", "Super Admin", "Driver"]} />
          <SelectField label="Airport (Optional)" value="" onChange={() => {}} options={["King Khalid International Airport"]} />
          <SelectField label="City (Optional)" value="" onChange={() => {}} options={["Riyadh"]} />
          <SelectField label="Agency (Optional)" value="" onChange={() => {}} options={["FlyPlus Agency"]} />
        </div>
      </section>
    </div>
  );
}

function TextField({ label, required, value, onChange, placeholder, type = "text" }: { label: string; required?: boolean; value?: string; onChange?: (value: string) => void; placeholder?: string; type?: string }) { return <Field><FieldLabel>{label}{required && <span className="text-destructive">*</span>}</FieldLabel>{type === "date" ? <DatePicker value={value} onValueChange={(next) => onChange?.(next)} ariaLabel={label} /> : <Input size="lg" type={type} value={value} onChange={(event) => onChange?.(event.target.value)} placeholder={placeholder} />}</Field>; }
