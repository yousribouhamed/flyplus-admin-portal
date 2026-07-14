import type { SVGProps } from "react";
import { cn } from "@/lib/utils";
import { Mail, Pin, Plane, Users } from "@/icons";

export type ActivityLogCategory =
  | "update"
  | "assignment"
  | "location"
  | "contact"
  | "flight"
  | "shipment";

export interface ActivityLogEntry {
  /** Who made the change, e.g. "Yousri Bouhamed" */
  actor: string;
  /** What they did, e.g. "updated the desk details" */
  action: string;
  /** Display timestamp, e.g. "Feb 23, 2026 · 2:30 PM" */
  timestamp: string;
  /** Controls the icon shown for this entry. Defaults to "update". */
  category?: ActivityLogCategory;
}

function PencilIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4 20h4L18.5 9.5a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0L4 16v4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M13.5 6.5 17.5 10.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function PhoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4 5c0-.6.4-1 1-1h2.3c.5 0 .9.3 1 .8l.8 3c.1.4 0 .8-.3 1.1L7.5 10.5a12 12 0 0 0 6 6l1.6-1.6c.3-.3.7-.4 1.1-.3l3 .8c.5.1.8.5.8 1V19c0 .6-.4 1-1 1A15 15 0 0 1 4 5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CategoryIcon({ category }: { category: ActivityLogCategory }) {
  const props = { width: 14, height: 14 };
  switch (category) {
    case "assignment":
      return <Users {...props} />;
    case "location":
      return <Pin {...props} />;
    case "contact":
      return <PhoneIcon {...props} />;
    case "flight":
      return <Plane {...props} />;
    case "shipment":
      return <Mail {...props} />;
    case "update":
    default:
      return <PencilIcon {...props} />;
  }
}

export function ActivityLog({
  title = "Logs",
  entries,
  emptyMessage = "No activity recorded yet.",
  className = "",
}: {
  title?: string;
  entries: ActivityLogEntry[];
  emptyMessage?: string;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-[#d5dde2] bg-white p-4", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[16px] font-semibold text-brand">{title}</h2>
        {entries.length > 0 && (
          <span className="rounded-full bg-[#f2f4f7] px-2.5 py-1 text-[12px] font-semibold text-[#667085]">
            {entries.length} update{entries.length === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="mt-4 text-[13px] font-medium text-[#98a2b3]">{emptyMessage}</p>
      ) : (
        <ol className="mt-4 flex flex-col">
          {entries.map((entry, index) => (
            <li key={index} className="relative flex gap-3 pb-5 last:pb-0">
              {index !== entries.length - 1 && (
                <span
                  className="absolute left-[15px] top-8 bottom-0 w-px bg-[#dbeafe]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full bg-[#e0ecff] text-brand ring-4 ring-white">
                <CategoryIcon category={entry.category ?? "update"} />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-[13px] leading-5 font-medium text-[#344054]">
                  <span className="font-semibold text-[#101828]">{entry.actor}</span>{" "}
                  {entry.action}
                </p>
                <p className="mt-1 text-[12px] font-medium text-[#98a2b3]">{entry.timestamp}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
