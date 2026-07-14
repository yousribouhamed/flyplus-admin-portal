"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { DeleteConfirmationModal } from "@/components/delete-confirmation-modal";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Vehicle } from "@/data";

const vehicleTypes = ["Hatchback", "Sedan", "SUV", "Cross SUV", "Small Van - 8 bags", "Large Van - 15 bags"];
const cities = ["Jeddah", "Riyadh", "Dammam", "Mecca", "Medina"];
const agentOptions = [
  { id: "4928", name: "Alistair Valerian", phone: "95733958" },
  { id: "8593", name: "Evander Rosalie", phone: "68395739" },
  { id: "7731", name: "Wafa", phone: "0586272193" },
];
const logs: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "updated the vehicle details", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Yousri Bouhamed", action: "changed the driver assignment", timestamp: "Feb 23, 2026 · 2:30 PM", category: "assignment" },
  { actor: "Ayax", action: "updated the city to Jeddah", timestamp: "Feb 23, 2026 · 2:30 PM", category: "location" },
  { actor: "Christina", action: "updated the airport assignment", timestamp: "Feb 23, 2026 · 2:30 PM", category: "flight" },
  { actor: "Ayax", action: "updated the vehicle notes", timestamp: "Feb 23, 2026 · 2:30 PM", category: "contact" },
];

export function EditVehicleBoard({ vehicle }: { vehicle: Vehicle }) {
  const router = useRouter();
  const [name, setName] = useState(vehicle.name);
  const [plate, setPlate] = useState(vehicle.plate);
  const [type, setType] = useState(vehicle.type);
  const [city, setCity] = useState(vehicle.cities.split(",")[0]);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState(vehicle.status);
  const [bags, setBags] = useState({ small: true, regular: true, oversize: /van|suv/i.test(vehicle.type) });
  const [capacity, setCapacity] = useState("8 bags");
  const [capacityNotes, setCapacityNotes] = useState("");
  const [agents, setAgents] = useState(agentOptions.slice(0, 2));
  const [pendingAgent, setPendingAgent] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const canUpdate = name.trim() && plate.trim() && type && city && capacity;
  const addAgent = () => {
    if (!pendingAgent || agents.some((agent) => agent.id === pendingAgent)) return;
    const agent = agentOptions.find((item) => item.id === pendingAgent);
    if (agent) setAgents((current) => [...current, agent]);
    setPendingAgent(null);
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-[18px] font-semibold text-brand">Vehicle Details</h1>
          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-lg bg-[#f2f4f7] p-0.5" aria-label="Vehicle status">
              {(["active", "inactive"] as const).map((value) => <button key={value} type="button" onClick={() => setStatus(value)} className={`rounded-md px-3 py-1.5 text-[13px] font-semibold capitalize transition duration-100 ease-linear ${status === value ? "bg-white text-[#22292f] shadow-sm" : "text-[#667085]"}`}>{value}</button>)}
            </div>
            <button type="button" onClick={() => setDeleteOpen(true)} className="inline-flex h-9 items-center justify-center rounded-lg bg-[#f04438] px-3.5 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition duration-100 ease-linear hover:brightness-95">Delete</button>
          </div>
        </div>
        <div className="mt-6 grid max-w-[920px] gap-5 md:grid-cols-2">
          <TextField label="Vehicle Name" value={name} onChange={setName} required />
          <TextField label="Plate Number" value={plate} onChange={setPlate} required />
          <SelectField label="Vehicle Type" value={type} onChange={setType} items={vehicleTypes} required />
          <SelectField label="City" value={city} onChange={setCity} items={cities} required />
        </div>
        <div className="mt-5 max-w-[920px]"><TextAreaField label="Notes" value={notes} onChange={setNotes} placeholder="Write here" /></div>
      </section>

      <section className="mt-4 rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Capacity &amp; Bag Handling</h2>
        <div className="mt-6 grid max-w-[920px] gap-7">
          <Field><FieldLabel>Supported Bag Types<span className="text-destructive">*</span></FieldLabel><div className="flex flex-wrap gap-4"><CheckOption label="Small" checked={bags.small} onChange={(checked) => setBags((current) => ({ ...current, small: checked }))} /><CheckOption label="Regular" checked={bags.regular} onChange={(checked) => setBags((current) => ({ ...current, regular: checked }))} /><CheckOption label="Oversize" checked={bags.oversize} onChange={(checked) => setBags((current) => ({ ...current, oversize: checked }))} /></div><FieldDescription>Oversized bags count as 1.5x or 2x regular bags. Capacity adjusts automatically.</FieldDescription></Field>
          <div className="max-w-[384px]"><SelectField label="Max Bag Capacity" value={capacity} onChange={setCapacity} items={["4 bags", "6 bags", "8 bags", "15 bags", "20 bags"]} required hint="Estimate based on average-sized checked-in bags." /></div>
          <div className="max-w-[384px]"><TextAreaField label="Notes" value={capacityNotes} onChange={setCapacityNotes} placeholder={'e.g., "Good for airport trolleys", "Not suitable for fragile items"'} compact /></div>
        </div>
      </section>

      <section className="mt-4 rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Driver Assignment</h2>
        <div className="mt-6 flex max-w-[520px] items-end gap-2"><div className="min-w-0 flex-1"><SelectField label="Add Agents to desk" value={pendingAgent ?? ""} onChange={setPendingAgent} items={agentOptions.filter((agent) => !agents.some((entry) => entry.id === agent.id)).map((agent) => ({ value: agent.id, label: agent.name }))} required /></div><Button onClick={addAgent} disabled={!pendingAgent}>Add</Button></div>
        <AgentsTable agents={agents} onRemove={(id) => setAgents((current) => current.filter((agent) => agent.id !== id))} />
      </section>

      <Logs />
      <div className="mt-5 flex justify-end gap-2 border-t border-[#eaecf0] pt-4"><Button color="secondary" onClick={() => router.push(`/vehicles/${encodeURIComponent(vehicle.plate)}`)}>Cancel</Button><Button disabled={!canUpdate} onClick={() => router.push(`/vehicles/${encodeURIComponent(vehicle.plate)}`)}>Update</Button></div>
      <DeleteConfirmationModal title="Vehicle" label={`${name} (${plate})`} open={deleteOpen} onOpenChange={setDeleteOpen} onDelete={() => router.push("/vehicles")} />
    </div>
  );
}

function TextField({ label, value, onChange, required }: { label: string; value: string; onChange: (value: string) => void; required?: boolean }) { return <Field><FieldLabel>{label}{required && <span className="text-destructive">*</span>}</FieldLabel><Input size="lg" value={value} onChange={(event) => onChange(event.target.value)} /></Field>; }
function TextAreaField({ label, value, onChange, placeholder, compact = false }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; compact?: boolean }) { return <Field><FieldLabel className="flex w-full justify-between"><span>{label}</span><span className="text-[13px] font-normal text-[#98a2b3]">Optional</span></FieldLabel><Textarea value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={`${compact ? "min-h-[150px]" : "min-h-[150px]"} resize-none`} /></Field>; }
function SelectField({ label, value, onChange, items, required, hint }: { label: string; value: string; onChange: (value: string) => void; items: Array<string | { value: string; label: string }>; required?: boolean; hint?: string }) { return <Field><FieldLabel>{label}{required && <span className="text-destructive">*</span>}</FieldLabel><Select value={value || null} onValueChange={(next) => onChange(String(next ?? ""))}><SelectTrigger size="lg"><SelectValue placeholder={`Select ${label.toLowerCase()}`} /></SelectTrigger><SelectPopup>{items.map((item) => { const value = typeof item === "string" ? item : item.value; const label = typeof item === "string" ? item : item.label; return <SelectItem key={value} value={value}>{label}</SelectItem>; })}</SelectPopup></Select>{hint && <FieldDescription>{hint}</FieldDescription>}</Field>; }
function CheckOption({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) { return <label className="flex items-center gap-2 text-[14px] font-medium text-[#22292f]"><Checkbox checked={checked} onCheckedChange={(next) => onChange(Boolean(next))} />{label}</label>; }
function AgentsTable({ agents, onRemove }: { agents: typeof agentOptions; onRemove: (id: string) => void }) { return <div className="mt-6 overflow-x-auto rounded-xl border border-[#e4e7ec]"><div className="min-w-[720px]"><div className="grid grid-cols-[1fr_1fr_1fr_56px] bg-[#fcfcfd] text-[14px] font-medium text-[#7b869c]"><div className="px-4 py-4">Agent ID</div><div className="px-4 py-4">Agent Name</div><div className="px-4 py-4">Contact Number</div><div /></div>{agents.map((agent, index) => <div key={agent.id} className={`grid grid-cols-[1fr_1fr_1fr_56px] items-center text-[14px] font-medium text-[#344054] ${index ? "border-t border-[#e4e7ec]" : ""}`}><div className="px-4 py-4">{agent.id}</div><div className="px-4 py-4">{agent.name}</div><div className="px-4 py-4">{agent.phone}</div><button type="button" aria-label={`Remove ${agent.name}`} onClick={() => onRemove(agent.id)} className="grid size-7 place-items-center justify-self-center rounded-full text-[#22292f] transition duration-100 ease-linear hover:bg-[#f2f4f7]"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" /><path d="M8 12h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg></button></div>)}</div></div>; }
function Logs() { return <ActivityLog entries={logs} className="mt-4" />; }
