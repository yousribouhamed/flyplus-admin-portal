"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/base/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { appendCancellation } from "@/lib/cancellations-store";
import type { CancellationRecord } from "@/data";
import {
  CANCELLATION_REASONS,
  evaluateRefund,
  type PaymentMethod,
  type ReasonCategory,
  type RefundDestination,
  type RefundEligibility,
} from "@/lib/refund-rules";
import { Check } from "@/icons";

export interface CancelBookingTarget {
  reference: string;
  bookingType: "Customer" | "Left Behind";
  customer: string;
  paymentMethod: PaymentMethod;
  total: number;
  /** True if departure is < 3 days away. */
  departureWithin3Days?: boolean;
  /** Whether the fare is refundable (affects last-minute case). */
  refundableFare?: boolean;
}

const eligibilityTone: Record<RefundEligibility, StatusBadgeTone> = {
  full: "On Track",
  partial: "Pending",
  none: "Critical",
};

export function SarIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 67 75" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="SAR">
      <path d="M39.0264 10.8058C41.8394 7.64808 43.5682 6.23042 46.9637 4.43809V57.0198L39.0264 58.66V10.8058Z" fill="currentColor" />
      <path d="M64.387 37.2414C66.0325 33.7681 66.2261 32.2244 66.6667 28.6613L5.82523 41.8724C4.38244 45.0862 3.91802 46.8827 3.69568 50.0733L64.387 37.2414Z" fill="currentColor" />
      <path d="M64.387 53.3469C66.0325 49.8736 66.2261 48.33 66.6667 44.7668L39.3168 50.5557C39.1232 53.7395 39.3455 55.3729 39.1232 58.5635L64.387 53.3469Z" fill="currentColor" />
      <path d="M64.387 69.4502C66.0325 65.9769 66.2261 64.4332 66.6667 60.8701L41.7367 66.2819C40.4783 68.0186 39.7039 70.913 39.1232 74.6668L64.387 69.4502Z" fill="currentColor" />
      <path d="M24.7973 63.9664C27.2172 60.9755 29.7339 57.2128 31.4762 54.1255L2.12954 60.4864C0.686757 63.7002 0.222341 65.4967 0 68.6872L24.7973 63.9664Z" fill="currentColor" />
      <path d="M23.539 6.3677C26.352 3.20999 28.0808 1.79233 31.4763 0V54.3184L23.539 55.9585V6.3677Z" fill="currentColor" />
    </svg>
  );
}

export function Money({ amount, className = "" }: { amount: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 font-semibold text-[#101828] ${className}`}>
      <SarIcon className="h-3.5 w-3" />
      {amount.toLocaleString()}
    </span>
  );
}

export function RadioRow({
  selected,
  disabled,
  onSelect,
  title,
  description,
}: {
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
  title: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition duration-100 ease-linear ${
        disabled
          ? "cursor-not-allowed border-[#eaecf0] bg-[#f9fafb] opacity-60"
          : selected
            ? "border-brand bg-[#f5f9ff] ring-1 ring-brand"
            : "border-[#d5dde2] bg-white hover:border-[#b6c2cf]"
      }`}
    >
      <span
        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 ${
          selected ? "border-brand" : "border-[#cbd5e1]"
        }`}
      >
        {selected && <span className="size-2.5 rounded-full bg-brand" />}
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] font-semibold text-[#101828]">{title}</span>
        {description && <span className="mt-0.5 block text-[13px] font-medium text-[#667085]">{description}</span>}
      </span>
    </button>
  );
}

function SummaryRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#f2f4f7] py-3 last:border-0">
      <span className="text-[14px] font-medium text-[#667085]">{label}</span>
      <span className="max-w-[60%] text-right text-[14px] font-semibold text-[#22292f]">{value}</span>
    </div>
  );
}

const destinationLabel: Record<RefundDestination, string> = {
  card: "Refund to original card",
  credit: "Refund as app credit",
};

export function CancelBookingModal({
  open,
  onOpenChange,
  booking,
  onConfirmed,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: CancelBookingTarget;
  onConfirmed?: (record: CancellationRecord) => void;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [reason, setReason] = useState<ReasonCategory | "">("");
  const [detail, setDetail] = useState("");
  const [withRefund, setWithRefund] = useState(true);
  const [destination, setDestination] = useState<RefundDestination | "">("");
  const [submitting, setSubmitting] = useState(false);
  const [record, setRecord] = useState<CancellationRecord | null>(null);

  const evaluation = useMemo(
    () =>
      evaluateRefund({
        reasonCategory: reason,
        paymentMethod: booking.paymentMethod,
        total: booking.total,
        departureWithin3Days: booking.departureWithin3Days ?? false,
        refundableFare: booking.refundableFare ?? true,
      }),
    [reason, booking],
  );

  const refundPossible = evaluation.eligibility !== "none";
  const effectiveWithRefund = withRefund && refundPossible;
  // Default the destination to the first allowed option once a refundable reason is chosen.
  const activeDestination: RefundDestination | "" =
    effectiveWithRefund
      ? destination && evaluation.allowedDestinations.includes(destination)
        ? destination
        : evaluation.allowedDestinations[0]
      : "";

  const detailRequired = reason === "other";
  const canConfirm = reason !== "" && (!detailRequired || detail.trim() !== "") && !submitting;

  const reset = () => {
    setStep(1);
    setReason("");
    setDetail("");
    setWithRefund(true);
    setDestination("");
    setSubmitting(false);
    setRecord(null);
  };

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) setTimeout(reset, 150);
  };

  const handleConfirm = () => {
    if (!canConfirm) return;
    setSubmitting(true);
    setTimeout(() => {
      const reasonMeta = CANCELLATION_REASONS.find((r) => r.value === reason);
      const refundAmount = effectiveWithRefund ? evaluation.refundAmount : 0;
      const refundDestination: CancellationRecord["refundDestination"] =
        effectiveWithRefund && activeDestination ? activeDestination : "none";
      const refundStatus: CancellationRecord["refundStatus"] =
        refundAmount <= 0
          ? "none"
          : refundDestination === "credit"
            ? "refunded"
            : "processing";

      const next: CancellationRecord = {
        id: `CXL-${Math.floor(10000 + Math.random() * 89999)}`,
        bookingRef: booking.reference,
        bookingType: booking.bookingType,
        customer: booking.customer,
        reasonCategory: reason || "other",
        reason: reasonMeta?.label ?? "Other reason",
        eligibility: evaluation.eligibility,
        refundAmount,
        refundDestination,
        paymentMethod: booking.paymentMethod,
        refundStatus,
        admin: "Yousri Bouhamed",
        timestamp: new Date().toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        }),
      };
      appendCancellation(next);
      onConfirmed?.(next);
      setRecord(next);
      setSubmitting(false);
      setStep(2);
    }, 900);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader className="border-b border-[#eaecf0]">
          <DialogTitle className="text-[20px] font-semibold text-[#101828]">
            {step === 1 ? "Cancel Booking" : "Cancellation Summary"}
          </DialogTitle>
        </DialogHeader>

        {step === 1 ? (
          <>
            <DialogPanel className="flex flex-col gap-5" style={{ fontFamily: "var(--font-ui)" }}>
              {/* Fare Rule Check */}
              <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] font-semibold text-[#1e40af]">Fare Rule Check</p>
                  <StatusBadge tone={eligibilityTone[evaluation.eligibility]}>{evaluation.refundLabel}</StatusBadge>
                </div>
                <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-medium text-[#3b5ba5]">Estimated refund</p>
                    <Money amount={refundPossible ? evaluation.refundAmount : 0} className="text-[20px]" />
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] font-medium text-[#3b5ba5]">Processing time</p>
                    <p className="text-[14px] font-semibold text-[#101828]">{evaluation.processingTime}</p>
                  </div>
                </div>
                <p className="mt-3 text-[13px] font-medium leading-5 text-[#3b5ba5]">{evaluation.note}</p>
              </div>

              {/* Reason */}
              <Field>
                <FieldLabel>
                  Cancellation reason<span className="text-[#d92d20]">*</span>
                </FieldLabel>
                <Select value={reason || null} onValueChange={(v) => setReason((v as ReasonCategory) ?? "")}>
                  <SelectTrigger size="lg">
                    <SelectValue placeholder="Select a reason" />
                  </SelectTrigger>
                  <SelectPopup>
                    {CANCELLATION_REASONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
                {reason && (
                  <p className="mt-1.5 text-[12px] font-medium text-[#667085]">
                    {CANCELLATION_REASONS.find((r) => r.value === reason)?.hint}
                  </p>
                )}
              </Field>

              {detailRequired && (
                <Field>
                  <FieldLabel>
                    Describe the reason<span className="text-[#d92d20]">*</span>
                  </FieldLabel>
                  <Textarea
                    value={detail}
                    onChange={(e) => setDetail(e.target.value)}
                    placeholder="Add details for the audit history"
                    className="min-h-[84px] resize-none"
                  />
                </Field>
              )}

              {/* Cancellation type */}
              <div className="grid gap-2">
                <p className="text-[14px] font-semibold text-[#667085]">Cancellation type</p>
                <RadioRow
                  selected={effectiveWithRefund}
                  disabled={!refundPossible}
                  onSelect={() => setWithRefund(true)}
                  title="Cancel with refund"
                  description={
                    refundPossible
                      ? "A refund will be triggered automatically per the fare rules."
                      : "Not available — this reason is non-refundable under the fare rules."
                  }
                />
                <RadioRow
                  selected={!effectiveWithRefund}
                  onSelect={() => setWithRefund(false)}
                  title="Cancel without refund"
                  description="Cancel the booking without issuing any refund."
                />
              </div>

              {/* Refund destination */}
              {effectiveWithRefund && (
                <div className="grid gap-2">
                  <p className="text-[14px] font-semibold text-[#667085]">Refund destination</p>
                  {(["card", "credit"] as RefundDestination[]).map((dest) => {
                    const allowed = evaluation.allowedDestinations.includes(dest);
                    return (
                      <RadioRow
                        key={dest}
                        selected={activeDestination === dest}
                        disabled={!allowed}
                        onSelect={() => setDestination(dest)}
                        title={destinationLabel[dest]}
                        description={
                          !allowed && dest === "card"
                            ? "App-credit payments can only be refunded as credit."
                            : undefined
                        }
                      />
                    );
                  })}
                </div>
              )}
            </DialogPanel>

            <DialogFooter className="border-t border-[#eaecf0] bg-white">
              <Button color="secondary" onClick={() => handleOpenChange(false)}>
                Dismiss
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={!canConfirm}
                className="bg-[#e11d25] shadow-[inset_0_0_0_1px_rgba(127,29,29,0.35)] hover:brightness-95"
              >
                {submitting ? "Cancelling…" : "Confirm Cancellation"}
              </Button>
            </DialogFooter>
          </>
        ) : (
          record && (
            <>
              <DialogPanel className="flex flex-col gap-4" style={{ fontFamily: "var(--font-ui)" }}>
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-full bg-[#ecfdf3] text-[#12b76a]">
                    <Check width={24} height={24} />
                  </span>
                  <div>
                    <p className="text-[16px] font-semibold text-[#101828]">Booking cancelled</p>
                    <p className="text-[13px] font-medium text-[#667085]">
                      The cancellation has been recorded to the audit history.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#eaecf0] bg-[#fcfcfd] px-4 py-1">
                  <SummaryRow label="Booking Reference" value={record.bookingRef} />
                  <SummaryRow label="Cancellation Reason" value={record.reason} />
                  <SummaryRow
                    label="Refund Amount"
                    value={record.refundAmount > 0 ? <Money amount={record.refundAmount} className="text-[14px]" /> : "—"}
                  />
                  <SummaryRow
                    label="Refund Destination"
                    value={
                      record.refundDestination === "none"
                        ? "No refund"
                        : destinationLabel[record.refundDestination]
                    }
                  />
                  <SummaryRow
                    label="Refund Processing Status"
                    value={
                      <StatusBadge
                        tone={
                          record.refundStatus === "refunded"
                            ? "Delivered"
                            : record.refundStatus === "processing"
                              ? "Pending"
                              : "Critical"
                        }
                      >
                        {record.refundStatus === "refunded"
                          ? "Refunded"
                          : record.refundStatus === "processing"
                            ? "Processing"
                            : "No refund"}
                      </StatusBadge>
                    }
                  />
                </div>

                {record.refundAmount > 0 && (
                  <p className="text-[13px] font-medium leading-5 text-[#667085]">
                    The refund was triggered automatically and is processed securely through the payment provider
                    ({record.refundDestination === "card" ? "card gateway" : "app credit"}), typically within 7–30
                    business days.
                  </p>
                )}
              </DialogPanel>

              <DialogFooter className="border-t border-[#eaecf0] bg-white">
                <Button onClick={() => handleOpenChange(false)}>Done</Button>
              </DialogFooter>
            </>
          )
        )}
      </DialogContent>
    </Dialog>
  );
}
