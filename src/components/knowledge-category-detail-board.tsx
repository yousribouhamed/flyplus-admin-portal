"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { DetailPageActions } from "@/components/detail-page-actions";
import { StatusBadge } from "@/components/status-badge";
import { TableActionsMenu } from "@/components/table-actions-menu";
import { TablePagination } from "@/components/table-pagination";
import { KNOWLEDGE_DOCUMENTS, type KnowledgeDocument } from "@/data";
import type { KnowledgeCategory } from "@/components/knowledge-category-data";
import { Book, ChevronsUpDown } from "@/icons";
import { markDeleted } from "@/lib/deleted-records";

const COLUMNS = "grid-cols-[minmax(320px,1.8fr)_minmax(110px,0.5fr)_minmax(100px,0.45fr)_minmax(120px,0.55fr)_72px]";

export function KnowledgeCategoryDetailBoard({
  category,
  documents,
}: {
  category: KnowledgeCategory;
  documents: KnowledgeDocument[];
}) {
  const router = useRouter();

  return (
    <div className="grid gap-5 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-lg border border-[#eaecf0] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <span className="size-4 shrink-0 rounded" style={{ backgroundColor: category.color }} aria-hidden="true" />
              <h1 className="text-[20px] font-semibold text-[#101828]">{category.name}</h1>
            </div>
            <p className="mt-2 max-w-[720px] text-[14px] font-medium text-[#667085]">{category.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#344054]">
                <Book width={16} height={16} aria-hidden="true" />
                {category.documents} {category.documents === 1 ? "document" : "documents"}
              </span>
              <StatusBadge tone="On Track">Active</StatusBadge>
            </div>
          </div>
          <DetailPageActions
            onEdit={() => router.push(`/knowledge-base/categories/${category.slug}/edit`)}
            editLabel="Edit Category"
            deleteTitle="Category"
            deleteLabel={category.name}
            onDeleted={() => {
              markDeleted("category", category.slug);
              router.push("/knowledge-base");
            }}
          />
        </div>
      </section>

      <section className="rounded-lg border border-[#eaecf0] bg-white p-5">
        <div className="mb-4">
          <h2 className="text-[18px] font-semibold text-[#101828]">Documents</h2>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">Documents currently assigned to this category.</p>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            <div className={`grid ${COLUMNS} items-center rounded-lg bg-[#f2f4f7]`}>
              {["Document", "Language", "Version", "Status", "Actions"].map((label) => (
                <div key={label} className="flex min-h-11 items-center gap-2 px-4 text-[13px] font-semibold text-[#475467]">
                  <span>{label}</span>
                  {label !== "Actions" && <ChevronsUpDown width={15} height={15} className="text-[#98a2b3]" />}
                </div>
              ))}
            </div>
            <div>
              {documents.length === 0 ? (
                <div className="grid min-h-[132px] place-items-center text-[14px] font-medium text-[#667085]">
                  No documents are assigned to this category yet.
                </div>
              ) : documents.map((document, index) => {
                const documentIndex = KNOWLEDGE_DOCUMENTS.indexOf(document);

                return (
                <div key={`${document.title}-${index}`} className={`grid ${COLUMNS} items-center ${index !== documents.length - 1 ? "border-b border-border" : ""}`}>
                  <div className="min-w-0 px-4 py-3">
                    <p className="truncate text-[14px] font-semibold text-[#101828]">{document.title}</p>
                    <p className="truncate text-[12px] font-medium text-[#667085]">{document.description}</p>
                  </div>
                  <div className="px-4 py-3 text-[14px] font-medium text-[#344054]">{document.language}</div>
                  <div className="px-4 py-3 text-[14px] font-medium text-[#344054]">{document.version}</div>
                  <div className="px-4 py-3"><StatusBadge tone={document.status === "active" ? "On Track" : "Critical"}>{document.status === "active" ? "Active" : "Inactive"}</StatusBadge></div>
                  <div className="px-4 py-3"><TableActionsMenu label={document.title} viewHref={`/knowledge-base/documents/${documentIndex}`} hideView={false} /></div>
                </div>
                );
              })}
            </div>
          </div>
        </div>
        <TablePagination total={documents.length} itemLabel="documents" />
      </section>
    </div>
  );
}
