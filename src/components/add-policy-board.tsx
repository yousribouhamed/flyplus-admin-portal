"use client";

import {
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { FlowPageHeader } from "@/components/flow-page-header";
import { HelpCenterDeleteAction } from "@/components/help-center-delete-action";
import { DatePicker } from "@/components/ui/date-picker";
import { ChevronDown } from "@/icons";
import type { HelpPolicy } from "@/data";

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

function DateInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return <DatePicker value={value} onValueChange={onChange} ariaLabel="Effective date" />;
}

function StatusSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <span className="relative block">
      <select
        aria-label="Policy status"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full appearance-none rounded-lg bg-white px-3 pr-9 text-[14px] font-semibold text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus:ring-2 focus:ring-brand"
      >
        <option>Draft</option>
        <option>Published</option>
        <option>Archived</option>
      </select>
      <ChevronDown
        width={16}
        height={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#667085]"
      />
    </span>
  );
}

export function AddPolicyBoard({ policy }: { policy?: HelpPolicy }) {
  const router = useRouter();
  const returnHref = "/help-center?tab=policies";
  const isEdit = Boolean(policy);
  const [title, setTitle] = useState(policy?.title ?? "");
  const [description, setDescription] = useState(policy?.description ?? "");
  const [effectiveDate, setEffectiveDate] = useState(policy?.effective ?? "");
  const [status, setStatus] = useState<string>(policy?.status ?? "Published");
  const isValid = Boolean(title.trim() && effectiveDate && status);

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title={isEdit ? "Edit Policy" : "Add Policy"}
        description={isEdit
          ? "Update the policy content, effective date, or publication status."
          : "Add official policy information for customers."}
        actions={
          <>
          {isEdit && (
            <HelpCenterDeleteAction
              type="Policy"
              label={policy?.title ?? title}
              onDeleted={() => router.push(returnHref)}
            />
          )}
          <SecondaryButton onClick={() => router.push(returnHref)}>Cancel</SecondaryButton>
          <PrimaryButton disabled={!isValid} onClick={() => router.push(returnHref)}>
            {isEdit ? "Save Changes" : "Add Policy"}
          </PrimaryButton>
          </>
        }
      />

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="grid max-w-[720px] gap-5">
          <FieldControl label="Title" required>
            <TextInput
              aria-label="Policy title"
              placeholder="Enter policy title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </FieldControl>

          <FieldControl label="Description">
            <TextArea
              aria-label="Policy description"
              placeholder="Summarize what this policy covers"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </FieldControl>

          <div className="grid gap-5 md:grid-cols-2">
            <FieldControl label="Effective Date" required>
              <DateInput value={effectiveDate} onChange={setEffectiveDate} />
            </FieldControl>
            <FieldControl label="Status" required>
              <StatusSelect value={status} onChange={setStatus} />
            </FieldControl>
          </div>
        </div>
      </section>
    </div>
  );
}
