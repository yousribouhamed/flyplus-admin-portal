"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { EditDeleteAction } from "@/components/edit-delete-action";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type Incident, type IncidentSeverity, type IncidentStage } from "@/data";
import { readIncidents, writeIncidents } from "@/lib/incident-store";
import { Upload } from "@/icons";
import { setFlash } from "@/lib/flash";

const statusOptions: Array<{ value: IncidentStage; label: string }> = [
  { value: "new", label: "New" },
  { value: "open", label: "Open" },
  { value: "in-progress", label: "In Progress" },
  { value: "closed", label: "Closed" },
  { value: "on-hold", label: "On Hold" },
];
const severityOptions: IncidentSeverity[] = ["Minor", "Major", "Critical"];
const initialPhotos = ["/bag-photo-black.jpg", "/bag-photo-navy.jpg", "/bag-photo-red.jpg", "/bag-photo-black.jpg"];

export function EditIncidentBoard({ incident, incidentIndex }: { incident: Incident; incidentIndex: number }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<IncidentStage>(incident.stage);
  const [severity, setSeverity] = useState<IncidentSeverity>(incident.severity);
  const [photos, setPhotos] = useState(initialPhotos);

  const uploadPhotos = (files: FileList | null) => {
    if (!files?.length) return;
    const nextPhotos = Array.from(files).filter((file) => file.type.startsWith("image/")).map((file) => URL.createObjectURL(file));
    setPhotos((current) => [...current, ...nextPhotos]);
  };

  const updateIncident = () => {
    const incidents = readIncidents();
    incidents[incidentIndex] = {
      ...incident,
      stage: status,
      severity,
      active: status !== "closed",
    };
    writeIncidents(incidents);
    setFlash(`${incident.type} updated successfully`);
    router.push(`/incidents/${incidentIndex}`);
  };

  const deleteIncident = () => {
    writeIncidents(readIncidents().filter((_, index) => index !== incidentIndex));
    setFlash(`${incident.type} deleted successfully`);
    router.push("/incidents");
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader title="Edit Incident" actions={<><EditDeleteAction title="Incident" label={incident.type} onDeleted={deleteIncident} /><Button color="secondary" onClick={() => router.push(`/incidents/${incidentIndex}`)}>Cancel</Button><Button onClick={updateIncident}>Update</Button></>} />
      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <div className="grid max-w-[600px] gap-5">
          <IncidentSelect label="Status" value={status} onChange={(value) => setStatus(value as IncidentStage)} items={statusOptions} />
          <IncidentSelect label="Severity" value={severity} onChange={(value) => setSeverity(value as IncidentSeverity)} items={severityOptions.map((value) => ({ value, label: value }))} />
        </div>
      </section>

      <section className="mt-4 rounded-xl border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-[18px] font-semibold text-brand">Incident Pictures</h2><Button color="secondary" iconLeading={Upload} onClick={() => inputRef.current?.click()}>Add pictures</Button></div>
        <input ref={inputRef} type="file" accept="image/*" multiple className="sr-only" onChange={(event) => uploadPhotos(event.target.files)} />
        {photos.length ? <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{photos.map((src, index) => <div key={`${src}-${index}`} className="group relative overflow-hidden rounded-xl border border-[#d5dde2]"><img src={src} alt={`Incident evidence ${index + 1}`} className="h-44 w-full object-cover" /><button type="button" onClick={() => setPhotos((current) => current.filter((_, imageIndex) => imageIndex !== index))} className="absolute right-2 top-2 rounded-md bg-white px-2 py-1 text-[12px] font-semibold text-[#b42318] opacity-0 shadow-sm transition duration-100 ease-linear group-hover:opacity-100 focus-visible:opacity-100">Remove</button></div>)}</div> : <div className="mt-6 flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-[#d0d5dd] bg-[#fcfcfd] text-center"><Upload width={22} height={22} className="text-[#667085]" /><p className="mt-2 text-[14px] font-semibold text-[#344054]">No incident pictures</p><p className="mt-1 text-[13px] text-[#667085]">Add image evidence when it is available.</p></div>}
      </section>

    </div>
  );
}

function IncidentSelect({ label, value, onChange, items }: { label: string; value: string; onChange: (value: string) => void; items: Array<{ value: string; label: string }> }) { return <Field><FieldLabel>{label}<span className="text-destructive">*</span></FieldLabel><Select value={value} onValueChange={(next) => onChange(String(next ?? ""))}><SelectTrigger size="lg"><SelectValue>{items.find((item) => item.value === value)?.label}</SelectValue></SelectTrigger><SelectPopup>{items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectPopup></Select></Field>; }
