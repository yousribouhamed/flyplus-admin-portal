"use client";

import { useRouter } from "next/navigation";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { Button } from "@/components/base/button";
import { DetailPageActions } from "@/components/detail-page-actions";
import { Download, FileText } from "@/icons";
import type { HelpArticle } from "@/data";
import { markDeleted } from "@/lib/deleted-records";

const articleActivity: ActivityLogEntry[] = [
  {
    actor: "Yousri Bouhamed",
    action: "updated the article content",
    timestamp: "May 18, 2026 · 2:30 PM",
    category: "update",
  },
  {
    actor: "Ayax",
    action: "published the latest article version",
    timestamp: "May 18, 2026 · 1:45 PM",
    category: "update",
  },
  {
    actor: "Christina",
    action: "reviewed the attached PDF documents",
    timestamp: "May 17, 2026 · 4:10 PM",
    category: "shipment",
  },
];

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[13px] font-semibold text-[#7890a5]">{label}</dt>
      <dd className="mt-1 text-[14px] font-semibold text-[#22292f]">{value}</dd>
    </div>
  );
}

export function ArticleDetailBoard({
  article,
  articleIndex,
}: {
  article: HelpArticle;
  articleIndex: number;
}) {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-4 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold text-brand">{article.title}</h1>
            <p className="mt-2 max-w-[920px] text-[14px] font-medium leading-6 text-[#667085]">
              {article.description}
            </p>
          </div>
          <DetailPageActions
            onEdit={() => router.push(`/help-center/articles/${articleIndex}/edit`)}
            editLabel="Edit Article"
            deleteTitle="Article"
            deleteLabel={article.title}
            onDeleted={() => {
              markDeleted("article", articleIndex);
              router.push("/help-center");
            }}
          />
        </div>

        <dl className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Category" value={article.category} />
          <Detail label="Status" value={article.status} />
          <Detail label="Last updated" value={article.updated} />
          <Detail
            label="PDF attachments"
            value={`${article.attachments.length} file${article.attachments.length === 1 ? "" : "s"}`}
          />
        </dl>
      </section>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[16px] font-semibold text-brand">Article Content</h2>
        <p className="mt-4 max-w-[980px] text-[14px] font-medium leading-7 text-[#344054]">
          {article.content}
        </p>
      </section>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[16px] font-semibold text-brand">PDF Attachments</h2>
        {article.attachments.length > 0 ? (
          <div className="mt-4 overflow-hidden rounded-lg border border-[#d0d5dd]">
            {article.attachments.map((attachment, index) => (
              <div
                key={attachment.name}
                className={`flex flex-wrap items-center justify-between gap-3 p-3 ${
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
                    <p className="mt-0.5 text-[13px] font-medium text-[#667085]">
                      {attachment.size} · {attachment.isActive ? "Active" : "Inactive"}
                    </p>
                  </div>
                </div>
                <Button color="secondary" iconLeading={Download}>
                  Download
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-[14px] font-medium text-[#667085]">
            No PDF documents are attached to this article.
          </p>
        )}
      </section>

      <ActivityLog entries={articleActivity} />
    </div>
  );
}
