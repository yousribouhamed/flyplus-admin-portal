"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowStepper } from "@/components/flow-stepper";
import { LocationMapPreview } from "@/components/location-map-preview";
import {
  UseCurrentLocationButton,
  formatCoordinate,
  type Coordinates,
} from "@/components/use-current-location-button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Radio, RadioGroup } from "@/components/ui/radio-group";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";

const stepNames = ["Desk information", "Associate desk"];

export function AddDeskBoard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [type, setType] = useState("Check-in Desk");
  const [form, setForm] = useState({ area: "", building: "", floor: "", unit: "", name: "", mac: "", phone: "", airport: "", agent: "" });
  const [search, setSearch] = useState("");
  const [longitude, setLongitude] = useState("");
  const [latitude, setLatitude] = useState("");
  const [pinned, setPinned] = useState<Coordinates | null>(null);
  const applyCurrentLocation = (coordinates: Coordinates) => {
    setPinned(coordinates);
    setLongitude(formatCoordinate(coordinates.longitude));
    setLatitude(formatCoordinate(coordinates.latitude));
  };
  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const stepOneValid = Object.entries(form).filter(([key]) => !["airport", "agent"].includes(key)).every(([, value]) => value.trim());
  const canProceed = step === 1 ? stepOneValid : Boolean(form.airport && form.agent);

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="mb-5 flex flex-col gap-4 border-b border-[#eaecf0] pb-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <FlowStepper step={step} stepNames={stepNames} />
        </div>
        <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
          <Button color="secondary" onClick={() => step === 1 ? router.push("/desks") : setStep(1)}>
            {step === 1 ? "Dismiss" : "Back"}
          </Button>
          <Button disabled={!canProceed} onClick={() => step === 1 ? setStep(2) : router.push("/desks")}>
            {step === 1 ? "Proceed" : "Add Desk"}
          </Button>
        </div>
      </div>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h1 className="text-[18px] font-semibold text-brand">{step === 1 ? "Add Desk Information" : "Associate the desk"}</h1>
        {step === 1 ? (
          <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="grid max-w-[760px] gap-5">
              <Field>
                <FieldLabel>Desk type</FieldLabel>
                <RadioGroup value={type} onValueChange={(value) => setType(String(value))} className="flex-row flex-wrap gap-6">
                  <label className="flex items-center gap-2"><Radio value="Check-in Desk" />Check-in Desk</label>
                  <label className="flex items-center gap-2"><Radio value="Check-out Desk" />Check-out Desk</label>
                </RadioGroup>
              </Field>
              <div className="grid gap-5 md:grid-cols-2">
                <TextField label="Desk Area" value={form.area} onChange={(value) => update("area", value)} placeholder="Area" />
                <TextField label="Desk Building" value={form.building} onChange={(value) => update("building", value)} placeholder="Metropolis Tower" />
                <TextField label="Desk Floor" value={form.floor} onChange={(value) => update("floor", value)} placeholder="Floor" />
                <TextField label="Desk Unit" value={form.unit} onChange={(value) => update("unit", value)} placeholder="Unit" />
                <TextField label="Desk Name" value={form.name} onChange={(value) => update("name", value)} placeholder="Enter desk name" />
                <TextField label="Beacon MAC Address" value={form.mac} onChange={(value) => update("mac", value)} placeholder="00:1A:7D:DA:71:13" />
                <TextField label="Phone Number" value={form.phone} onChange={(value) => update("phone", value)} placeholder="+971 0586 272193" />
              </div>
            </div>
            <aside className="rounded-lg border border-[#d0d5dd] bg-[#f9fafb] p-4">
              <h2 className="text-[16px] font-semibold text-[#22292f]">Location preview</h2>
              <div className="mt-4 grid gap-4">
                <Field>
                  <FieldLabel>Searching</FieldLabel>
                  <Input size="lg" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Area" />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field>
                    <FieldLabel>Longitude</FieldLabel>
                    <Input value={longitude} onChange={(event) => setLongitude(event.target.value)} placeholder="e.g., 46.6753" />
                  </Field>
                  <Field>
                    <FieldLabel>Latitude</FieldLabel>
                    <Input value={latitude} onChange={(event) => setLatitude(event.target.value)} placeholder="e.g., 24.7136" />
                  </Field>
                </div>
              </div>
              <div className="mt-4">
                {pinned ? (
                  <LocationMapPreview
                    addressParts={[search, form.building, form.area]}
                    emptyLabel="The desk location will appear here"
                    coordinates={pinned}
                    onUseCurrentLocation={applyCurrentLocation}
                  />
                ) : (
                  <div className="grid min-h-64 place-items-center gap-4 rounded-lg border border-dashed border-[#cfd8e3] bg-white px-4 text-center text-[14px] font-medium text-[#667085]">
                    Enter the desk area and address to preview its location.
                    <UseCurrentLocationButton onLocate={applyCurrentLocation} className="justify-items-center" />
                  </div>
                )}
              </div>
            </aside>
          </div>
        ) : (
          <div className="mt-7 max-w-[760px]">
            <div className="grid gap-5 md:grid-cols-2">
              <SelectField label="Airport" value={form.airport} onChange={(value) => update("airport", value)} options={["King Abdulaziz International Airport", "King Khalid International Airport"]} />
              <SelectField label="Agents of desk" value={form.agent} onChange={(value) => update("agent", value)} options={["Hina checkin", "Amara Okoro", "Liam Chen"]} />
            </div>
            {form.agent && (
              <div className="mt-6 rounded-lg border border-[#eaecf0] bg-[#f9fafb] p-4">
                <p className="text-[14px] font-semibold text-[#22292f]">Added Agents</p>
                <div className="mt-3 flex items-center justify-between gap-4">
                  <div><p className="text-[14px] font-semibold text-[#22292f]">{form.agent}</p><p className="mt-1 text-[13px] font-medium text-[#667085]">ID: 1241</p></div>
                  <button type="button" onClick={() => update("agent", "")} className="text-[14px] font-semibold text-destructive">Remove</button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return <Field><FieldLabel>{label}<span className="text-destructive">*</span></FieldLabel><Select value={value || null} onValueChange={(next) => onChange(String(next ?? ""))}><SelectTrigger size="lg"><SelectValue placeholder={`Select ${label}`} /></SelectTrigger><SelectPopup>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectPopup></Select></Field>;
}

function TextField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder: string }) {
  return <Field><FieldLabel>{label}<span className="text-destructive">*</span></FieldLabel><Input size="lg" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></Field>;
}
