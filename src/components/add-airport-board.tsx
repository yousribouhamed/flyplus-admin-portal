"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { EditDeleteAction } from "@/components/edit-delete-action";
import { deleteAirport } from "@/lib/airport-store";
import { FlowPageHeader } from "@/components/flow-page-header";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AirportRecord } from "@/data/airports";
import { setFlash } from "@/lib/flash";

const airportOptions = ["JED - King Abdulaziz International Airport Terminal 1, Jeddah", "RUH - King Khalid International Airport Terminal 1, Riyadh", "DMM - King Fahd International Airport Terminal 2, Dammam"];
const serviceOptions = ["Baggage Assistance", "Airport-to-Door", "Pickup"];

function getAirportOption(airport?: AirportRecord) {
  if (!airport) return "";
  return airportOptions.find((option) => option.includes(airport.name)) ?? airportOptions[0];
}

export function AddAirportBoard({ airport }: { airport?: AirportRecord }) {
  const router = useRouter();
  const isEdit = Boolean(airport);
  const detailHref = airport ? `/airport/${encodeURIComponent(airport.name)}` : "/airport";
  const [airportCode, setAirportCode] = useState(() => getAirportOption(airport));
  const [service, setService] = useState(() => airport ? "Airport-to-Door" : "");
  const [phone, setPhone] = useState(() => airport?.contact ?? "");
  const valid = Boolean(airportCode && service && phone.trim());

  return <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
    <FlowPageHeader
      title={isEdit ? "Edit Airport" : "Add Airport Information"}
      actions={<>
        {airport && <EditDeleteAction title="Airport" label={airport.name} onDeleted={() => { deleteAirport(airport.name); setFlash(`${airport.name} deleted successfully`); router.push("/airport"); }} />}
        <Button color="secondary" onClick={() => router.push(detailHref)}>Cancel</Button>
        <Button
          disabled={!valid}
          onClick={() => {
            const label = airport?.name ?? airportCode;
            setFlash(isEdit ? `${label} updated successfully` : `${label} added successfully`);
            router.push(isEdit ? detailHref : `/airport/${encodeURIComponent(airportCode)}`);
          }}
        >
          {isEdit ? "Update" : "Create"}
        </Button>
      </>}
    />
    <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
      {isEdit && <h2 className="mb-6 text-[18px] font-semibold text-brand">Airport Information</h2>}
      <div className="grid max-w-[700px] gap-5">
        <SelectField label="Airport Code" value={airportCode} onChange={setAirportCode} options={airportOptions} />
        <SelectField label="Service Type" value={service} onChange={setService} options={serviceOptions} />
        <Field><FieldLabel>Airport contact number<span className="text-destructive">*</span></FieldLabel><Input size="lg" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+971 (555) 000-0000" /></Field>
      </div>
    </section>
  </div>;
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <Field><FieldLabel>{label}<span className="text-destructive">*</span></FieldLabel><Select value={value || null} onValueChange={(next) => onChange(String(next ?? ""))}><SelectTrigger size="lg"><SelectValue placeholder={`Select ${label.toLowerCase()}`} /></SelectTrigger><SelectPopup>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectPopup></Select></Field>;
}
