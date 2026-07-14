"use client";

import {
  type ButtonHTMLAttributes,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, FileText, Trash, Upload } from "@/icons";
import { Switch } from "@/components/ui/switch";

type Attachment = {
  name: string;
  size: string;
  updated: string;
};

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

function SelectButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="button"
      className="flex h-10 items-center justify-between gap-2 rounded-lg bg-white px-3 text-left text-[14px] font-semibold text-[#98a2b3] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
    >
      <span className="truncate">{children}</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#98a2b3]" />
    </button>
  );
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AddArticleBoard() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [isActive, setIsActive] = useState(true);

  const selectPdf = () => fileInputRef.current?.click();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setAttachment({
      name: file.name,
      size: formatFileSize(file.size),
      updated: new Intl.DateTimeFormat("en", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date()),
    });
    event.target.value = "";
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#eaecf0] pb-4">
        <div aria-hidden />
        <div className="flex items-center gap-2">
          <SecondaryButton onClick={() => router.push("/help-center")}>Cancel</SecondaryButton>
          <PrimaryButton onClick={() => router.push("/help-center")}>Create Article</PrimaryButton>
        </div>
      </div>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h1 className="text-[18px] font-semibold text-brand">Add Article</h1>

        <div className="mt-6 grid max-w-[780px] gap-5">
          <FieldControl label="Title" required>
            <TextInput aria-label="Article title" placeholder="Enter article title" />
          </FieldControl>

          <FieldControl label="Description" required>
            <TextArea aria-label="Article description" placeholder="Enter article description" />
          </FieldControl>

          <div className="grid gap-5 md:grid-cols-2">
            <FieldControl label="Category" required>
              <SelectButton>Select Category</SelectButton>
            </FieldControl>
            <FieldControl label="Status" required>
              <SelectButton>Published</SelectButton>
            </FieldControl>
          </div>

          <div className="border-t border-[#eaecf0] pt-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-[#22292f]">PDF Attachments</h2>
                <p className="mt-1 text-[14px] font-medium text-[#667085]">
                  Upload a PDF customers can download with this article.
                </p>
              </div>
              {!attachment && (
                <PrimaryButton type="button" onClick={selectPdf}>
                  <Upload width={16} height={16} className="mr-2" />
                  Upload PDF
                </PrimaryButton>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={handleFileChange}
            />

            {attachment ? (
              <div className="mt-4 overflow-hidden rounded-lg border border-[#d0d5dd]">
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#f2f4f7] text-[#475467]">
                      <FileText width={18} height={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-[#22292f]">{attachment.name}</p>
                      <p className="mt-0.5 text-[13px] font-medium text-[#667085]">{attachment.size} · Updated {attachment.updated}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <SecondaryButton type="button" onClick={selectPdf}>Replace PDF</SecondaryButton>
                    <button
                      type="button"
                      aria-label="Remove PDF"
                      onClick={() => setAttachment(null)}
                      className="grid size-9 place-items-center rounded-lg text-[#d92d20] transition duration-100 ease-linear hover:bg-[#fef3f2]"
                    >
                      <Trash width={18} height={18} />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eaecf0] bg-[#fcfcfd] px-4 py-3">
                  <span className="text-[14px] font-semibold text-[#475467]">Attachment status</span>
                  <label className="flex cursor-pointer items-center gap-2 text-[14px] font-semibold text-[#344054]">
                    <Switch checked={isActive} onCheckedChange={setIsActive} />
                    {isActive ? "Active" : "Inactive"}
                  </label>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={selectPdf}
                className="mt-4 flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#cfd8e3] bg-white px-4 py-5 text-center transition duration-100 ease-linear hover:bg-[#f9fafb]"
              >
                <FileText width={20} height={20} className="text-[#667085]" />
                <span className="text-[14px] font-semibold text-[#344054]">Upload PDF</span>
                <span className="text-[13px] font-medium text-[#667085]">PDF files only</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
