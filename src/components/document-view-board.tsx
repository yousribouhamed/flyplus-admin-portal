"use client";

import { DetailPageActions } from "@/components/detail-page-actions";

import { useRouter } from "next/navigation";
import { Download, FileText, MoreVertical } from "@/icons";
import type { KnowledgeDocument } from "@/data";
import { markDeleted } from "@/lib/deleted-records";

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

const activityRows = [
  {
    user: "Ayax Gori",
    action: "Updated",
    document: "Login UI Design Task.pdf",
    time: "3 min ago",
    initials: "AG",
    tone: "purple",
  },
  {
    user: "Alexa Rym",
    action: "Deactivate",
    document: "video-script.pdf",
    time: "5 min ago",
    initials: "AR",
    tone: "red",
  },
  {
    user: "Rami Rais",
    action: "uploaded",
    document: "video-script.pdf",
    attachment: "video-script.pdf",
    time: "12 min ago",
    initials: "RR",
    tone: "orange",
  },
  {
    user: "Alexa Rym",
    action: "Updated",
    document: "Login UI Design Task.pdf",
    time: "19 min ago",
    initials: "AR",
    tone: "rose",
  },
  {
    user: "Rami Rais",
    action: "uploaded",
    document: "video-script.pdf",
    attachment: "video-script.pdf",
    time: "12 Jul, 2025 28 min ago",
    initials: "RR",
    tone: "orange",
  },
];

const avatarTone: Record<string, string> = {
  purple: "bg-[#e9d5ff] text-[#7e22ce]",
  red: "bg-[#fecaca] text-[#991b1b]",
  orange: "bg-[#fed7aa] text-[#9a3412]",
  rose: "bg-[#ffe4e6] text-[#be123c]",
};

function PrimaryButton({ children, onClick }: { children: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-brand px-4 text-[14px] font-semibold text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition duration-100 ease-linear hover:brightness-95"
    >
      {children}
    </button>
  );
}

function FileAttachment({ name }: { name: string }) {
  return (
    <button
      type="button"
      className="mt-2 inline-flex h-9 max-w-[260px] items-center justify-between gap-4 rounded-lg bg-white px-3 text-[14px] font-semibold text-[#7890a5] shadow-[0_1px_2px_rgba(16,24,40,0.04)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] hover:text-[#344054]"
    >
      <span className="flex min-w-0 items-center gap-2">
        <FileText width={16} height={16} className="shrink-0" />
        <span className="truncate">{name}</span>
      </span>
      <Download width={16} height={16} className="shrink-0 text-[#22292f]" />
    </button>
  );
}

export function DocumentViewBoard({
  document,
  documentIndex,
}: {
  document: KnowledgeDocument;
  documentIndex: number;
}) {
  const router = useRouter();
  const tone = categoryToneStyles[document.categoryTone];

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold leading-tight text-brand">{document.title}</h1>
            <p className="mt-2 text-[14px] font-semibold text-[#7890a5]">{document.description}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3 text-[14px]">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#7890a5]">Category:</span>
                <span
                  className="inline-flex h-6 items-center rounded-full px-2.5 text-[12px] font-semibold"
                  style={{ backgroundColor: tone.background, color: tone.text }}
                >
                  {document.category}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[#7890a5]">Version:</span>
                <span className="font-semibold text-[#101828]">
                  {document.version === "v3" ? "v2" : document.version}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[#7890a5]">Size:</span>
                <span className="font-semibold text-[#101828]">8 Mb</span>
              </div>
            </div>
          </div>

          <DetailPageActions
            onEdit={() => router.push(`/knowledge-base/documents/${documentIndex}/edit`)}
            editLabel="Edit Document"
            deleteTitle="Document"
            deleteLabel={document.title}
            onDeleted={() => {
              markDeleted("document", documentIndex);
              router.push("/knowledge-base");
            }}
          />
        </div>

        <div className="mt-8 grid min-h-[520px] place-items-center rounded-lg border border-dashed border-[#cfd8e3] bg-[#fbfcfd] text-[14px] font-semibold text-[#7890a5]">
          PDF Viewer
        </div>

        <div className="mt-5 grid gap-4">
          {activityRows.map((row, index) => (
            <div key={`${row.user}-${row.time}-${index}`} className="flex items-start gap-3">
              <div
                className={`grid size-9 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${
                  avatarTone[row.tone]
                }`}
              >
                {row.initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-[#22292f]">
                  {row.user} <span className="text-[#7890a5]">{row.action}</span> {row.document}
                </p>
                {row.attachment && <FileAttachment name={row.attachment} />}
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-3 text-[14px] font-semibold text-[#7890a5]">
                <span>{row.time}</span>
                <button
                  type="button"
                  aria-label={`Actions for ${row.document}`}
                  className="grid size-8 place-items-center rounded-md transition duration-100 ease-linear hover:bg-black/[0.03]"
                >
                  <MoreVertical width={18} height={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
