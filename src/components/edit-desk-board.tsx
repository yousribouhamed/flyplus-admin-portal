"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { EditDeleteAction } from "@/components/edit-delete-action";
import { FlowPageHeader } from "@/components/flow-page-header";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Radio, RadioGroup } from "@/components/ui/radio-group";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Desk, DeskStatus } from "@/data";
import { setFlash } from "@/lib/flash";

const airports = [
  "King Abdulaziz International Airport - Terminal 1",
  "King Khalid International Airport - Terminal 1",
  "King Fahd International Airport - Terminal 2",
];

export function EditDeskBoard({ desk, deskIndex }: { desk: Desk; deskIndex: number }) {
  const router = useRouter();
  const [name, setName] = useState(desk.name);
  const [airport, setAirport] = useState(desk.airport);
  const [type, setType] = useState(desk.type === "Check-Out" ? "Check-Out" : "Check-In");
  const [employees, setEmployees] = useState(String(desk.employees));
  const [status, setStatus] = useState<DeskStatus>(desk.status);
  const detailHref = `/desks/${deskIndex}`;
  const canSave = Boolean(name.trim() && airport && type && Number(employees) >= 0);

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title="Edit Desk"
        actions={<><EditDeleteAction title="Desk" label={desk.name} onDeleted={() => { setFlash(`${desk.name} deleted successfully`); router.push("/desks"); }} /><Button color="secondary" onClick={() => router.push(detailHref)}>Cancel</Button><Button disabled={!canSave} onClick={() => { setFlash(`${name} updated successfully`); router.push(detailHref); }}>Update</Button></>}
      />
      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Desk Information</h2>
        <div className="mt-6 grid max-w-[920px] gap-5 md:grid-cols-2">
          <Field><FieldLabel>Desk Name<span className="text-destructive">*</span></FieldLabel><Input size="lg" value={name} onChange={(event) => setName(event.target.value)} /></Field>
          <Field><FieldLabel>Associated Airport<span className="text-destructive">*</span></FieldLabel><Select value={airport} onValueChange={(value) => setAirport(String(value ?? ""))}><SelectTrigger size="lg"><SelectValue /></SelectTrigger><SelectPopup>{airports.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectPopup></Select></Field>
          <Field><FieldLabel>Desk Type<span className="text-destructive">*</span></FieldLabel><RadioGroup value={type} onValueChange={(value) => setType(String(value))} className="flex-row flex-wrap gap-6"><label className="flex items-center gap-2"><Radio value="Check-In" />Check-In</label><label className="flex items-center gap-2"><Radio value="Check-Out" />Check-Out</label></RadioGroup></Field>
          <Field><FieldLabel>Number of Employees<span className="text-destructive">*</span></FieldLabel><Input size="lg" type="number" min={0} value={employees} onChange={(event) => setEmployees(event.target.value)} /></Field>
          <Field><FieldLabel>Status<span className="text-destructive">*</span></FieldLabel><Select value={status} onValueChange={(value) => setStatus(String(value) as DeskStatus)}><SelectTrigger size="lg"><SelectValue /></SelectTrigger><SelectPopup><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem></SelectPopup></Select></Field>
        </div>
      </section>
    </div>
  );
}
