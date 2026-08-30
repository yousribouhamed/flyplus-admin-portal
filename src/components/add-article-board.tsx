"use client";

import {
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { HelpCenterDeleteAction } from "@/components/help-center-delete-action";
import { Switch } from "@/components/ui/switch";
import { ChevronDown, FileText, Trash, Upload } from "@/icons";
import type { HelpArticle } from "@/data";

type Attachment = {
  id: string;
  name: string;
  size: string;
  isActive: boolean;
  progress: number;
  status: "uploading" | "complete";
};

const initialArticle =
  "Learn how to prepare oversized, fragile, and special items for travel. Review the latest health requirements and regional regulations before your trip to avoid delays at the airport.";
const MAX_PDF_FILES = 4;
const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024;

function Field({
  label,
  required,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`grid gap-1.5 ${className}`}>
      <span className="text-[14px] font-semibold text-[#344054]">
        {label}
        {required && <span className="text-[#d92d20]">*</span>}
      </span>
      {children}
    </label>
  );
}

function SelectField({
  value,
  onChange,
  children,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
  ariaLabel: string;
}) {
  return (
    <span className="relative block">
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full appearance-none rounded-lg bg-white px-3 pr-9 text-[14px] font-semibold text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus:ring-2 focus:ring-brand"
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        width={16}
        height={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#667085]"
      />
    </span>
  );
}

function EditorButton({
  label,
  command,
  value,
  children,
}: {
  label: string;
  command: string;
  value?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onMouseDown={(event) => {
        event.preventDefault();
        document.execCommand(command, false, value);
      }}
      className="grid size-8 shrink-0 place-items-center rounded-md text-[#344054] transition duration-100 ease-linear hover:bg-[#f2f4f7]"
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-[#d0d5dd]" />;
}

function RichTextEditor({ initialContent }: { initialContent: string }) {
  return (
    <div className="overflow-hidden rounded-lg bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
      <div
        role="toolbar"
        aria-label="Article formatting"
        className="flex min-h-11 flex-wrap items-center gap-0.5 border-b border-[#eaecf0] px-2 py-1.5"
      >
        <EditorButton label="Undo" command="undo">
          <Undo2 size={17} />
        </EditorButton>
        <EditorButton label="Redo" command="redo">
          <Redo2 size={17} />
        </EditorButton>
        <ToolbarDivider />
        <EditorButton label="Heading 1" command="formatBlock" value="h1">
          <span className="text-[13px] font-semibold">H1</span>
        </EditorButton>
        <EditorButton label="Heading 2" command="formatBlock" value="h2">
          <span className="text-[13px] font-semibold">H2</span>
        </EditorButton>
        <EditorButton label="Heading 3" command="formatBlock" value="h3">
          <span className="text-[13px] font-semibold">H3</span>
        </EditorButton>
        <ToolbarDivider />
        <EditorButton label="Bold" command="bold">
          <Bold size={17} />
        </EditorButton>
        <EditorButton label="Italic" command="italic">
          <Italic size={17} />
        </EditorButton>
        <EditorButton label="Underline" command="underline">
          <Underline size={17} />
        </EditorButton>
        <EditorButton label="Strikethrough" command="strikeThrough">
          <Strikethrough size={17} />
        </EditorButton>
        <ToolbarDivider />
        <EditorButton label="Bulleted list" command="insertUnorderedList">
          <List size={17} />
        </EditorButton>
        <EditorButton label="Numbered list" command="insertOrderedList">
          <ListOrdered size={17} />
        </EditorButton>
        <ToolbarDivider />
        <EditorButton label="Align left" command="justifyLeft">
          <AlignLeft size={17} />
        </EditorButton>
        <EditorButton label="Align center" command="justifyCenter">
          <AlignCenter size={17} />
        </EditorButton>
        <EditorButton label="Align right" command="justifyRight">
          <AlignRight size={17} />
        </EditorButton>
        <EditorButton label="Justify" command="justifyFull">
          <AlignJustify size={17} />
        </EditorButton>
      </div>
      <div
        contentEditable
        suppressContentEditableWarning
        aria-label="Article content"
        className="min-h-[180px] px-4 py-3 text-[14px] font-medium leading-6 text-[#344054] outline-none"
      >
        {initialContent}
      </div>
    </div>
  );
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AddArticleBoard({
  article,
  articleIndex,
}: {
  article?: HelpArticle;
  articleIndex?: number;
}) {
  const router = useRouter();
  const isEdit = Boolean(article);
  const returnHref =
    isEdit && articleIndex !== undefined
      ? `/help-center/articles/${articleIndex}`
      : "/help-center?tab=articles";
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(article?.title ?? "Traveling with Special Baggage");
  const [status, setStatus] = useState(article?.status ?? "Draft");
  const [category, setCategory] = useState(article?.category ?? "General");
  const [attachments, setAttachments] = useState<Attachment[]>(
    () =>
      article?.attachments.map((attachment, index) => ({
        id: `existing-${index}-${attachment.name}`,
        name: attachment.name,
        size: attachment.size,
        isActive: attachment.isActive,
        progress: 100,
        status: "complete",
      })) ?? [],
  );
  const [uploadError, setUploadError] = useState("");
  const uploadTimersRef = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());
  const isValid = Boolean(title.trim() && status && category);

  useEffect(() => {
    const uploadTimers = uploadTimersRef.current;
    return () => {
      uploadTimers.forEach((timer) => clearInterval(timer));
      uploadTimers.clear();
    };
  }, []);

  const startUpload = (id: string) => {
    let progress = 0;
    const timer = setInterval(() => {
      progress = Math.min(100, progress + 10);
      setAttachments((current) =>
        current.map((file) =>
          file.id === id
            ? {
                ...file,
                progress,
                status: progress === 100 ? "complete" : "uploading",
              }
            : file,
        ),
      );

      if (progress === 100) {
        clearInterval(timer);
        uploadTimersRef.current.delete(id);
      }
    }, 180);

    uploadTimersRef.current.set(id, timer);
  };

  const addFiles = (files: FileList | null) => {
    if (!files) return;

    const selectedFiles = Array.from(files);
    const pdfFiles = selectedFiles.filter(
      (file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"),
    );
    const validFiles = pdfFiles.filter((file) => file.size <= MAX_PDF_SIZE_BYTES);

    if (pdfFiles.length !== selectedFiles.length) {
      setUploadError("Only PDF files can be attached.");
    } else if (validFiles.length !== pdfFiles.length) {
      setUploadError("Each PDF must be 10MB or smaller.");
    } else {
      setUploadError("");
    }

    const knownIds = new Set(attachments.map((file) => file.id));
    const remainingSlots = MAX_PDF_FILES - attachments.length;
    const nextFiles = validFiles
      .map((file): Attachment => ({
        id: `${file.name}-${file.size}-${file.lastModified}`,
        name: file.name,
        size: formatFileSize(file.size),
        isActive: true,
        progress: 0,
        status: "uploading",
      }))
      .filter((file) => !knownIds.has(file.id));

    if (nextFiles.length > remainingSlots) {
      setUploadError(`You can attach up to ${MAX_PDF_FILES} PDF files.`);
    }

    const acceptedFiles = nextFiles.slice(0, remainingSlots);
    setAttachments((current) => [...current, ...acceptedFiles]);
    acceptedFiles.forEach((file) => startUpload(file.id));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    addFiles(event.dataTransfer.files);
  };

  const toggleAttachment = (id: string, isActive: boolean) => {
    setAttachments((current) =>
      current.map((file) => (file.id === id ? { ...file, isActive } : file)),
    );
  };

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader
        title={isEdit ? "Edit Article" : "Add Article"}
        description={isEdit
          ? "Update the article content, visibility, and supporting documents."
          : "Write the article content and attach supporting PDF documents."}
        actions={
          <>
          {isEdit && (
            <HelpCenterDeleteAction
              type="Article"
              label={article?.title ?? title}
              onDeleted={() => router.push("/help-center?tab=articles")}
            />
          )}
          <Button color="secondary" onClick={() => router.push(returnHref)}>
            Cancel
          </Button>
          <Button disabled={!isValid} onClick={() => router.push(returnHref)}>
            {isEdit ? "Save Changes" : "Add Article"}
          </Button>
          </>
        }
      />

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="grid gap-5">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(200px,0.75fr)_minmax(200px,0.75fr)]">
            <Field label="Title" required>
              <input
                aria-label="Article title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="h-10 rounded-lg bg-white px-3 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus:ring-2 focus:ring-brand"
              />
            </Field>
            <Field label="Status" required>
              <SelectField
                value={status}
                onChange={(value) => setStatus(value as HelpArticle["status"])}
                ariaLabel="Article status"
              >
                <option>Draft</option>
                <option>Published</option>
                <option>Archived</option>
              </SelectField>
            </Field>
            <Field label="Category" required>
              <SelectField value={category} onChange={setCategory} ariaLabel="Article category">
                <option>General</option>
                <option>Luggage</option>
                <option>Payments</option>
                <option>Airport guidance</option>
              </SelectField>
            </Field>
          </div>

          <Field label="Content" required>
            <RichTextEditor initialContent={article?.content ?? initialArticle} />
          </Field>
        </div>
      </section>

      <section className="mt-4 rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-[#101828]">PDF Attachments</h2>
            <p className="mt-1 text-[13px] font-medium text-[#667085]">
              Attach reference documents customers can download with this article.
            </p>
          </div>
          <Button
            color="secondary"
            iconLeading={Upload}
            disabled={attachments.length >= MAX_PDF_FILES}
            onClick={() => fileInputRef.current?.click()}
          >
            Upload PDF
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="sr-only"
          onChange={handleFileChange}
        />

        <button
          type="button"
          disabled={attachments.length >= MAX_PDF_FILES}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
          className="mt-4 flex min-h-[132px] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#cfd8e3] bg-white px-4 py-5 text-center transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="grid size-9 place-items-center rounded-lg bg-[#f2f4f7] text-[#475467]">
            <Upload width={18} height={18} />
          </span>
          <span className="text-[14px] font-semibold text-[#344054]">Upload files</span>
          <span className="text-[13px] font-medium text-[#667085]">
            Drag and drop PDFs here, or click to browse
          </span>
          <span className="text-[12px] font-medium text-[#98a2b3]">
            PDF only · Up to 4 files · 10MB maximum per file
          </span>
        </button>

        {uploadError && (
          <p role="alert" className="mt-2 text-[13px] font-medium text-[#b42318]">
            {uploadError}
          </p>
        )}

        {attachments.length > 0 && (
          <div className="mt-4 overflow-hidden rounded-lg border border-[#d0d5dd]">
            {attachments.map((attachment, index) => (
              <div
                key={attachment.id}
                className={`flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between ${
                  index > 0 ? "border-t border-[#eaecf0]" : ""
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#f2f4f7] text-[#475467]">
                    <FileText width={18} height={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-[#22292f]">
                      {attachment.name}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-[13px] font-medium text-[#667085]">
                      <span>{attachment.size}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {attachment.status === "uploading"
                          ? `Uploading ${attachment.progress}%`
                          : "Upload complete"}
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`Uploading ${attachment.name}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={attachment.progress}
                      className="mt-2 h-1.5 w-full max-w-[320px] overflow-hidden rounded-full bg-[#eaecf0]"
                    >
                      <div
                        className="h-full rounded-full bg-brand transition-[width] duration-150 ease-linear"
                        style={{ width: `${attachment.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <label className="flex cursor-pointer items-center gap-2 text-[13px] font-semibold text-[#344054]">
                    <Switch
                      checked={attachment.isActive}
                      disabled={attachment.status === "uploading"}
                      onCheckedChange={(checked) => toggleAttachment(attachment.id, checked)}
                    />
                    {attachment.isActive ? "Active" : "Inactive"}
                  </label>
                  <button
                    type="button"
                    aria-label={`Remove ${attachment.name}`}
                    disabled={attachment.status === "uploading"}
                    onClick={() => {
                      const timer = uploadTimersRef.current.get(attachment.id);
                      if (timer) clearInterval(timer);
                      uploadTimersRef.current.delete(attachment.id);
                      setAttachments((current) =>
                        current.filter((file) => file.id !== attachment.id),
                      );
                    }}
                    className="grid size-8 place-items-center rounded-md text-[#d92d20] transition duration-100 ease-linear hover:bg-[#fef3f2] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash width={17} height={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="mt-4 text-[13px] font-medium text-[#667085]">
          You can attach up to 4 PDF files (max. 10MB each). Only documents marked as Active are
          visible to customers.
        </p>
      </section>
    </div>
  );
}
