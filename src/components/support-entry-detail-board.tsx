"use client";

import { useRouter } from "next/navigation";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { Button } from "@/components/base/button";
import { DetailPageActions } from "@/components/detail-page-actions";
import { StatusBadge } from "@/components/status-badge";
import type { HelpContact } from "@/data";
import { markDeleted } from "@/lib/deleted-records";

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[13px] font-semibold text-[#7890a5]">{label}</dt>
      <dd className="mt-1 break-words text-[14px] font-semibold text-[#22292f]">{value}</dd>
    </div>
  );
}

function getActivity(entry: HelpContact): ActivityLogEntry[] {
  return [
    {
      actor: "Yousri Bouhamed",
      action: "updated the support entry details",
      timestamp: `${entry.lastModified} · 2:30 PM`,
      category: "contact",
    },
    {
      actor: "Ayax",
      action: `confirmed the ${entry.tag.toLowerCase()} channel is active`,
      timestamp: `${entry.lastModified} · 1:45 PM`,
      category: "update",
    },
    {
      actor: "Christina",
      action: "reviewed the customer-facing support information",
      timestamp: `${entry.lastModified} · 11:10 AM`,
      category: "assignment",
    },
  ];
}

function getChannelLabel(type: HelpContact["type"]) {
  if (type === "phone") return "Call number";
  if (type === "website") return "Open website";
  return "Send email";
}

export function SupportEntryDetailBoard({
  entry,
  contactIndex,
}: {
  entry: HelpContact;
  contactIndex: number;
}) {
  const router = useRouter();

  const openChannel = () => {
    if (entry.type === "email") {
      window.location.href = `mailto:${entry.value}`;
      return;
    }

    if (entry.type === "phone") {
      window.location.href = `tel:${entry.value.replace(/[^+\d]/g, "")}`;
      return;
    }

    window.open(entry.value, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-col gap-4 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[20px] font-semibold text-brand">{entry.title}</h1>
              <StatusBadge tone="On Track">{entry.status}</StatusBadge>
              <span className="inline-flex h-7 items-center rounded-md border border-[#d0d5dd] px-2.5 text-[13px] font-semibold text-[#344054]">
                {entry.tag}
              </span>
            </div>
            <p className="mt-2 text-[14px] font-medium leading-6 text-[#667085]">
              Customer-facing contact information available through the Fly+ Help Center.
            </p>
          </div>
          <DetailPageActions
            onEdit={() => router.push(`/help-center/contact/${contactIndex}/edit`)}
            editLabel="Edit Entry"
            deleteTitle="Contact Entry"
            deleteLabel={entry.title}
            onDeleted={() => {
              markDeleted("contact", contactIndex);
              router.push("/help-center");
            }}
          />
        </div>

        <dl className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Channel type" value={entry.type === "website" ? "Website" : entry.tag} />
          <Detail label="Display label" value={entry.tag} />
          <Detail label="Created" value={entry.created} />
          <Detail label="Last modified" value={entry.lastModified} />
        </dl>
      </section>

      <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[16px] font-semibold text-brand">Contact Details</h2>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#d0d5dd] p-4">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#7890a5]">Published value</p>
            <p className="mt-1 break-all text-[15px] font-semibold text-[#22292f]">{entry.value}</p>
          </div>
          <Button color="secondary" onClick={openChannel}>
            {getChannelLabel(entry.type)}
          </Button>
        </div>
      </section>

      <ActivityLog entries={getActivity(entry)} />
    </div>
  );
}
