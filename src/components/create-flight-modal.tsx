"use client";

import { useState, type ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/base/button";
import { Calendar, ChevronsUpDown, InfoCircle, Plus, Search, Trash } from "@/icons";

const inputClass =
  "h-11 w-full rounded-lg bg-white px-3.5 text-[14px] font-medium text-[#101828] outline-none ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:font-medium placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand";

interface PickupRow {
  location: string;
  passengers: string;
}

function Field({
  label,
  required,
  action,
  children,
}: {
  label: string;
  required?: boolean;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[14px] font-semibold text-[#344054]">
          {label}
          {required && <span className="text-[#f04438]">*</span>}
        </span>
        {action}
      </div>
      {children}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[13px] font-medium text-[#98a2b3]">{label}</p>
      <p className="mt-1 truncate text-[14px] font-semibold text-[#101828]">{value}</p>
    </div>
  );
}

function Stepper({ step }: { step: 1 | 2 }) {
  const steps = ["Select Flight", "Add Pickup Points"];

  return (
    <div className="bg-white px-2 py-2">
      <div className="relative grid grid-cols-2">
        <div className="absolute left-[25%] right-[25%] top-4 h-0.5 bg-[#eaecf0]" aria-hidden="true" />
        <div
          className="absolute left-[25%] top-4 h-0.5 bg-brand transition-all duration-200 ease-linear"
          style={{ width: step === 1 ? "0%" : "50%" }}
          aria-hidden="true"
        />
        {steps.map((label, index) => {
          const number = index + 1;
          const active = step === number;
          const complete = step > number;

          return (
            <div key={label} className="relative grid justify-items-center gap-2 text-center">
              <span
                className={`relative z-10 grid size-8 place-items-center rounded-full text-[12px] font-semibold ${
                  complete
                    ? "bg-brand text-white"
                    : active
                      ? "bg-white text-brand ring-3 ring-[#dbeafe] ring-offset-0 before:absolute before:size-4 before:rounded-full before:bg-brand before:content-['']"
                      : "bg-white text-[#667085] ring-2 ring-[#d0d5dd] ring-inset"
                }`}
              >
                <span className="relative z-10">{complete ? "✓" : active ? "" : number}</span>
              </span>
              <p className={`text-[13px] font-semibold ${active || complete ? "text-brand" : "text-[#344054]"}`}>
                {label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SelectFlightStep() {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Flight Number" required>
          <input className={inputClass} placeholder="eg, AH4061" />
        </Field>
        <Field label="Flight Date" required>
          <div className="relative">
            <input className={`${inputClass} pr-10`} placeholder="dd/mm/yyyy" />
            <Calendar
              width={18}
              height={18}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]"
            />
          </div>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#eaecf0] pt-4 sm:grid-cols-4">
        <Info label="Arrival Airport" value="Jeddah Airport" />
        <Info label="Departure Airport" value="Riyadh King Fahad Sulaiman Airport" />
        <Info label="STD (Scheduled Time of Departure)" value="in 2h 15m" />
        <Info label="Airlines" value="Saudia" />
      </div>
    </div>
  );
}

function AddPickupPointsStep({
  rows,
  setRows,
}: {
  rows: PickupRow[];
  setRows: (next: PickupRow[]) => void;
}) {
  const update = (index: number, patch: Partial<PickupRow>) =>
    setRows(rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  const remove = (index: number) => setRows(rows.filter((_, i) => i !== index));

  const addRow = () => setRows([...rows, { location: "", passengers: "" }]);

  return (
    <div className="flex flex-col gap-5">
      {rows.map((row, index) => (
        <div key={index} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={`Pickup Location ${index + 1}`} required>
            <div className="relative">
              <Search
                width={18}
                height={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#98a2b3]"
              />
              <input
                className={`${inputClass} pl-10`}
                placeholder="Search by Hotel Name, Address"
                value={row.location}
                onChange={(e) => update(index, { location: e.target.value })}
              />
            </div>
          </Field>

          <Field
            label="Number of Passengers"
            required
            action={
              rows.length > 1 && (
                <button
                  aria-label={`Remove pickup location ${index + 1}`}
                  onClick={() => remove(index)}
                  className="grid size-6 place-items-center rounded-md text-[#98a2b3] transition duration-100 ease-linear hover:bg-[#fef3f2] hover:text-[#b42318]"
                >
                  <Trash width={15} height={15} />
                </button>
              )
            }
          >
            <div className="relative">
              <input
                type="number"
                min={0}
                className={`${inputClass} pr-10 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
                placeholder="Passenger Count"
                value={row.passengers}
                onChange={(e) => update(index, { passengers: e.target.value })}
              />
              <ChevronsUpDown
                width={16}
                height={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]"
              />
            </div>
          </Field>
        </div>
      ))}

      <div className="flex justify-end border-t border-[#eaecf0] pt-4">
        <Button iconLeading={Plus} onClick={addRow}>
          Add More
        </Button>
      </div>
    </div>
  );
}

export function CreateFlightModal() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [rows, setRows] = useState<PickupRow[]>([{ location: "", passengers: "" }]);

  const totalPassengers = rows.reduce(
    (sum, row) => sum + (parseInt(row.passengers, 10) || 0),
    0,
  );

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setStep(1);
      setRows([{ location: "", passengers: "" }]);
    }
  };

  return (
    <>
      <Button iconLeading={Plus} onClick={() => setOpen(true)}>
        Add Flight
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-[680px]">
          <DialogHeader>
            <DialogTitle>Create Operational Flight</DialogTitle>
          </DialogHeader>

          <DialogPanel>
            <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
              <Stepper step={step} />
              {step === 1 ? (
                <SelectFlightStep />
              ) : (
                <AddPickupPointsStep rows={rows} setRows={setRows} />
              )}
            </div>
          </DialogPanel>

          {step === 1 ? (
            <DialogFooter>
              <Button color="secondary" onClick={() => handleOpenChange(false)}>
                Dismiss
              </Button>
              <Button onClick={() => setStep(2)}>Next</Button>
            </DialogFooter>
          ) : (
            <DialogFooter className="sm:items-center sm:justify-between">
              <span className="inline-flex items-center gap-2 rounded-lg bg-[#eff8ff] px-3 py-2 text-[14px] font-medium text-[#344054]">
                <InfoCircle width={16} height={16} className="text-brand" />
                <span className="font-semibold text-[#101828]">{totalPassengers}</span> is total
                Number of Passengers
              </span>
              <div className="flex gap-2">
                <Button color="secondary" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button onClick={() => handleOpenChange(false)}>Create Flight</Button>
              </div>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
