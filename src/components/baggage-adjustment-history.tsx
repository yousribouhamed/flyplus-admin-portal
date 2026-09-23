"use client";

import type { ReactNode } from "react";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import type { BaggageAdjustment, BaggageAdjustmentActor } from "@/data";

const actorTone: Record<BaggageAdjustmentActor, StatusBadgeTone> = {
  Customer: "Scheduled",
  Driver: "In Pickup",
  Admin: "Pending",
};

function Delta({ value, isOriginal }: { value: number; isOriginal: boolean }) {
  if (isOriginal) return <span className="text-[14px] font-semibold text-[#101828]">—</span>;

  return (
    <span
      className={`text-[14px] font-semibold ${value > 0 ? "text-[#027a48]" : "text-[#b42318]"}`}
    >
      {value > 0 ? `+${value}` : value}
    </span>
  );
}

function Stat({ label, value, tone = "default" }: { label: string; value: ReactNode; tone?: "default" | "brand" }) {
  return (
    <div className="rounded-lg border border-[#eaecf0] bg-[#f9fafb] px-3 py-2.5">
      <p className="text-[12px] font-medium text-[#7890a5]">{label}</p>
      <p className={`mt-0.5 text-[18px] font-semibold ${tone === "brand" ? "text-brand" : "text-[#101828]"}`}>
        {value}
      </p>
    </div>
  );
}

const COLS =
  "grid-cols-[minmax(150px,1.1fr)_minmax(70px,0.4fr)_minmax(150px,0.9fr)_minmax(180px,1.2fr)_minmax(120px,0.7fr)_minmax(120px,0.7fr)]";

/**
 * §6 of the Bag Quantity Management brief — the complete baggage ledger.
 *
 * The originally booked quantity is shown as its own row and is never
 * overwritten; the final quantity is the sum of the deltas on top of it, so
 * the history always reconciles to what was actually collected.
 */
export function BaggageAdjustmentHistory({
  originallyBooked,
  adjustments,
}: {
  originallyBooked: number;
  adjustments: BaggageAdjustment[];
}) {
  const finalQuantity = adjustments.reduce((total, entry) => total + entry.delta, originallyBooked);
  const netChange = finalQuantity - originallyBooked;

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Originally booked" value={originallyBooked} />
        <Stat
          label="Net change"
          value={netChange === 0 ? "No change" : netChange > 0 ? `+${netChange}` : netChange}
        />
        <Stat label="Final bags collected" value={finalQuantity} tone="brand" />
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[900px]">
          <div className={`grid w-full ${COLS} items-center rounded-lg bg-[#eceff2]`}>
            {["Adjustment", "Change", "Adjusted by", "Reason", "Extra payment", "Passenger OTP"].map((label) => (
              <div
                key={label}
                className="flex h-9 min-w-0 items-center px-3 text-[13px] font-semibold whitespace-nowrap text-[#344054]"
              >
                {label}
              </div>
            ))}
          </div>

          <div>
            {adjustments.map((entry, index) => (
              <div
                key={entry.id}
                className={`grid w-full ${COLS} items-center ${
                  index !== adjustments.length - 1 ? "border-b border-[#d5dde2]" : ""
                }`}
              >
                <Cell>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-[#22292f]">{entry.label}</p>
                    <p className="mt-0.5 truncate text-[12px] font-medium text-[#98a2b3]">{entry.timestamp}</p>
                  </div>
                </Cell>
                <Cell>
                  <Delta value={entry.delta} isOriginal={entry.kind === "booked"} />
                </Cell>
                <Cell>
                  <div className="min-w-0">
                    <StatusBadge tone={actorTone[entry.adjustedBy]}>{entry.adjustedBy}</StatusBadge>
                    <p className="mt-1 truncate text-[12px] font-medium text-[#667085]">{entry.actorName}</p>
                  </div>
                </Cell>
                <Cell>
                  <span className="text-[13px] font-medium text-[#475467]">
                    {entry.reason ?? <span className="text-[#98a2b3]">—</span>}
                  </span>
                </Cell>
                <Cell>
                  <PaymentPill state={entry.extraPayment} />
                </Cell>
                <Cell>
                  <span
                    className={`text-[13px] font-medium ${
                      entry.passengerOtp === "Verified" ? "text-[#027a48]" : "text-[#98a2b3]"
                    }`}
                  >
                    {entry.passengerOtp ?? "—"}
                  </span>
                </Cell>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PaymentPill({ state }: { state: BaggageAdjustment["extraPayment"] }) {
  if (!state || state === "Not required") {
    return <span className="text-[13px] font-medium text-[#98a2b3]">—</span>;
  }

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${
        state === "Paid" ? "bg-[#ecfdf3] text-[#027a48]" : "bg-[#fef3f2] text-[#b42318]"
      }`}
    >
      {state}
    </span>
  );
}

function Cell({ children }: { children: ReactNode }) {
  return <div className="flex min-h-[56px] min-w-0 items-center px-3 py-2.5">{children}</div>;
}
