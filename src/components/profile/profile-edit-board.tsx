"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { EditDeleteAction } from "@/components/edit-delete-action";
import { FlowPageHeader } from "@/components/flow-page-header";
import { DatePicker } from "@/components/ui/date-picker";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DEFAULT_PROFILE, type ProfileData, useProfileData } from "@/components/profile/profile-data";

export function ProfileEditBoard() {
  const router = useRouter();
  const { profile, saveProfile, deleteProfile } = useProfileData();
  const [form, setForm] = useState<ProfileData>(DEFAULT_PROFILE);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const update = <K extends keyof ProfileData>(key: K, value: ProfileData[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const isValid = form.firstName.trim() !== "" && form.lastName.trim() !== "" && form.gender !== "" && form.nationality !== "";

  function save() {
    if (!isValid) return;
    saveProfile(form);
    router.push("/profile");
  }

  function deleteAccount() {
    deleteProfile();
    router.push("/dashboard");
  }

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title="Edit Profile"
        actions={
          <>
            <EditDeleteAction title="Account" label={`${form.firstName} ${form.lastName}`} buttonLabel="Delete Account" onDeleted={deleteAccount} />
            <Button color="secondary" onClick={() => router.push("/profile")}>Cancel</Button>
            <Button disabled={!isValid} onClick={save}>Save Changes</Button>
          </>
        }
      />

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Personal Information</h2>
        <div className="mt-6 grid max-w-[920px] gap-5 md:grid-cols-2">
          <TextField label="First Name" required value={form.firstName} onChange={(value) => update("firstName", value)} />
          <TextField label="Last Name" required value={form.lastName} onChange={(value) => update("lastName", value)} />
          <SelectField label="Gender" value={form.gender} onChange={(value) => update("gender", value)} options={["Female", "Male"]} />
          <SelectField label="Nationality" value={form.nationality} onChange={(value) => update("nationality", value)} options={["Algerian", "Saudi Arabian", "Emirati", "Indian", "Brazilian", "Japanese"]} />
          <TextField label="Date of Birth" type="date" value={form.dateOfBirth} onChange={(value) => update("dateOfBirth", value)} />
          <ManagedField label="Role" value={form.role} />
          <ManagedField label="Travel Agency" value={form.travelAgency} />
        </div>
      </section>
    </div>
  );
}

function TextField({ label, required, type = "text", value, onChange }: { label: string; required?: boolean; type?: string; value: string; onChange: (value: string) => void }) {
  return <Field><FieldLabel>{label}{required && <span className="text-destructive">*</span>}</FieldLabel>{type === "date" ? <DatePicker value={value} onValueChange={onChange} ariaLabel={label} /> : <Input size="lg" type={type} value={value} onChange={(event) => onChange(event.target.value)} />}</Field>;
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return (
    <Field>
      <FieldLabel>{label}<span className="text-destructive">*</span></FieldLabel>
      <Select value={value} onValueChange={(next) => onChange(String(next ?? ""))}>
        <SelectTrigger size="lg"><SelectValue /></SelectTrigger>
        <SelectPopup>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectPopup>
      </Select>
    </Field>
  );
}

function ManagedField({ label, value }: { label: string; value: string }) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Input size="lg" value={value} disabled />
      <FieldDescription>Managed by your administrator.</FieldDescription>
    </Field>
  );
}
