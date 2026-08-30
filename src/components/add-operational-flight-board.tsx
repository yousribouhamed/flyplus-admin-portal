"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { InfoCircle, Plus, Search, Trash } from "@/icons";

type Step = 1 | 2;

interface PickupRow {
  id: number;
  location: string;
  passengers: string;
}

function RequiredMark() {
  return <span className="text-destructive">*</span>;
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] font-medium text-[#7890a5]">{label}</dt>
      <dd className="mt-1 text-[14px] font-semibold text-[#101828]">{value}</dd>
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  const steps = ["Select Flight", "Add Pickup Points"];

  return (
    <div className="w-full min-w-0" aria-label="Create operational flight progress">
      <div className="flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step}>
        {steps.map((label, index) => (
          <span
            key={label}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
              index < step ? "bg-brand" : "bg-[#dbeafe]"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 text-[13px] font-semibold text-brand">
        Step {step} of {steps.length} · {steps[step - 1]}
      </p>
    </div>
  );
}

export function AddOperationalFlightBoard() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [flightNumber, setFlightNumber] = useState("");
  const [flightDate, setFlightDate] = useState("");
  const [nextRowId, setNextRowId] = useState(2);
  const [rows, setRows] = useState<PickupRow[]>([
    { id: 1, location: "", passengers: "" },
  ]);

  const flightIsValid = Boolean(flightNumber.trim() && flightDate);
  const pickupRowsAreValid = rows.every(
    (row) => row.location.trim() && Number(row.passengers) > 0,
  );
  const totalPassengers = rows.reduce(
    (sum, row) => sum + (Number.parseInt(row.passengers, 10) || 0),
    0,
  );

  const updateRow = (id: number, patch: Partial<PickupRow>) => {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    );
  };

  const addRow = () => {
    setRows((current) => [
      ...current,
      { id: nextRowId, location: "", passengers: "" },
    ]);
    setNextRowId((current) => current + 1);
  };

  const removeRow = (id: number) => {
    setRows((current) => current.filter((row) => row.id !== id));
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <header className="mb-5 flex flex-col gap-4 border-b border-[#eaecf0] pb-4 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 lg:pr-6">
          <Stepper step={step} />
        </div>
        <div className="flex shrink-0 items-center justify-end gap-2">
          {step === 1 ? (
            <>
              <Button color="secondary" onClick={() => router.push("/control-tower")}>
                Cancel
              </Button>
              <Button disabled={!flightIsValid} onClick={() => setStep(2)}>
                Next
              </Button>
            </>
          ) : (
            <>
              <Button color="secondary" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button
                disabled={!pickupRowsAreValid}
                onClick={() => router.push("/control-tower")}
              >
                Create Flight
              </Button>
            </>
          )}
        </div>
      </header>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div>
          <h1 className="text-[18px] font-semibold text-brand">Create Operational Flight</h1>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            Select a scheduled flight, then add its pickup locations and passenger counts.
          </p>
        </div>

        <div className="mt-6 max-w-[920px]">
          {step === 1 ? (
            <div>
              <div className="grid gap-5 md:grid-cols-2">
                <Field>
                  <FieldLabel>
                    Flight Number <RequiredMark />
                  </FieldLabel>
                  <Input
                    size="lg"
                    value={flightNumber}
                    onChange={(event) => setFlightNumber(event.target.value.toUpperCase())}
                    placeholder="e.g. AH4061"
                    autoComplete="off"
                  />
                </Field>

                <Field>
                  <FieldLabel>
                    Flight Date <RequiredMark />
                  </FieldLabel>
                  <DatePicker
                    ariaLabel="Flight date"
                    value={flightDate}
                    onValueChange={setFlightDate}
                  />
                </Field>
              </div>

              <dl className="mt-6 grid gap-5 border-t border-[#eaecf0] pt-5 sm:grid-cols-2 lg:grid-cols-4">
                <Detail label="Arrival Airport" value="Jeddah Airport" />
                <Detail
                  label="Departure Airport"
                  value="Riyadh King Fahad Sulaiman Airport"
                />
                <Detail label="STD (Scheduled Time of Departure)" value="in 2h 15m" />
                <Detail label="Airline" value="Saudia" />
              </dl>
            </div>
          ) : (
            <div>
              <div className="divide-y divide-[#eaecf0] rounded-lg border border-[#d5dde2]">
                {rows.map((row, index) => (
                  <div key={row.id} className="grid gap-5 p-4 md:grid-cols-2">
                    <Field>
                      <FieldLabel>
                        Pickup Location {index + 1} <RequiredMark />
                      </FieldLabel>
                      <InputGroup>
                        <InputGroupAddon>
                          <Search width={17} height={17} className="text-[#98a2b3]" />
                        </InputGroupAddon>
                        <InputGroupInput
                          size="lg"
                          value={row.location}
                          onChange={(event) =>
                            updateRow(row.id, { location: event.target.value })
                          }
                          placeholder="Search by hotel name or address"
                        />
                      </InputGroup>
                    </Field>

                    <Field>
                      <div className="flex w-full items-center justify-between gap-3">
                        <FieldLabel>
                          Number of Passengers <RequiredMark />
                        </FieldLabel>
                        {rows.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Remove pickup location ${index + 1}`}
                            title="Remove pickup location"
                            onClick={() => removeRow(row.id)}
                            className="grid size-7 place-items-center rounded-md text-[#d92d20] transition duration-100 ease-linear hover:bg-[#fef3f2]"
                          >
                            <Trash width={16} height={16} />
                          </button>
                        )}
                      </div>
                      <Input
                        size="lg"
                        type="number"
                        min={1}
                        step={1}
                        value={row.passengers}
                        onChange={(event) =>
                          updateRow(row.id, { passengers: event.target.value })
                        }
                        placeholder="Passenger count"
                      />
                    </Field>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 rounded-lg bg-[#eff8ff] px-3 py-2 text-[13px] font-medium text-[#344054]">
                  <InfoCircle width={16} height={16} className="text-brand" />
                  <span className="font-semibold text-[#101828]">{totalPassengers}</span>
                  total passengers
                </div>
                <Button color="secondary" iconLeading={Plus} onClick={addRow}>
                  Add Pickup Point
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
