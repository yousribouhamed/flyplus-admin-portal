"use client";

import { useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, FileText, Upload } from "@/icons";
import { EditDeleteAction } from "@/components/edit-delete-action";
import { FlowPageHeader } from "@/components/flow-page-header";
import type { KnowledgeDocument } from "@/data";

const categoryOptions = [
  "Baggage Rules",
  "Airport Guidelines",
  "Prohibited Items",
  "Client Specific Policies",
  "Term and Services Description",
  "Airlines Specific Policies",
];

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

function SelectControl({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
}) {
  return (
    <span className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`h-10 w-full appearance-none rounded-lg bg-white px-3 pr-9 text-[14px] font-semibold outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] focus:ring-2 focus:ring-brand ${
          value ? "text-[#22292f]" : "text-[#98a2b3]"
        }`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option === "active" ? "Active" : option === "inactive" ? "Inactive" : option}
          </option>
        ))}
      </select>
      <ChevronDown
        width={16}
        height={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]"
      />
    </span>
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

export function UploadDocumentBoard({
  document,
  documentIndex,
}: {
  document?: KnowledgeDocument;
  documentIndex?: number;
}) {
  const router = useRouter();
  const isEdit = Boolean(document && documentIndex !== undefined);
  const returnHref = isEdit ? `/knowledge-base/documents/${documentIndex}` : "/knowledge-base";
  const [title, setTitle] = useState(document?.title ?? "");
  const [description, setDescription] = useState(document?.description ?? "");
  const [category, setCategory] = useState(document?.category ?? "");
  const [language, setLanguage] = useState<string>(document?.language ?? "English");
  const [version, setVersion] = useState(document?.version ?? "v1");
  const [status, setStatus] = useState<KnowledgeDocument["status"]>(document?.status ?? "active");
  const [tags, setTags] = useState(document?.tags ?? ["Baggage", "Arabic", "International"]);
  const [tagInput, setTagInput] = useState("");
  const [fileName, setFileName] = useState<string | null>(
    document ? `${document.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.pdf` : null,
  );
  const isValid = Boolean(title.trim() && category && language && version.trim() && fileName);

  const removeTag = (tag: string) => {
    setTags((current) => current.filter((item) => item !== tag));
  };

  const takeFiles = (files: FileList | null) => {
    if (files?.[0]) setFileName(files[0].name);
  };

  const addTag = () => {
    const nextTag = tagInput.trim();
    if (nextTag && !tags.some((tag) => tag.toLowerCase() === nextTag.toLowerCase())) {
      setTags((current) => [...current, nextTag]);
    }
    setTagInput("");
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title={isEdit ? "Edit Document" : "Upload Document"}
        description={isEdit
          ? "Update the document metadata, publication status, or source file."
          : "Add the document metadata and attach the approved source file."}
        actions={
          <>
          {isEdit && (
            <EditDeleteAction
              title="Document"
              label={document?.title ?? title}
              onDeleted={() => router.push("/knowledge-base")}
            />
          )}
          <SecondaryButton onClick={() => router.push(returnHref)}>Cancel</SecondaryButton>
          <PrimaryButton disabled={!isValid} onClick={() => router.push(returnHref)}>
            {isEdit ? "Save Changes" : "Upload Document"}
          </PrimaryButton>
          </>
        }
      />

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[18px] font-semibold text-brand">
          {isEdit ? "Document Information" : "Upload New Document"}
        </h2>

        <div className="mt-6 grid max-w-[760px] gap-5">
          <FieldControl label="Document Title" required>
            <TextInput
              aria-label="Document title"
              placeholder="Enter document title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </FieldControl>

          <FieldControl label="Description" optional>
            <TextArea
              aria-label="Document description"
              placeholder="Enter document description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </FieldControl>

          <div className="grid gap-5 md:grid-cols-2">
            <FieldControl label="Category" required>
              <SelectControl
                value={category}
                onChange={setCategory}
                options={categoryOptions}
                placeholder="Select category"
              />
            </FieldControl>
            <FieldControl label="Language" required>
              <SelectControl
                value={language}
                onChange={setLanguage}
                options={["English", "Arabic"]}
                placeholder="Select language"
              />
            </FieldControl>
          </div>

          {isEdit && (
            <div className="grid gap-5 md:grid-cols-2">
              <FieldControl label="Version" required>
                <TextInput
                  aria-label="Document version"
                  value={version}
                  onChange={(event) => setVersion(event.target.value)}
                  placeholder="e.g. v3"
                />
              </FieldControl>
              <FieldControl label="Status" required>
                <SelectControl
                  value={status}
                  onChange={(value) => setStatus(value as KnowledgeDocument["status"])}
                  options={["active", "inactive"]}
                  placeholder="Select status"
                />
              </FieldControl>
            </div>
          )}

          <FieldControl label="Tags" optional>
            <div className="flex min-h-10 flex-wrap items-center gap-2 rounded-lg bg-white px-2 py-1.5 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
              {tags.map((tag) => (
                <TagPill key={tag} label={tag} onRemove={() => removeTag(tag)} />
              ))}
              {tags.length === 0 && (
                <span className="px-1 text-[14px] font-medium text-[#98a2b3]">Add document tags</span>
              )}
              <input
                aria-label="Add document tag"
                value={tagInput}
                onChange={(event) => setTagInput(event.target.value)}
                onBlur={addTag}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Add tag"
                className="h-7 min-w-24 flex-1 bg-transparent px-1 text-[13px] font-medium text-[#344054] outline-none placeholder:text-[#98a2b3]"
              />
            </div>
          </FieldControl>

          <FieldControl label="Document File" required>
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
              {isEdit ? "Replace file" : "Click here to upload or drag and drop"}
            </span>
          </label>
          </FieldControl>
        </div>
      </section>
    </div>
  );
}
