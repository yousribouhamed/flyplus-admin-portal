"use client";

import { type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { useRouter } from "next/navigation";
import { Calendar, ChevronDown } from "@/icons";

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

function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className="min-h-[132px] resize-none rounded-lg bg-white px-3 py-2 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
    />
  );
}

function DateInput() {
  return (
    <div className="relative">
      <TextInput aria-label="Effective date" defaultValue="04/03/2026" />
      <Calendar
        width={16}
        height={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]"
      />
    </div>
  );
}

function SelectButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      className="flex h-10 items-center justify-between gap-2 rounded-lg bg-white px-3 text-left text-[14px] font-semibold text-[#22292f] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
    >
      <span className="truncate">{children}</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

export function AddPolicyBoard() {
  const router = useRouter();

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#eaecf0] pb-4">
        <div aria-hidden />
        <div className="flex items-center gap-2">
          <SecondaryButton onClick={() => router.push("/help-center")}>Cancel</SecondaryButton>
          <PrimaryButton onClick={() => router.push("/help-center")}>Create Policy</PrimaryButton>
        </div>
      </div>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h1 className="text-[18px] font-semibold text-brand">Add Policy</h1>

        <div className="mt-6 grid max-w-[720px] gap-5">
          <FieldControl label="Title" required>
            <TextInput aria-label="Policy title" placeholder="Enter document title" />
          </FieldControl>

          <FieldControl label="Description">
            <TextArea aria-label="Policy description" placeholder="Enter policy description" />
          </FieldControl>

          <div className="grid gap-5 md:grid-cols-2">
            <FieldControl label="Effective Date" required>
              <DateInput />
            </FieldControl>
            <FieldControl label="Status" required>
              <SelectButton>Published</SelectButton>
            </FieldControl>
          </div>
        </div>
      </section>
    </div>
  );
}
