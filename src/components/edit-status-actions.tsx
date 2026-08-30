"use client";

import { EditDeleteAction } from "@/components/edit-delete-action";

export type ToggleStatus = "active" | "inactive";

/** Active / Inactive segmented toggle used across every edit flow. */
export function StatusToggle<T extends string>({
  value,
  onChange,
  label,
  options = ["active", "inactive"] as unknown as readonly T[],
}: {
  value: T;
  onChange: (value: T) => void;
  label: string;
  options?: readonly T[];
}) {
  return (
    <div className="inline-flex rounded-lg bg-[#f2f4f7] p-0.5" aria-label={label}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`rounded-md px-3 py-1.5 text-[13px] font-semibold capitalize transition duration-100 ease-linear ${
            value === option ? "bg-white text-[#22292f] shadow-sm" : "text-[#667085]"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

/**
 * Status toggle + Delete, right-aligned. Belongs in the FIRST card's header on
 * every edit screen — the page header keeps only Cancel / Save Changes.
 */
export function EditStatusActions<T extends string>({
  status,
  onStatusChange,
  statusLabel,
  deleteTitle,
  deleteLabel,
  onDeleted,
}: {
  status: T;
  onStatusChange: (value: T) => void;
  statusLabel: string;
  deleteTitle: string;
  deleteLabel: string;
  onDeleted: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusToggle value={status} onChange={onStatusChange} label={statusLabel} />
      <EditDeleteAction title={deleteTitle} label={deleteLabel} onDeleted={onDeleted} />
    </div>
  );
}
