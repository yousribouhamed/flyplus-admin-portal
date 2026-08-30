"use client";

import { type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, useState } from "react";
import { useRouter } from "next/navigation";
import { FlowPageHeader } from "@/components/flow-page-header";
import { HelpCenterDeleteAction } from "@/components/help-center-delete-action";
import { ChevronDown } from "@/icons";
import type { HelpContact } from "@/data";

const contactTypes = ["Email", "Phone", "Website / Link"];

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

export function AddContactEntryBoard({ contact }: { contact?: HelpContact }) {
  const router = useRouter();
  const returnHref = "/help-center?tab=contact";
  const isEdit = Boolean(contact);
  const initialContactType =
    contact?.type === "phone" ? "Phone" : contact?.type === "website" ? "Website / Link" : "Email";
  const [entryName, setEntryName] = useState(contact?.title ?? "");
  const [contactType, setContactType] = useState(initialContactType);
  const [contactDetails, setContactDetails] = useState(contact?.value ?? "");
  const [displayLabel, setDisplayLabel] = useState(contact?.tag ?? "");
  const isValid = Boolean(entryName.trim() && contactType && contactDetails.trim());

  const detailPlaceholder =
    contactType === "Email"
      ? "support@flyplus.com"
      : contactType === "Phone"
        ? "+1 (800) 555-0142"
        : "https://help.flyplus.com";

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title={isEdit ? "Edit Contact Entry" : "Add Contact Entry"}
        description={isEdit
          ? "Update the support channel details shown to customers."
          : "Add a customer support channel and its display label."}
        actions={
          <>
          {isEdit && (
            <HelpCenterDeleteAction
              type="Contact & Support"
              label={contact?.title ?? entryName}
              onDeleted={() => router.push(returnHref)}
            />
          )}
          <SecondaryButton onClick={() => router.push(returnHref)}>Cancel</SecondaryButton>
          <PrimaryButton disabled={!isValid} onClick={() => router.push(returnHref)}>
            {isEdit ? "Save Changes" : "Add Contact Entry"}
          </PrimaryButton>
          </>
        }
      />

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="grid max-w-[720px] gap-5">
          <FieldControl label="Entry Name" required>
            <TextInput
              aria-label="Entry name"
              placeholder="e.g. Support email"
              value={entryName}
              onChange={(event) => setEntryName(event.target.value)}
            />
          </FieldControl>

          <FieldControl label="Contact Type" required>
            <div className="relative">
              <select
                aria-label="Contact type"
                value={contactType}
                onChange={(event) => setContactType(event.target.value)}
                className="h-10 w-full appearance-none rounded-lg bg-white px-3 text-[14px] font-semibold text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] focus:ring-2 focus:ring-brand"
              >
                {contactTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
              <ChevronDown width={16} height={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
            </div>
          </FieldControl>

          <FieldControl label="Contact Details" required>
            <TextInput
              aria-label="Contact details"
              placeholder={detailPlaceholder}
              value={contactDetails}
              onChange={(event) => setContactDetails(event.target.value)}
            />
          </FieldControl>

          <FieldControl label="Display Label">
            <TextInput
              aria-label="Display label"
              placeholder="e.g. Claims Email"
              value={displayLabel}
              onChange={(event) => setDisplayLabel(event.target.value)}
            />
          </FieldControl>
        </div>
      </section>
    </div>
  );
}
