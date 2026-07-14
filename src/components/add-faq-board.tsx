"use client";

import { type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "@/icons";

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
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-2">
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

function SelectButton() {
  return (
    <button
      type="button"
      className="flex h-10 items-center justify-between gap-2 rounded-lg bg-white px-3 text-left text-[14px] font-semibold text-[#98a2b3] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
    >
      <span className="truncate">Select Category</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

function AddArabicLink() {
  return (
    <button
      type="button"
      className="w-fit text-[14px] font-medium text-brand transition duration-100 ease-linear hover:brightness-90"
    >
      + Add Arabic
    </button>
  );
}

export function AddFaqBoard() {
  const router = useRouter();

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#eaecf0] pb-4">
        <div aria-hidden />
        <div className="flex items-center gap-2">
          <SecondaryButton onClick={() => router.push("/help-center")}>Dismiss</SecondaryButton>
          <PrimaryButton onClick={() => router.push("/help-center")}>Add FAQ</PrimaryButton>
        </div>
      </div>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h1 className="text-[18px] font-semibold text-brand">Add FAQ</h1>

        <div className="mt-8 grid max-w-[780px] gap-5">
          <p className="text-[14px] font-semibold text-[#101828]">Category (English)</p>

          <div className="grid gap-2">
            <FieldControl label="Category (English)" required>
              <SelectButton />
            </FieldControl>
            <AddArabicLink />
          </div>

          <div className="grid gap-2">
            <FieldControl label="Question (English)" required>
              <TextInput aria-label="Question in English" placeholder="Type the question" />
            </FieldControl>
            <AddArabicLink />
          </div>

          <div className="grid gap-2">
            <FieldControl label="Answer (English)" required>
              <TextArea aria-label="Answer in English" placeholder="Enter document description" />
            </FieldControl>
            <AddArabicLink />
          </div>
        </div>
      </section>
    </div>
  );
}
