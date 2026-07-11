"use client";

import { useEffect, useState, type ReactNode } from "react";

type ConnectionState = "live" | "reconnecting" | "offline" | "paused";

const connectionCopy: Record<ConnectionState, { label: string; className: string }> = {
  live: { label: "Live", className: "bg-[#ecfdf3] text-[#027a48]" },
  reconnecting: { label: "Reconnecting", className: "bg-[#fffaeb] text-[#b54708]" },
  offline: { label: "Offline", className: "bg-[#fef3f2] text-[#b42318]" },
  paused: { label: "Final", className: "bg-[#f2f4f7] text-[#475467]" },
};

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function LiveUpdateStatus({
  label,
  connection = "live",
  className = "",
}: {
  label?: string;
  connection?: ConnectionState;
  className?: string;
}) {
  const [updatedAt, setUpdatedAt] = useState("");
  const state = connectionCopy[connection];

  useEffect(() => {
    const update = () => setUpdatedAt(formatTime(new Date()));
    update();
    const timer = window.setInterval(update, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      className={`inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-[13px] font-semibold text-[#344054] ${className}`}
    >
      <span className={`inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[12px] ${state.className}`}>
        <span className="size-1.5 rounded-full bg-current" />
        {state.label}
      </span>
      <span className="hidden items-center gap-1 text-[#667085] md:inline-flex">
        {label ? `${label} · ` : ""}
        {connection === "paused" ? "Final update" : `Last updated ${updatedAt || "--:--"}`}
      </span>
    </div>
  );
}

export function RecentUpdateMark({ label = "Synced just now" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#166534]">
      <span className="size-1.5 rounded-full bg-[#22c55e]" />
      {label}
    </span>
  );
}

export function UpdatedValue({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-md bg-[#eff8ff] px-1.5 py-0.5 text-[#175cd3] ring-1 ring-[#bfdbfe] ring-inset">
      {children}
    </span>
  );
}

export const recentlyUpdatedRowClass = "bg-[#f8fbff] shadow-[inset_2px_0_0_#1570ef]";
