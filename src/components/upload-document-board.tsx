"use client";

import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, FileText, Upload } from "@/icons";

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
  optional,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid gap-2 ${className}`}>
      <span className="flex items-center justify-between gap-3 text-[14px] font-semibold text-[#667085]">
        <span>
          {label}
          {required && <span className="text-[#d92d20]">*</span>}
        </span>
        {optional && <span className="font-medium text-[#667085]">Optional</span>}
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

function SelectButton({ children }: { children?: ReactNode }) {
  return (
    <button
      type="button"
      className="flex h-10 items-center justify-between gap-2 rounded-lg bg-white px-3 text-left text-[14px] font-semibold text-[#22292f] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
    >
      <span className={children ? "truncate" : "truncate text-[#98a2b3]"}>{children ?? "Select Category"}</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

function TagPill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex h-7 items-center gap-2 rounded-lg bg-white px-2.5 text-[13px] font-medium text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.04)] ring-1 ring-[#d0d5dd] ring-inset">
      {label}
      <button
        type="button"
        aria-label={`Remove ${label} tag`}
        className="text-[#98a2b3] transition duration-100 ease-linear hover:text-[#344054]"
        onClick={onRemove}
      >
        ×
      </button>
    </span>
  );
}

export function UploadDocumentBoard() {
  const router = useRouter();
  const [tags, setTags] = useState(["Baggage", "Arabic", "International"]);
  const [fileName, setFileName] = useState<string | null>(null);

  const removeTag = (tag: string) => {
    setTags((current) => current.filter((item) => item !== tag));
  };

  const takeFiles = (files: FileList | null) => {
    if (files?.[0]) setFileName(files[0].name);
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#eaecf0] pb-4">
        <div>
          <h1 className="text-[20px] font-semibold text-[#22292f]">Upload Document</h1>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            Add the document metadata and attach the approved source file.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SecondaryButton onClick={() => router.push("/knowledge-base")}>Cancel</SecondaryButton>
          <PrimaryButton onClick={() => router.push("/knowledge-base")}>Upload Document</PrimaryButton>
        </div>
      </div>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">Upload New Document</h2>

        <div className="mt-6 grid max-w-[760px] gap-5">
          <FieldControl label="Document Title" required>
            <TextInput aria-label="Document title" placeholder="Enter document title" />
          </FieldControl>

          <FieldControl label="Description" optional>
            <TextArea aria-label="Document description" placeholder="Enter document description" />
          </FieldControl>

          <div className="grid gap-5 md:grid-cols-2">
            <FieldControl label="Category" required>
              <SelectButton />
            </FieldControl>
            <FieldControl label="Language" required>
              <SelectButton>English</SelectButton>
            </FieldControl>
          </div>

          <FieldControl label="Tags" optional>
            <div className="flex min-h-10 flex-wrap items-center gap-2 rounded-lg bg-white px-2 py-1.5 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
              {tags.map((tag) => (
                <TagPill key={tag} label={tag} onRemove={() => removeTag(tag)} />
              ))}
              {tags.length === 0 && (
                <span className="px-1 text-[14px] font-medium text-[#98a2b3]">Add document tags</span>
              )}
            </div>
          </FieldControl>

          <label
            className="flex min-h-[164px] cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[#cfd8e3] bg-white px-4 py-6 text-center transition duration-100 ease-linear hover:bg-[#f9fafb]"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              takeFiles(event.dataTransfer.files);
            }}
          >
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              className="sr-only"
              onChange={(event) => takeFiles(event.target.files)}
            />
            <span className="grid size-10 place-items-center rounded-full border border-[#d0d5dd] bg-white text-[#667085]">
              <FileText width={18} height={18} />
            </span>
            <span className="text-[13px] font-medium text-[#667085]">
              {fileName ?? "PDF, DOC, DOCX (max. 10MB)"}
            </span>
            <span className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-[14px] font-semibold text-[#101828] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
              <Upload width={16} height={16} />
              Click here to upload or drag and drop
            </span>
          </label>
        </div>
      </section>
    </div>
  );
}
