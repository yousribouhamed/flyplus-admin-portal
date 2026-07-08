"use client";

import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Luggage, Plus, Trash, Upload } from "@/icons";

function PrimaryButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...props}
      className={`inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-brand px-3 py-2 text-[14px] font-semibold whitespace-nowrap text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition duration-100 ease-linear hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

function SecondaryButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...props}
      className={`inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-white px-3 py-2 text-[14px] font-semibold whitespace-nowrap text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

function RequestStepper({ step, onStepChange }: { step: number; onStepChange: (step: number) => void }) {
  const steps = ["Luggage", "Request details"];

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
          <button
            key={label}
            type="button"
            onClick={() => onStepChange(number)}
              className="relative grid justify-items-center gap-2 text-center transition duration-100 ease-linear"
          >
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
          </button>
        );
      })}
      </div>
    </div>
  );
}

function LeftBehindRequestStepOne() {
  return (
    <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold text-brand">Bag Details</h2>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            Enter the bag barcode and attach its photos before adding it to the request.
          </p>
        </div>
        <span className="rounded-full bg-[#eff6ff] px-3 py-1 text-[12px] font-semibold text-brand">1 bag draft</span>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-4">
          <FieldControl label="Bag Barcode" required>
            <TextInput aria-label="Bag barcode" placeholder="Scan or enter bag barcode" />
          </FieldControl>

          <button className="flex min-h-[184px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[#cfd8e3] bg-[#fbfcfd] px-4 py-6 text-center transition duration-100 ease-linear hover:bg-[#f9fafb]">
            <span className="grid size-10 place-items-center rounded-full border border-[#d0d5dd] bg-white text-[#667085]">
              <Upload width={20} height={20} />
            </span>
            <span className="text-[13px] font-medium text-[#667085]">JPEG, PNG, JPG (max. 10MB)</span>
            <span className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
              <Upload width={16} height={16} />
              You can add up to 5 bag pictures
            </span>
          </button>
        </div>

        <div className="grid content-start gap-3">
          <div>
            <p className="text-[14px] font-semibold text-[#22292f]">Bag pictures</p>
            <p className="mt-1 text-[12px] font-medium text-[#667085]">1 of 5 uploaded for this barcode.</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="relative min-h-[82px] overflow-hidden rounded-lg border border-[#d0d5dd] bg-[#eff6ff]">
              <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_20%,#93c5fd,transparent_28%),linear-gradient(135deg,#1d4ed8,#60a5fa)]">
                <Luggage width={34} height={34} className="text-white/95" />
              </div>
              <button
                aria-label="Remove bag picture"
                className="absolute inset-x-0 top-1/2 mx-auto grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white text-[#22292f] shadow-sm"
              >
                <Trash width={14} height={14} />
              </button>
            </div>
            {Array.from({ length: 4 }).map((_, index) => (
              <button
                key={index}
                aria-label={`Add bag picture ${index + 2}`}
                className="grid min-h-[82px] place-items-center rounded-lg border border-dashed border-[#cfd8e3] bg-white text-[#22292f] transition duration-100 ease-linear hover:bg-[#f9fafb]"
              >
                <Plus width={18} height={18} />
              </button>
            ))}
          </div>
          <SecondaryButton>Add Bag</SecondaryButton>
        </div>
      </div>

      <div className="mt-6 border-t border-[#eaecf0] pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[15px] font-semibold text-[#22292f]">Added Bags</p>
          <p className="text-[12px] font-medium text-[#667085]">Each card represents one barcode and its attached photos.</p>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <article className="overflow-hidden rounded-lg border border-[#d5dde2] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
            <div className="relative h-28 bg-[#eff6ff]">
              <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_28%_20%,#93c5fd,transparent_26%),linear-gradient(135deg,#1d4ed8,#60a5fa)]">
                <Luggage width={42} height={42} className="text-white/95" />
              </div>
              <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-1 text-[11px] font-semibold text-[#344054] shadow-sm">
                Primary photo
              </span>
            </div>
            <div className="grid gap-3 p-3">
              <div>
                <p className="text-[12px] font-semibold text-[#667085]">Bag Barcode</p>
                <p className="mt-0.5 text-[14px] font-semibold text-[#22292f]">BAG-1102957392</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold">
                <span className="rounded-full bg-[#eff6ff] px-2 py-1 text-brand">1 photo</span>
                <span className="rounded-full bg-[#ecfdf3] px-2 py-1 text-[#027a48]">Ready to add</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function LeftBehindRequestStepTwo() {
  return (
    <div className="grid gap-4">
      <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
        <h2 className="text-[16px] font-semibold text-brand">Flight Details</h2>
        <div className="mt-4 grid gap-4">
          <FieldControl label="World Tracer ID" required>
            <TextInput aria-label="World Tracer ID" />
          </FieldControl>
          <div className="grid gap-4 md:grid-cols-2">
            <FieldControl label="Flight Code" required>
              <TextInput aria-label="Flight Code" />
            </FieldControl>
            <FieldControl label="Flight departure date" required>
              <TextInput aria-label="Flight departure date" placeholder="Enter barcode" />
            </FieldControl>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
        <h2 className="text-[16px] font-semibold text-brand">Customer Details</h2>
        <div className="mt-4 grid gap-4">
          <FieldControl label="Customer Name" required>
            <TextInput aria-label="Customer Name" />
          </FieldControl>
          <FieldControl label="Customer Phone Number" required>
            <div className="grid gap-3 sm:grid-cols-[112px_1fr]">
              <SelectButton>+971</SelectButton>
              <TextInput aria-label="Customer Phone Number" placeholder="eg. XXXXX72193" />
            </div>
          </FieldControl>
          <div className="grid gap-4 md:grid-cols-2">
            <FieldControl label="Customer Identification type" required>
              <SelectButton />
            </FieldControl>
            <FieldControl label="Customer identification number" required>
              <TextInput aria-label="Customer identification number" placeholder="eg, XXXXXXXXXXXXX" />
            </FieldControl>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-4">
        <h2 className="text-[16px] font-semibold text-brand">Organization Details</h2>
        <div className="mt-4 grid gap-4">
          <div className="grid gap-4 md:grid-cols-2">
            <FieldControl label="Organization" required>
              <SelectButton />
            </FieldControl>
            <FieldControl label="Airport" required>
              <SelectButton />
            </FieldControl>
          </div>
          <FieldControl label="Note">
            <textarea
              placeholder="Add note"
              className="min-h-[132px] resize-none rounded-lg bg-white px-3 py-2 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
            />
          </FieldControl>
        </div>
      </section>
    </div>
  );
}

function FieldControl({
  label,
  required,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid gap-2 ${className}`}>
      <span className="text-[14px] font-semibold text-[#667085]">
        {label}
        {required && <span className="text-[#d92d20]">*</span>}
      </span>
      {children}
    </label>
  );
}

function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="h-10 rounded-lg bg-white px-3 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
    />
  );
}

function SelectButton({ children }: { children?: ReactNode }) {
  return (
    <button
      type="button"
      className="flex h-10 items-center justify-between gap-2 rounded-lg bg-white px-3 text-left text-[14px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
    >
      <span className="truncate">{children}</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

export function AddLeftBehindRequestBoard() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#eaecf0] pb-4">
        <div className="w-full max-w-md">
          <RequestStepper step={step} onStepChange={setStep} />
        </div>
        <div className="flex items-center gap-2">
          {step === 1 ? (
            <SecondaryButton onClick={() => router.push("/left-behind")}>Cancel</SecondaryButton>
          ) : (
            <SecondaryButton onClick={() => setStep(1)}>Back</SecondaryButton>
          )}
          <PrimaryButton onClick={() => (step === 1 ? setStep(2) : router.push("/left-behind"))}>
            {step === 1 ? "Continue" : "Proceed"}
          </PrimaryButton>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
        <main className="min-w-0">
          <div>
            {step === 1 ? <LeftBehindRequestStepOne /> : <LeftBehindRequestStepTwo />}
          </div>
        </main>

        <aside className="h-fit rounded-lg border border-[#eaecf0] bg-white p-4">
          <h2 className="text-[15px] font-semibold text-[#22292f]">Request summary</h2>
          <div className="mt-4 grid gap-3 text-[13px]">
            <SummaryRow label="Status" value="Draft" />
            <SummaryRow label="Bags added" value="1 draft" />
            <SummaryRow label="Photos" value="1 of 5" />
            <SummaryRow label="Required fields" value={step === 1 ? "Ready to continue" : "8 remaining"} />
          </div>
          <div className="mt-4 rounded-lg border border-[#eaecf0] bg-[#f9fafb] p-3">
            <p className="text-[12px] font-semibold text-[#344054]">Next step</p>
            <p className="mt-1 text-[12px] font-medium leading-5 text-[#667085]">
              {step === 1
                ? "Confirm luggage details before adding passenger and flight data."
                : "Review details, then proceed to create the request."}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#eaecf0] pb-2 last:border-b-0 last:pb-0">
      <span className="font-medium text-[#667085]">{label}</span>
      <span className="font-semibold text-[#22292f]">{value}</span>
    </div>
  );
}
