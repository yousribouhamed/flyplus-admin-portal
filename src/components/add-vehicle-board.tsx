"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AGENTS } from "@/data";
import { Check, InfoCircle } from "@/icons";
import { AddVehicleTypeModal, type NewVehicleType } from "@/components/add-vehicle-type-modal";

const STEP_NAMES = ["Vehicle Details", "Driver Assignment"];

type VehicleType = { value: string; label: string; capacity: string; oversized: string };

const INITIAL_VEHICLE_TYPES: VehicleType[] = [
  { value: "Small Van", label: "Small Van - 8 bags", capacity: "8 Standard", oversized: "Yes (Count as 1.5-2x)" },
  { value: "Large Van", label: "Large Van - 15 bags", capacity: "15 Standard", oversized: "Yes (Count as 1.5-2x)" },
  { value: "Sedan", label: "Sedan - 4 bags", capacity: "4 Standard", oversized: "No" },
  { value: "SUV", label: "SUV - 6 bags", capacity: "6 Standard", oversized: "No" },
  { value: "Minibus", label: "Minibus - 20 bags", capacity: "20 Standard", oversized: "Yes (Count as 1.5-2x)" },
];

const CITIES = ["Jeddah", "Riyadh", "Dammam", "Mecca", "Medina"];

const DRIVERS = AGENTS.filter((a) => a.role === "Driver").map((a) => ({ id: a.id, name: a.name }));

function Stepper({ step }: { step: number }) {
  return (
    <div className="flex gap-1.5">
      {STEP_NAMES.map((_, i) => (
        <span
          key={i}
          className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
            i < step ? "bg-brand" : "bg-[#dbeafe]"
          }`}
        />
      ))}
    </div>
  );
}

function CitySelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Field>
      <FieldLabel>
        City<span className="text-destructive">*</span>
      </FieldLabel>
      <Select value={value || null} onValueChange={(next) => onChange(String(next ?? ""))}>
        <SelectTrigger size="lg">
          <SelectValue placeholder="Select city" />
        </SelectTrigger>
        <SelectPopup>
          {CITIES.map((city) => (
            <SelectItem key={city} value={city}>
              {city}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </Field>
  );
}

function VehicleTypeSelect({
  value,
  onChange,
  types,
  onAddNew,
}: {
  value: string;
  onChange: (value: string) => void;
  types: VehicleType[];
  onAddNew: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Field>
      <FieldLabel>
        Vehicle Type<span className="text-destructive">*</span>
      </FieldLabel>
      <Select open={open} onOpenChange={setOpen} value={value || null} onValueChange={(next) => onChange(String(next ?? ""))}>
        <SelectTrigger size="lg">
          <SelectValue placeholder="Select vehicle type" />
        </SelectTrigger>
        <SelectPopup className="!overflow-visible min-w-[var(--anchor-width)]">
          {types.map((type) => (
            <SelectItem key={type.value} value={type.value} className="pe-2">
              <span className="flex w-full items-center justify-between gap-2">
                <span className="truncate">{type.label}</span>
                <span className="group/info relative flex shrink-0 items-center">
                  <InfoCircle width={16} height={16} className="text-[#98a2b3]" />
                  <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden w-[230px] -translate-y-1/2 rounded-lg border border-[#eaecf0] bg-white p-3 text-left shadow-[0_8px_24px_rgba(16,24,40,0.12)] group-hover/info:block">
                    <span className="block text-[13px] text-[#22292f]">
                      <span className="font-semibold">Capacity:</span> {type.capacity}
                    </span>
                    <span className="mt-1 block text-[13px] text-[#22292f]">
                      <span className="font-semibold">Oversized Support:</span> {type.oversized}
                    </span>
                  </span>
                </span>
              </span>
            </SelectItem>
          ))}
          <div className="mt-1 border-t border-[#eaecf0] px-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onAddNew();
              }}
              className="text-[14px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-95"
            >
              + Add New Vehicle Type
            </button>
          </div>
        </SelectPopup>
      </Select>
    </Field>
  );
}

interface VehicleForm {
  name: string;
  plate: string;
  type: string;
  city: string;
  notes: string;
  drivers: string[];
}

const initialForm: VehicleForm = { name: "", plate: "", type: "", city: "", notes: "", drivers: [] };

export function AddVehicleBoard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<VehicleForm>(initialForm);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>(INITIAL_VEHICLE_TYPES);
  const [typeModalOpen, setTypeModalOpen] = useState(false);

  const handleAddType = (type: NewVehicleType) => {
    const next: VehicleType = {
      value: type.name,
      label: `${type.name} - ${type.capacity} bags`,
      capacity: `${type.capacity} Standard`,
      oversized: type.oversized ? "Yes (Count as 1.5-2x)" : "No",
    };
    setVehicleTypes((current) => [...current, next]);
    setForm((current) => ({ ...current, type: next.value }));
  };

  const update = (key: keyof VehicleForm, value: VehicleForm[keyof VehicleForm]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const addDriver = (id: string) =>
    setForm((current) =>
      current.drivers.includes(id) ? current : { ...current, drivers: [...current.drivers, id] },
    );

  const removeDriver = (id: string) =>
    setForm((current) => ({ ...current, drivers: current.drivers.filter((d) => d !== id) }));

  const canContinue = useMemo(() => {
    if (step === 1) {
      return form.name.trim() !== "" && form.plate.trim() !== "" && form.type !== "" && form.city !== "";
    }
    return form.drivers.length > 0;
  }, [step, form]);

  const handlePrimary = () => {
    if (step < STEP_NAMES.length) {
      setStep((s) => s + 1);
      return;
    }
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
          <h1 className="mt-5 text-[20px] font-semibold text-[#101828]">Vehicle added</h1>
          <p className="mt-2 text-[14px] font-medium text-[#667085]">
            {form.name} ({form.plate}) has been added to your fleet with{" "}
            {form.drivers.length} driver{form.drivers.length === 1 ? "" : "s"} assigned.
          </p>
          <div className="mt-6 flex justify-center gap-2.5">
            <Button color="secondary" onClick={() => router.push("/vehicles")}>
              Back to vehicles
            </Button>
            <Button
              onClick={() => {
                setSubmitted(false);
                setStep(1);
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
      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h1 className="text-[18px] font-semibold text-brand">
          {step === 1 ? "Add Vehicle" : "Driver Assignment"}
        </h1>
        <div className="mt-4">
          <Stepper step={step} />
        </div>

        {step === 1 ? (
          <div className="mt-6 grid max-w-[920px] gap-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field>
                <FieldLabel>
                  Vehicle Name<span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  size="lg"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Enter vehicle name"
                />
              </Field>
              <Field>
                <FieldLabel>
                  Plate Number<span className="text-destructive">*</span>
                </FieldLabel>
                <Input
                  size="lg"
                  value={form.plate}
                  onChange={(e) => update("plate", e.target.value)}
                  placeholder="Enter plate number"
                />
              </Field>
              <VehicleTypeSelect
                value={form.type}
                onChange={(v) => update("type", v)}
                types={vehicleTypes}
                onAddNew={() => setTypeModalOpen(true)}
              />
              <CitySelect value={form.city} onChange={(v) => update("city", v)} />
            </div>
            <Field>
              <FieldLabel className="flex items-center justify-between">
                <span>Notes</span>
                <span className="text-[13px] font-normal text-[#98a2b3]">Optional</span>
              </FieldLabel>
              <Textarea
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Write here"
                className="min-h-[180px] resize-none"
              />
            </Field>
          </div>
        ) : (
          <div className="mt-6 grid max-w-[920px] gap-4">
            <Field>
              <FieldLabel>
                Add Driver to Vehicle<span className="text-destructive">*</span>
              </FieldLabel>
              <Select value={null} onValueChange={(next) => next && addDriver(String(next))}>
                <SelectTrigger size="lg">
                  <SelectValue placeholder="Select Driver" />
                </SelectTrigger>
                <SelectPopup>
                  {DRIVERS.map((driver) => (
                    <SelectItem key={driver.id} value={driver.id} disabled={form.drivers.includes(driver.id)}>
                      {driver.name}
                      <span className="ml-1 text-[#98a2b3]">· ID: {driver.id}</span>
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </Field>

            <div>
              <p className="text-[14px] font-medium text-[#667085]">Added Drivers</p>
              {form.drivers.length === 0 ? (
                <p className="mt-2 text-[13px] font-medium text-[#98a2b3]">
                  No drivers added yet. Select a driver above to assign.
                </p>
              ) : (
                <div className="mt-3 grid gap-3">
                  {form.drivers.map((id) => {
                    const driver = DRIVERS.find((d) => d.id === id);
                    if (!driver) return null;
                    return (
                      <div key={id} className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-[14px] font-semibold text-[#22292f]">{driver.name}</p>
                          <p className="text-[13px] font-medium text-[#98a2b3]">ID: {driver.id}</p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${driver.name}`}
                          onClick={() => removeDriver(id)}
                          className="grid size-7 place-items-center rounded-full text-[#22292f] transition duration-100 ease-linear hover:bg-black/[0.04]"
                        >
                          <MinusCircleIcon />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Footer */}
      <div className="mt-5 flex justify-end gap-2 border-t border-[#eaecf0] pt-4">
        {step === 1 ? (
          <Button color="secondary" onClick={() => router.push("/vehicles")}>
            Dismiss
          </Button>
        ) : (
          <Button color="secondary" onClick={() => setStep((s) => s - 1)}>
            Back
          </Button>
        )}
        <Button onClick={handlePrimary} disabled={!canContinue || submitting}>
          {submitting ? "Creating…" : step === STEP_NAMES.length ? "Create" : "Next"}
        </Button>
      </div>

      <AddVehicleTypeModal open={typeModalOpen} onOpenChange={setTypeModalOpen} onAdd={handleAddType} />
    </div>
  );
}

function MinusCircleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 12h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
