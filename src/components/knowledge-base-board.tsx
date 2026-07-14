"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { Tabs } from "@/components/base/tabs";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TablePagination } from "@/components/table-pagination";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogPanel,
} from "@/components/ui/dialog";
import { OTPField, OTPFieldInput } from "@/components/ui/otp-field";
import { KNOWLEDGE_DOCUMENTS, type KnowledgeDocument } from "@/data";
import {
  Book,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Plus,
  Search,
} from "@/icons";

const COLS =
  "grid-cols-[minmax(360px,1.8fr)_minmax(210px,1fr)_minmax(120px,0.65fr)_minmax(90px,0.45fr)_minmax(130px,0.65fr)_minmax(72px,0.35fr)]";

const columns = ["Document", "Category", "Language", "Version", "Status", "Actions"];

type KnowledgeTab = "documents" | "categories" | "activity";
type ActivityAction = "uploaded" | "deactivated" | "updated";

const ACTIVITY_COLS =
  "grid-cols-[minmax(180px,0.9fr)_minmax(260px,1.2fr)_minmax(150px,0.7fr)_minmax(260px,1.2fr)]";

const activityColumns = ["Timestamp", "User", "Action", "Document"];

const activityActionStyles: Record<ActivityAction, { label: string; background: string; text: string }> = {
  uploaded: { label: "Uploaded", background: "#DCFCE7", text: "#166534" },
  deactivated: { label: "Deactivated", background: "#FEE2E2", text: "#991B1B" },
  updated: { label: "Updated", background: "#FEF3C7", text: "#92400E" },
};

const activityLogs: {
  timestamp: string;
  user: string;
  email: string;
  initials: string;
  action: ActivityAction;
  document: string;
}[] = [
  {
    timestamp: "2025-01-15, 09:45",
    user: "Amine Imloul",
    email: "lucien@globex.com",
    initials: "AI",
    action: "uploaded",
    document: "budget-plan.txt",
  },
  {
    timestamp: "2024-12-24, 14:30",
    user: "Youcef Boudraa",
    email: "youcef@globex.com",
    initials: "YB",
    action: "uploaded",
    document: "design-mockup.png",
  },
  {
    timestamp: "2023-11-30, 18:00",
    user: "Chouaab Chreit",
    email: "chouaab@globex.com",
    initials: "CC",
    action: "deactivated",
    document: "marketing-report.csv",
  },
  {
    timestamp: "2024-02-10, 12:30",
    user: "Diego Silva",
    email: "kenji@globex.com",
    initials: "DS",
    action: "updated",
    document: "sales-data.xlsx",
  },
  {
    timestamp: "2023-12-05, 07:15",
    user: "Fatima Hassan",
    email: "fatima@globex.com",
    initials: "FH",
    action: "updated",
    document: "customer-feedback.docx",
  },
  {
    timestamp: "2024-03-22, 16:00",
    user: "Kenji Tanaka",
    email: "diego@globex.com",
    initials: "KT",
    action: "updated",
    document: "invoice-template.pdf",
  },
];

const knowledgeCategories = [
  {
    name: "Product How-To Guides",
    documents: 3,
    color: "#4f7ee8",
  },
  {
    name: "Baggage Rules",
    documents: 5,
    color: "#7c55e7",
  },
  {
    name: "Airport Guidelines",
    documents: 2,
    color: "#50b4ce",
  },
  {
    name: "Airline-Specific Regulations",
    documents: 2,
    color: "#f0a938",
  },
  {
    name: "Client-Specific Policies",
    documents: 2,
    color: "#56b986",
  },
  {
    name: "Prohibited Items",
    documents: 1,
    color: "#e5534b",
  },
  {
    name: "Terms and Service Descriptions",
    documents: 1,
    color: "#5d5de6",
  },
];

const categoryToneStyles: Record<
  KnowledgeDocument["categoryTone"],
  { background: string; text: string }
> = {
  purple: { background: "#f3d8ff", text: "#b423f2" },
  blue: { background: "#bfdbfe", text: "#1d4ed8" },
  red: { background: "#fecaca", text: "#dc2626" },
  indigo: { background: "#4f46e5", text: "#ffffff" },
  yellow: { background: "#fef08a", text: "#a16207" },
  orange: { background: "#fed7aa", text: "#ea580c" },
  green: { background: "#bbf7d0", text: "#15803d" },
};

const statusTone: Record<KnowledgeDocument["status"], StatusBadgeTone> = {
  active: "On Track",
  inactive: "Critical",
};

function FilterSelect({ children }: { children: ReactNode }) {
  return (
    <button className="flex h-10 min-w-[150px] items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]">
      <span className="truncate">{children}</span>
      <ChevronDown width={16} height={16} className="shrink-0 text-[#1f232c]" />
    </button>
  );
}

function CategoryBadge({ document }: { document: KnowledgeDocument }) {
  const tone = categoryToneStyles[document.categoryTone];
  return (
    <span
      className="inline-flex h-6 items-center rounded-full px-2.5 text-[12px] font-medium"
      style={{ backgroundColor: tone.background, color: tone.text }}
    >
      {document.category}
    </span>
  );
}

function KnowledgeStatusBadge({ status }: { status: KnowledgeDocument["status"] }) {
  return (
    <StatusBadge tone={statusTone[status]}>
      {status === "active" ? "Active" : "Inactive"}
    </StatusBadge>
  );
}

export function KnowledgeBaseBoard() {
  const router = useRouter();
  const [selectedTab, setSelectedTab] = useState<KnowledgeTab>("documents");
  const [documentQuery, setDocumentQuery] = useState("");
  const [categoryQuery, setCategoryQuery] = useState("");
  const [uploadVerificationOpen, setUploadVerificationOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [deleteDocumentModalOpen, setDeleteDocumentModalOpen] = useState(false);
  const [deleteCategoryModalOpen, setDeleteCategoryModalOpen] = useState(false);

  const filteredDocuments = useMemo(() => {
    const q = documentQuery.trim().toLowerCase();
    return KNOWLEDGE_DOCUMENTS.filter(
      (document) =>
        !q ||
        document.title.toLowerCase().includes(q) ||
        document.description.toLowerCase().includes(q) ||
        document.category.toLowerCase().includes(q) ||
        document.tags.some((tag) => tag.toLowerCase().includes(q)),
    );
  }, [documentQuery]);

  const filteredCategories = useMemo(() => {
    const q = categoryQuery.trim().toLowerCase();
    return knowledgeCategories.filter((category) => !q || category.name.toLowerCase().includes(q));
  }, [categoryQuery]);

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "var(--font-ui)" }}>
      {selectedTab === "documents" && (
        <DocumentControls
          query={documentQuery}
          setQuery={setDocumentQuery}
          onUploadDocument={() => setUploadVerificationOpen(true)}
        />
      )}
      {selectedTab === "categories" && (
        <CategoryControls
          query={categoryQuery}
          setQuery={setCategoryQuery}
          onAddCategory={() => setCategoryModalOpen(true)}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          selectedKey={selectedTab}
          onSelectionChange={(key) => setSelectedTab(key as KnowledgeTab)}
          className="w-fit shrink-0"
        >
          <Tabs.List
            type="button-minimal"
            aria-label="Knowledge base sections"
            className="w-fit self-start"
          >
            <Tabs.Item id="documents">Documents</Tabs.Item>
            <Tabs.Item id="categories">Categories</Tabs.Item>
            <Tabs.Item id="activity">Activity Logs</Tabs.Item>
          </Tabs.List>
        </Tabs>

        {selectedTab === "documents" && <FilterSelect>All Categories</FilterSelect>}
      </div>

      {selectedTab === "documents" && (
        <DocumentsView
          documents={filteredDocuments}
          onDeleteDocument={() => setDeleteDocumentModalOpen(true)}
        />
      )}

      {selectedTab === "categories" && (
        <CategoriesView
          categories={filteredCategories}
          onEditCategory={() => setCategoryModalOpen(true)}
          onDeleteCategory={() => setDeleteCategoryModalOpen(true)}
        />
      )}

      {selectedTab === "activity" && <ActivityLogsView />}

      <UploadDocumentVerificationModal
        open={uploadVerificationOpen}
        onOpenChange={setUploadVerificationOpen}
        onVerified={() => router.push("/knowledge-base/upload")}
      />
      <CategoryModal open={categoryModalOpen} onOpenChange={setCategoryModalOpen} />
      <DeleteDocumentModal
        open={deleteDocumentModalOpen}
        onOpenChange={setDeleteDocumentModalOpen}
      />
      <DeleteCategoryModal
        open={deleteCategoryModalOpen}
        onOpenChange={setDeleteCategoryModalOpen}
      />
    </div>
  );
}

function DocumentControls({
  query,
  setQuery,
  onUploadDocument,
}: {
  query: string;
  setQuery: (query: string) => void;
  onUploadDocument: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex h-10 w-[360px] max-w-full items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
          <Search width={16} height={16} className="text-[#98a2b3]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search Document"
            className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
          />
        </div>
      </div>
      <Button iconLeading={Plus} onClick={onUploadDocument}>
        Upload Document
      </Button>
    </div>
  );
}

function UploadDocumentVerificationModal({
  open,
  onOpenChange,
  onVerified,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVerified: () => void;
}) {
  const [otp, setOtp] = useState("");
  const [secondsRemaining, setSecondsRemaining] = useState(59);
  const canVerify = otp.length === 6;

  useEffect(() => {
    if (!open) return;

    setOtp("");
    setSecondsRemaining(59);
  }, [open]);

  useEffect(() => {
    if (!open || secondsRemaining <= 0) return;

    const timer = window.setTimeout(() => {
      setSecondsRemaining((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [open, secondsRemaining]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px] rounded-2xl p-0" showCloseButton>
        <DialogPanel className="p-6" scrollFade={false}>
          <div className="grid gap-5">
            <div>
              <h2 className="text-[19px] font-semibold leading-tight text-[#101828]">
                Confirm your identity
              </h2>
              <p className="mt-2 text-[15px] font-medium leading-6 text-[#525252]">
                We&apos;ve sent a one-time password to mobile ending in **323 and <span className="font-semibold">wa....@gmail.com</span>.
              </p>
            </div>

            <OTPField
              value={otp}
              onValueChange={setOtp}
              length={6}
              size="lg"
              className="justify-between gap-2"
              aria-label="Document upload verification code"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <OTPFieldInput
                  key={index}
                  className="size-10 rounded-lg text-[16px] font-semibold sm:size-11"
                />
              ))}
            </OTPField>

            <Button
              className="h-10 w-full text-[14px]"
              disabled={!canVerify}
              onClick={() => {
                onOpenChange(false);
                onVerified();
              }}
            >
              Verify & Continue
            </Button>

            <button
              type="button"
              disabled={secondsRemaining > 0}
              className="w-fit text-[14px] font-medium text-[#667085] underline underline-offset-2 transition duration-100 ease-linear hover:text-[#344054] disabled:cursor-not-allowed disabled:text-[#98a2b3]"
              onClick={() => setSecondsRemaining(59)}
            >
              {secondsRemaining > 0
                ? `Resend OTP in ${secondsRemaining} (s)`
                : "Resend OTP"}
            </button>
          </div>
        </DialogPanel>
      </DialogContent>
    </Dialog>
  );
}

function CategoryModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [categoryName, setCategoryName] = useState("");
  const [colorLabel, setColorLabel] = useState("#3b82f6");

  useEffect(() => {
    if (!open) return;

    setCategoryName("");
    setColorLabel("#3b82f6");
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px] rounded-2xl p-0" showCloseButton>
        <DialogPanel className="p-6" scrollFade={false}>
          <div className="grid gap-5">
            <h2 className="text-[19px] font-semibold leading-tight text-[#101828]">Add Category</h2>

            <div className="grid gap-5">
              <label className="grid gap-2">
                <span className="text-[14px] font-semibold text-[#667085]">
                  Category Name<span className="text-[#d92d20]">*</span>
                </span>
                <input
                  value={categoryName}
                  onChange={(event) => setCategoryName(event.target.value)}
                  placeholder="eg, Policies"
                  className="h-10 rounded-lg bg-white px-3 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-[14px] font-semibold text-[#667085]">
                  Color Label<span className="text-[#d92d20]">*</span>
                </span>
                <div className="flex h-10 items-center gap-3 rounded-lg bg-white px-3 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus-within:ring-2 focus-within:ring-brand">
                  <span
                    className="h-7 w-14 shrink-0 rounded-md"
                    style={{ backgroundColor: colorLabel }}
                    aria-hidden="true"
                  />
                  <input
                    value={colorLabel}
                    onChange={(event) => setColorLabel(event.target.value)}
                    aria-label="Color label"
                    className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold text-[#101828] outline-none"
                  />
                </div>
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <DialogClose render={<Button color="secondary" className="h-10 text-[14px]">Cancel</Button>} />
              <Button className="h-10 text-[14px]" onClick={() => onOpenChange(false)}>Add Category</Button>
            </div>
          </div>
        </DialogPanel>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDocumentModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px] rounded-2xl p-0" showCloseButton>
        <DialogPanel className="p-6" scrollFade={false}>
          <div className="grid gap-5">
            <span className="grid size-12 place-items-center rounded-xl border border-[#d0d5dd] bg-white text-[#e11d25] shadow-[0_1px_2px_rgba(16,24,40,0.08)]">
              <TrashIcon />
            </span>

            <div>
              <h2 className="text-[19px] font-semibold leading-tight text-[#101828]">Delete Document</h2>
              <p className="mt-2 text-[15px] font-medium leading-6 text-[#525252]">
                Are you sure you want to delete this document? This action cannot be undone
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <DialogClose render={<Button color="secondary" className="h-10 text-[14px]">Cancel</Button>} />
              <Button
                className="h-10 bg-[#e11d25] text-[14px] shadow-[inset_0_0_0_1px_rgba(127,29,29,0.35)] hover:brightness-95"
                onClick={() => onOpenChange(false)}
              >
                Delete
              </Button>
            </div>
          </div>
        </DialogPanel>
      </DialogContent>
    </Dialog>
  );
}

function DeleteCategoryModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px] rounded-2xl p-0" showCloseButton>
        <DialogPanel className="p-6" scrollFade={false}>
          <div className="grid gap-5">
            <span className="grid size-12 place-items-center rounded-xl border border-[#d0d5dd] bg-white text-[#e11d25] shadow-[0_1px_2px_rgba(16,24,40,0.08)]">
              <TrashIcon />
            </span>

            <div>
              <h2 className="text-[19px] font-semibold leading-tight text-[#101828]">Delete Category</h2>
              <p className="mt-2 text-[15px] font-medium leading-6 text-[#525252]">
                Are you sure you want to delete this category? This action cannot be undone
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <DialogClose render={<Button color="secondary" className="h-10 text-[14px]">Cancel</Button>} />
              <Button
                className="h-10 bg-[#e11d25] text-[14px] shadow-[inset_0_0_0_1px_rgba(127,29,29,0.35)] hover:brightness-95"
                onClick={() => onOpenChange(false)}
              >
                Delete
              </Button>
            </div>
          </div>
        </DialogPanel>
      </DialogContent>
    </Dialog>
  );
}

function TrashIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 6h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 6V4.8C8 3.8 8.8 3 9.8 3h4.4C15.2 3 16 3.8 16 4.8V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M19 6 18.2 19.1A2 2 0 0 1 16.2 21H7.8A2 2 0 0 1 5.8 19.1L5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M10 11v5M14 11v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function DocumentsView({
  documents,
  onDeleteDocument,
}: {
  documents: KnowledgeDocument[];
  onDeleteDocument: () => void;
}) {
  return (
    <>
      <div className="overflow-x-auto">
        <div className="min-w-[1120px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {columns.map((label) => (
              <HeaderCell key={label}>
                <span>{label}</span>
                <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
              </HeaderCell>
            ))}
          </div>

          <div className="rounded-xl">
            {documents.length === 0 ? (
              <div className="flex min-h-[140px] items-center justify-center text-[14px] font-medium text-[#667085]">
                No documents match your search.
              </div>
            ) : (
              documents.map((document, index) => {
                const documentIndex = KNOWLEDGE_DOCUMENTS.indexOf(document);

                return (
                <div
                  key={`${document.title}-${document.category}-${index}`}
                  className={`grid w-full ${COLS} items-center ${
                    index !== documents.length - 1 ? "border-b border-[#d5dde2]" : ""
                  }`}
                >
                <Cell>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-[#22292f]">
                      {document.title}
                    </p>
                    <p className="truncate text-[12px] font-medium text-[#54708a]">
                      {document.description}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {document.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex h-6 items-center rounded-full bg-[#edf2f7] px-2.5 text-[12px] font-semibold text-[#5f788d]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Cell>
                <Cell>
                  <CategoryBadge document={document} />
                </Cell>
                <Cell>{document.language}</Cell>
                <Cell>{document.version}</Cell>
                <Cell>
                  <KnowledgeStatusBadge status={document.status} />
                </Cell>
                <Cell>
                  <TableActionsMenu
                    label={document.title}
                    viewHref={`/knowledge-base/documents/${documentIndex}`}
                    onDelete={onDeleteDocument}
                  />
                </Cell>
              </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <TablePagination total={documents.length} itemLabel="documents" />
    </>
  );
}

function CategoryControls({
  query,
  setQuery,
  onAddCategory,
}: {
  query: string;
  setQuery: (query: string) => void;
  onAddCategory: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex h-10 w-[360px] max-w-full items-center gap-2 rounded-lg bg-white px-3 py-2 shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
        <Search width={16} height={16} className="text-[#98a2b3]" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search category name"
          className="min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:font-semibold placeholder:text-[#98a2b3]"
        />
      </div>
      <Button iconLeading={Plus} onClick={onAddCategory}>
        Add Category
      </Button>
    </div>
  );
}

function CategoriesView({
  categories,
  onEditCategory,
  onDeleteCategory,
}: {
  categories: typeof knowledgeCategories;
  onEditCategory: () => void;
  onDeleteCategory: () => void;
}) {
  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categories.length === 0 ? (
          <div className="col-span-full flex min-h-[160px] items-center justify-center rounded-xl border border-[#eaecf0] bg-white text-[14px] font-medium text-[#667085]">
            No categories match your search.
          </div>
        ) : (
          categories.map((category) => (
            <article
              key={category.name}
              className="group flex min-h-[116px] items-start justify-between gap-4 rounded-xl border border-[#eaecf0] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition duration-100 ease-linear hover:border-[#d0d5dd] hover:shadow-[0_4px_12px_rgba(16,24,40,0.06)]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <span
                    className="size-3.5 shrink-0 rounded"
                    style={{ backgroundColor: category.color }}
                    aria-hidden="true"
                  />
                  <h2 className="truncate text-[16px] font-semibold text-[#101828]">
                    {category.name}
                  </h2>
                </div>
                <p className="mt-4 flex items-center gap-2 text-[14px] font-semibold text-[#7890a5]">
                  <Book width={16} height={16} className="shrink-0" />
                  {category.documents} {category.documents === 1 ? "document" : "documents"}
                </p>
              </div>

              <TableActionsMenu
                label={category.name}
                onEdit={onEditCategory}
                onDelete={onDeleteCategory}
              />
            </article>
          ))
        )}
      </div>
    </>
  );
}

function ActivityLogsView() {
  return (
    <>
      <div className="overflow-x-auto">
        <div className="min-w-[980px]">
          <div className={`grid w-full ${ACTIVITY_COLS} items-center rounded-lg bg-[#eceff2]`}>
            {activityColumns.map((label) => (
              <HeaderCell key={label}>
                <span>{label}</span>
                <ChevronsUpDown width={16} height={16} className="text-[#859bab]" />
              </HeaderCell>
            ))}
          </div>

          <div className="rounded-xl">
            {activityLogs.map((log, index) => (
              <div
                key={`${log.timestamp}-${log.document}`}
                className={`grid w-full ${ACTIVITY_COLS} items-center ${
                  index !== activityLogs.length - 1 ? "border-b border-[#d5dde2]" : ""
                }`}
              >
                <ActivityCell>
                  <span className="whitespace-nowrap">{log.timestamp}</span>
                </ActivityCell>
                <ActivityCell>
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e9d5ff] text-[12px] font-semibold text-[#7e22ce]">
                      {log.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-[#22292f]">
                        {log.user}
                      </p>
                      <p className="truncate text-[13px] font-medium text-[#54708a]">
                        {log.email}
                      </p>
                    </div>
                  </div>
                </ActivityCell>
                <ActivityCell>
                  <ActivityActionBadge action={log.action} />
                </ActivityCell>
                <ActivityCell>
                  <button className="flex h-9 max-w-[260px] items-center justify-between gap-3 rounded-lg bg-white px-3 text-[14px] font-semibold text-[#7890a5] shadow-[0_1px_2px_rgba(16,24,40,0.04)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] hover:text-[#344054]">
                    <span className="flex min-w-0 items-center gap-2">
                      <DocumentIcon className="size-4 shrink-0 text-[#7890a5]" />
                      <span className="truncate">{log.document}</span>
                    </span>
                    <DownloadIcon className="size-4 shrink-0 text-[#22292f]" />
                  </button>
                </ActivityCell>
              </div>
            ))}
          </div>
        </div>
      </div>

      <TablePagination total={activityLogs.length} itemLabel="activity logs" />
    </>
  );
}

function ActivityActionBadge({ action }: { action: ActivityAction }) {
  const style = activityActionStyles[action];
  return (
    <span
      className="inline-flex h-6 items-center rounded-full px-2.5 text-[12px] font-semibold"
      style={{ backgroundColor: style.background, color: style.text }}
    >
      {style.label}
    </span>
  );
}

function DocumentIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v5h5" />
      <path d="M9 13h6M9 17h6M9 9h1" />
    </svg>
  );
}

function DownloadIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}

function HeaderCell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-9 min-w-0 items-center gap-1 px-3 text-[14px] font-medium whitespace-nowrap text-[#22292f]">
      {children}
    </div>
  );
}

function Cell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[68px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f]">
      {children}
    </div>
  );
}

function ActivityCell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[64px] min-w-0 items-center px-3 py-3 text-[14px] font-medium text-[#22292f]">
      {children}
    </div>
  );
}
