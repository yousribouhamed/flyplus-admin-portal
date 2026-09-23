"use client";

import { useState } from "react";
import { Button } from "@/components/base/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AdminAuthorizationModal } from "@/components/admin-authorization-modal";
import { Luggage } from "@/icons";

/** Admin-side removal reasons. A reason is mandatory; "Other" also needs a comment. */
export const ADMIN_REMOVAL_REASONS = [
  "Customer requested removal",
  "Booking quantity entered incorrectly",
  "Bag already checked in / handled separately",
  "Duplicate booking entry",
  "Other – specify reason",
] as const;

const OTHER_REASON = "Other – specify reason";

export interface RemoveBagsResult {
  removed: number;
  updatedQuantity: number;
  reason: string;
  comment: string;
}

function Counter({
  value,
  onChange,
  min,
  max,
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
  label: string;
}) {
  const step = (delta: number) => onChange(Math.min(max, Math.max(min, value + delta)));

  return (
    <div className="inline-flex h-10 items-center rounded-lg bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        onClick={() => step(-1)}
        disabled={value <= min}
        className="grid h-full w-10 shrink-0 place-items-center rounded-l-lg text-[18px] font-semibold text-[#344054] transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-40"
      >
        −
      </button>
      <span
        aria-live="polite"
        className="min-w-12 border-x border-[#e4e7ec] px-3 text-center text-[14px] font-semibold text-[#22292f]"
      >
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        onClick={() => step(1)}
        disabled={value >= max}
        className="grid h-full w-10 shrink-0 place-items-center rounded-r-lg text-[18px] font-semibold text-[#344054] transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}

function QuantityStat({ label, value, tone = "default" }: { label: string; value: number; tone?: "default" | "brand" }) {
  return (
    <div className="rounded-lg border border-[#eaecf0] bg-[#f9fafb] px-3 py-2.5">
      <p className="text-[12px] font-medium text-[#7890a5]">{label}</p>
      <p className={`mt-0.5 text-[18px] font-semibold ${tone === "brand" ? "text-brand" : "text-[#101828]"}`}>
        {value}
      </p>
    </div>
  );
}

/**
 * Admin baggage removal — §5 of the Bag Quantity Management brief.
 *
 * Three steps, never stacked: quantity + reason → destructive confirmation →
 * admin authorization code. Admin may only ever *remove*; extra bags at pickup
 * are added through the Driver flow.
 */
export function RemoveBagsModal({
  open,
  onOpenChange,
  currentQuantity,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentQuantity: number;
  onConfirm: (result: RemoveBagsResult) => void;
}) {
  const [removed, setRemoved] = useState(1);
  const [reason, setReason] = useState("");
  const [comment, setComment] = useState("");
  const [step, setStep] = useState<"form" | "confirm" | "authorize">("form");

  const updatedQuantity = Math.max(0, currentQuantity - removed);
  const reasonComplete = reason !== "" && (reason !== OTHER_REASON || comment.trim() !== "");

  const reset = () => {
    setRemoved(1);
    setReason("");
    setComment("");
    setStep("form");
  };

  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) reset();
  };

  const result: RemoveBagsResult = {
    removed,
    updatedQuantity,
    reason,
    comment: comment.trim(),
  };

  return (
    <>
      {/* Step 1 — how many, and why */}
      <Dialog open={open && step === "form"} onOpenChange={close}>
        <DialogContent className="max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Remove baggage</DialogTitle>
            <DialogDescription>
              Reduce the booked baggage quantity. Extra bags found at pickup are added by the driver, not here.
            </DialogDescription>
          </DialogHeader>
          <DialogPanel scrollFade={false}>
            <div className="grid gap-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <QuantityStat label="Current baggage quantity" value={currentQuantity} />
                <QuantityStat label="Updated quantity" value={updatedQuantity} tone="brand" />
              </div>

              <Field>
                <FieldLabel>Number of bags to remove</FieldLabel>
                <Counter
                  value={removed}
                  onChange={setRemoved}
                  min={1}
                  max={currentQuantity}
                  label="bags to remove"
                />
              </Field>

              <Field>
                <FieldLabel>
                  Reason for removal <span className="text-error-primary">*</span>
                </FieldLabel>
                {/* Same Select the Incident / Agent / Vehicle forms use. */}
                <Select value={reason} onValueChange={(next) => setReason(String(next ?? ""))}>
                  <SelectTrigger size="lg" aria-label="Reason for removal">
                    {/* An empty string as children would beat the placeholder,
                        so render the placeholder explicitly. */}
                    <SelectValue>
                      {reason || <span className="text-muted-foreground">Select a reason</span>}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectPopup>
                    {ADMIN_REMOVAL_REASONS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
              </Field>

              {reason === OTHER_REASON && (
                <Field>
                  <FieldLabel>
                    Comments <span className="text-error-primary">*</span>
                  </FieldLabel>
                  <Textarea
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="Explain why the baggage is being removed"
                    className="min-h-[76px] resize-none"
                  />
                </Field>
              )}
            </div>
          </DialogPanel>
          <DialogFooter>
            <DialogClose render={<Button color="secondary">Cancel</Button>} />
            <Button disabled={!reasonComplete} onClick={() => setStep("confirm")}>
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Step 2 — irreversibility spelled out before the action */}
      <Dialog open={open && step === "confirm"} onOpenChange={close}>
        <DialogContent className="max-w-[460px] rounded-2xl p-0" showCloseButton>
          <DialogPanel className="p-6" scrollFade={false}>
            <div className="grid gap-5">
              <span className="grid size-12 place-items-center rounded-xl border border-[#d0d5dd] bg-white text-[#e11d25] shadow-[0_1px_2px_rgba(16,24,40,0.08)]">
                <Luggage width={22} height={22} />
              </span>
              <div>
                <h2 className="text-[19px] font-semibold leading-tight text-[#101828]">
                  Remove {removed} {removed === 1 ? "bag" : "bags"}?
                </h2>
                <p className="mt-2 text-[15px] font-medium leading-6 text-[#525252]">
                  The booking will be updated to {updatedQuantity}{" "}
                  {updatedQuantity === 1 ? "bag" : "bags"}. No refund or app credit will be provided. This action
                  cannot be undone.
                </p>
              </div>

              <dl className="grid gap-2 rounded-lg border border-[#eaecf0] bg-[#f9fafb] p-3">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-[13px] font-medium text-[#667085]">Reason</dt>
                  <dd className="text-right text-[13px] font-semibold text-[#22292f]">{reason}</dd>
                </div>
                {reason === OTHER_REASON && comment.trim() !== "" && (
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-[13px] font-medium text-[#667085]">Comments</dt>
                    <dd className="text-right text-[13px] font-semibold text-[#22292f]">{comment.trim()}</dd>
                  </div>
                )}
              </dl>

              <div className="grid gap-3 sm:grid-cols-2">
                <Button color="secondary" className="h-10 text-[14px]" onClick={() => setStep("form")}>
                  Back
                </Button>
                <Button className="h-10 text-[14px]" onClick={() => setStep("authorize")}>
                  Authorize removal
                </Button>
              </div>
            </div>
          </DialogPanel>
        </DialogContent>
      </Dialog>

      {/* Step 3 — admin authorization. No passenger OTP for an admin removal. */}
      <AdminAuthorizationModal
        open={open && step === "authorize"}
        onOpenChange={(next) => {
          if (!next) close(false);
        }}
        description={`Enter the admin authorization code to remove ${removed} ${
          removed === 1 ? "bag" : "bags"
        } from this booking.`}
        confirmLabel="Confirm removal"
        onBack={() => setStep("confirm")}
        onAuthorized={() => {
          onConfirm(result);
          close(false);
        }}
      />
    </>
  );
}
