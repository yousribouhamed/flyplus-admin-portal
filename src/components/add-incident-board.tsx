"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { type IncidentSeverity, type IncidentStage } from "@/data";
import { readIncidents, writeIncidents } from "@/lib/incident-store";
import { Trash, Upload } from "@/icons";
import { setFlash } from "@/lib/flash";

const statusOptions: Array<{ value: IncidentStage; label: string }> = [
  { value: "new", label: "New" },
  { value: "open", label: "Open" },
  { value: "in-progress", label: "In Progress" },
  { value: "on-hold", label: "On Hold" },
  { value: "closed", label: "Closed" },
];
const severityOptions: IncidentSeverity[] = ["Minor", "Major", "Critical"];
const relatedTypeOptions = ["Other", "Booking", "Vehicle", "Agent", "Flight"];

type EvidencePhoto = { id: string; name: string; url: string };

export function AddIncidentBoard() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [reportedUser, setReportedUser] = useState("");
  const [relatedType, setRelatedType] = useState("Other");
  const [relatedId, setRelatedId] = useState("");
  const [status, setStatus] = useState<IncidentStage>("new");
  const [severity, setSeverity] = useState<IncidentSeverity>("Minor");
  const [photos, setPhotos] = useState<EvidencePhoto[]>([]);

  const needsRelatedId = relatedType !== "Other";
  const isValid = Boolean(
    name.trim() &&
      description.trim() &&
      reportedUser.trim() &&
      (!needsRelatedId || relatedId.trim()),
  );

  const addPhotos = (files: FileList | null) => {
    if (!files?.length) return;
    const available = Math.max(0, 5 - photos.length);
    const next = Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, available)
      .map((file) => ({
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        name: file.name,
        url: URL.createObjectURL(file),
      }));
    setPhotos((current) => [...current, ...next]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const createIncident = () => {
    if (!isValid) return;
    const current = readIncidents();
    const nextNumber = String(current.length + 1).padStart(3, "0");
    writeIncidents([
      ...current,
      {
        id: `INC-${nextNumber}`,
        type: name.trim(),
        relatedId: needsRelatedId ? relatedId.trim() : "N/A",
        relatedType,
        user: reportedUser.trim(),
        active: status !== "closed",
        date: new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(new Date()),
        severity,
        stage: status,
        description: description.trim(),
        photos: [],
      },
    ]);
    // The new incident is appended, so its index is the previous length.
    setFlash(`Incident INC-${nextNumber} added successfully`);
    router.push(`/incidents/${current.length}`);
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title="Add Incident"
        actions={
          <>
            <Button color="secondary" onClick={() => router.push("/incidents")}>Cancel</Button>
            <Button disabled={!isValid} onClick={createIncident}>Create Incident</Button>
          </>
        }
      />

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Incident Information</h2>
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <Field className="lg:col-span-2">
            <FieldLabel>Incident Name<span className="text-destructive">*</span></FieldLabel>
            <Input size="lg" value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter incident name" />
          </Field>
          <Field className="lg:col-span-2">
            <FieldLabel>Description<span className="text-destructive">*</span></FieldLabel>
            <Textarea size="lg" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe what happened" className="min-h-32" />
          </Field>
          <Field>
            <FieldLabel>Reported User<span className="text-destructive">*</span></FieldLabel>
            <Input size="lg" value={reportedUser} onChange={(event) => setReportedUser(event.target.value)} placeholder="Enter reporter name" />
          </Field>
          <IncidentSelect label="Related Entity Type" value={relatedType} onChange={setRelatedType} items={relatedTypeOptions.map((value) => ({ value, label: value }))} />
          <Field>
            <FieldLabel>Related Entity ID{needsRelatedId && <span className="text-destructive">*</span>}</FieldLabel>
            <Input size="lg" value={relatedId} onChange={(event) => setRelatedId(event.target.value)} placeholder={needsRelatedId ? "Enter entity ID" : "Not required"} disabled={!needsRelatedId} />
          </Field>
          <IncidentSelect label="Status" value={status} onChange={(value) => setStatus(value as IncidentStage)} items={statusOptions} />
          <IncidentSelect label="Severity" value={severity} onChange={(value) => setSeverity(value as IncidentSeverity)} items={severityOptions.map((value) => ({ value, label: value }))} />
        </div>
      </section>

      <section className="mt-4 rounded-xl border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-brand">Incident Pictures</h2>
            <p className="mt-1 text-[13px] font-medium text-[#667085]">Optional · JPG or PNG · up to 5 files</p>
          </div>
          <Button color="secondary" iconLeading={Upload} disabled={photos.length >= 5} onClick={() => fileInputRef.current?.click()}>Upload Pictures</Button>
        </div>
        <input ref={fileInputRef} type="file" accept="image/jpeg,image/png" multiple className="sr-only" onChange={(event) => addPhotos(event.target.files)} />
        {photos.length > 0 ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {photos.map((photo) => (
              <figure key={photo.id} className="relative overflow-hidden rounded-lg border border-[#d5dde2] bg-white">
                <img src={photo.url} alt={photo.name} className="h-36 w-full object-cover" />
                <figcaption className="flex items-center justify-between gap-2 px-3 py-2">
                  <span className="truncate text-[13px] font-medium text-[#344054]">{photo.name}</span>
                  <button type="button" aria-label={`Remove ${photo.name}`} onClick={() => setPhotos((current) => current.filter((item) => item.id !== photo.id))} className="grid size-7 shrink-0 place-items-center rounded-md text-[#d92d20] transition duration-100 ease-linear hover:bg-[#fef3f2]"><Trash width={16} height={16} /></button>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-5 flex min-h-36 w-full flex-col items-center justify-center rounded-lg border border-dashed border-[#d0d5dd] bg-[#fcfcfd] text-center transition duration-100 ease-linear hover:bg-[#f9fafb]">
            <Upload width={22} height={22} className="text-[#667085]" />
            <span className="mt-2 text-[14px] font-semibold text-[#344054]">Choose incident pictures</span>
          </button>
        )}
      </section>
    </div>
  );
}

function IncidentSelect({ label, value, onChange, items }: { label: string; value: string; onChange: (value: string) => void; items: Array<{ value: string; label: string }> }) {
  return (
    <Field>
      <FieldLabel>{label}<span className="text-destructive">*</span></FieldLabel>
      <Select value={value} onValueChange={(next) => onChange(String(next ?? ""))}>
        <SelectTrigger size="lg"><SelectValue>{items.find((item) => item.value === value)?.label}</SelectValue></SelectTrigger>
        <SelectPopup>{items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectPopup>
      </Select>
    </Field>
  );
}
