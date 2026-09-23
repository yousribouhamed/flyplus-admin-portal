"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { Button } from "@/components/base/button";
import { DetailPageActions } from "@/components/detail-page-actions";
import { StatusBadge } from "@/components/status-badge";
import type { HelpPolicy } from "@/data";
import { markDeleted } from "@/lib/deleted-records";

function getPolicyActivity(policy: HelpPolicy): ActivityLogEntry[] {
  return [
    {
      actor: "Yousri Bouhamed",
      action: `published ${policy.version} of this policy`,
      timestamp: `${policy.lastModified} · 2:30 PM`,
      category: "update",
    },
    {
      actor: "Ayax",
      action: "updated the effective date and policy content",
      timestamp: `${policy.lastModified} · 1:45 PM`,
      category: "update",
    },
    {
      actor: "Christina",
      action: "completed the policy review",
      timestamp: `${policy.lastModified} · 11:10 AM`,
      category: "assignment",
    },
  ];
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] font-semibold text-[#7890a5]">{label}</dt>
      <dd className="mt-1 text-[14px] font-semibold text-[#22292f]">{children}</dd>
    </div>
  );
}

export function PolicyDetailBoard({
  policy,
  policyIndex,
}: {
  policy: HelpPolicy;
  policyIndex: number;
}) {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-4 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[20px] font-semibold text-brand">{policy.title}</h1>
              <StatusBadge tone="On Track">{policy.status}</StatusBadge>
              <span className="inline-flex h-7 items-center rounded-md border border-[#d0d5dd] px-2.5 text-[13px] font-semibold text-[#344054]">
                {policy.version}
              </span>
            </div>
            <p className="mt-2 max-w-[920px] text-[14px] font-medium leading-6 text-[#667085]">
              {policy.description}
            </p>
          </div>
          <DetailPageActions
            onEdit={() => router.push(`/help-center/policies/${policyIndex}/edit`)}
            editLabel="Edit Policy"
            deleteTitle="Policy"
            deleteLabel={policy.title}
            onDeleted={() => {
              markDeleted("policy", policyIndex);
              router.push("/help-center");
            }}
          />
        </div>

        <dl className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Detail label="Effective date">{policy.effective}</Detail>
          <Detail label="Created">{policy.created}</Detail>
          <Detail label="Last modified">{policy.lastModified}</Detail>
        </dl>
      </section>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[16px] font-semibold text-brand">Policy Content</h2>
        <div className="mt-5 max-w-[980px] divide-y divide-[#eaecf0]">
          {policy.sections.map((section) => (
            <article key={section.title} className="py-5 first:pt-0 last:pb-0">
              <h3 className="text-[15px] font-semibold text-[#22292f]">{section.title}</h3>
              <p className="mt-2 text-[14px] font-medium leading-7 text-[#475467]">
                {section.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div id="policy-logs" className="scroll-mt-5">
        <ActivityLog entries={getPolicyActivity(policy)} title="Revision History" />
      </div>
    </div>
  );
}
