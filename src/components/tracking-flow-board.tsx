"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CircleAlert, HelpCircle, Phone, QrCode, ShieldCheck } from "lucide-react";
import { Button } from "@/components/base/button";
import { LocationMapPreview } from "@/components/location-map-preview";
import type { Coordinates } from "@/components/use-current-location-button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover";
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
import { Money, RadioRow } from "@/components/cancel-booking-modal";
import {
  sourceLabels,
  writeCoordination,
  type DeliveryCoordination,
} from "@/lib/delivery-coordination-store";
import type { LeftBehindRequest } from "@/data";
import { Check, ChevronLeft, Pin } from "@/icons";

const STEP_COUNT = 6;
const SLOTS = [
  "Today, 5:00 PM – 7:00 PM",
  "Today, 7:00 PM – 9:00 PM",
  "Tomorrow, 9:00 AM – 11:00 AM",
];
const DELIVERY_FEE = 45;

function getRequestBags(request: LeftBehindRequest) {
  const fallbackImages = ["/bag-photo-navy.jpg", "/bag-photo-black.jpg", "/bag-photo-red.jpg"];
  return request.bagItems ?? Array.from({ length: request.bags }, (_, index) => ({
    tracerId: request.bags === 1 ? request.tracerId : `${request.tracerId}-${String(index + 1).padStart(2, "0")}`,
    imageUrl: fallbackImages[index % fallbackImages.length],
  }));
}

function BagImagesDialog({
  request,
  open,
  onOpenChange,
}: {
  request: LeftBehindRequest;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const bags = getRequestBags(request);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[620px]">
        <DialogHeader>
          <DialogTitle>Missing bag images</DialogTitle>
          <DialogDescription>
            Compare these photos with the bag before scheduling or collecting it.
          </DialogDescription>
        </DialogHeader>
        <DialogPanel scrollFade={false}>
          <div className="grid gap-4 sm:grid-cols-2">
            {bags.map((bag, index) => (
              <figure key={`${bag.tracerId}-${index}`} className="overflow-hidden rounded-lg border border-secondary bg-primary">
                <img
                  src={bag.imageUrl}
                  alt={`Missing bag ${index + 1}`}
                  className="max-h-[360px] w-full object-contain"
                />
                <figcaption className="border-t border-secondary px-3 py-2.5">
                  <p className="text-[14px] font-semibold text-primary">Bag {index + 1}</p>
                  <p className="mt-0.5 font-mono text-[12px] font-medium text-secondary">Tracer ID {bag.tracerId}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button color="secondary">Close</Button>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function formatTimestamp() {
  return new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function maskPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return phone;
  return `${phone.slice(0, phone.length - digits.length + 2)}${"•".repeat(Math.max(0, digits.length - 4))}${digits.slice(-2)}`;
}

/* -------------------------------------------------------------------------- */
/*  Shell                                                                      */
/* -------------------------------------------------------------------------- */

function useCountdown(startSeconds: number) {
  const [seconds, setSeconds] = useState(startSeconds);
  useEffect(() => {
    const id = window.setInterval(() => {
      setSeconds((current) => (current > 0 ? current - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function TopBar({ onBack, showBack }: { onBack: () => void; showBack: boolean }) {
  const remaining = useCountdown(20 * 60);

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        {showBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="grid size-9 place-items-center rounded-full bg-[#eff6ff] text-brand transition duration-100 ease-linear hover:bg-[#dbeafe]"
          >
            <ChevronLeft width={18} height={18} />
          </button>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/fly-plus-logo.svg" alt="Fly+" className="h-7" />
        )}
      </div>
      <div className="flex items-center gap-2">
        <span className="hidden items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#eaecf0] sm:inline-flex">
          Session expires in {remaining}
        </span>
        <Popover>
          <PopoverTrigger className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[12px] font-semibold text-[#667085] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#eaecf0] transition duration-100 ease-linear hover:bg-[#f9fafb]">
            <HelpCircle className="size-3.5" aria-hidden="true" />
            Contact support
          </PopoverTrigger>
          <PopoverPopup align="end" sideOffset={8} className="w-64">
            <p className="text-[13px] font-semibold text-[#101828]">Need a hand?</p>
            <p className="mt-1 text-[12px] font-medium text-[#667085]">
              Our team is available 24/7 to help with your delivery.
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#f9fafb] px-3 py-2 text-[13px] font-semibold text-[#22292f]">
              <Phone className="size-4 text-brand" aria-hidden="true" />
              +966 800 123 4567
            </div>
          </PopoverPopup>
        </Popover>
      </div>
    </div>
  );
}

function ProgressBar({ step }: { step: number }) {
  return (
    <div className="grid grid-cols-6 gap-1.5">
      {Array.from({ length: STEP_COUNT }).map((_, index) => (
        <span
          key={index}
          className={`h-1.5 rounded-full transition-colors duration-200 ${
            index < step ? "bg-brand" : "bg-[#e4ecfb]"
          }`}
        />
      ))}
    </div>
  );
}

function StepHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h1 className="text-[20px] font-semibold leading-tight text-[#101828]">{title}</h1>
      {description && <p className="mt-1.5 text-[14px] font-medium leading-5 text-[#667085]">{description}</p>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Step 1 — Verify identity                                                   */
/* -------------------------------------------------------------------------- */

function VerifyStep({
  phone,
  onVerified,
}: {
  phone: string;
  onVerified: () => void;
}) {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [otp, setOtp] = useState("");
  const [verifying, setVerifying] = useState(false);

  const sendOtp = () => {
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setSent(true);
    }, 700);
  };

  const verify = () => {
    if (otp.trim().length < 4) return;
    setVerifying(true);
    window.setTimeout(() => {
      setVerifying(false);
      onVerified();
    }, 700);
  };

  return (
    <div className="grid gap-6">
      <StepHeading
        title="Let's verify it's you"
        description={`We'll send a one-time code to ${maskPhone(phone)}.`}
      />

      <div className="flex items-start gap-3 rounded-xl bg-[#f5f9ff] p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-brand shadow-sm">
          <ShieldCheck className="size-4.5" aria-hidden="true" />
        </span>
        <p className="text-[13px] font-medium leading-5 text-[#344054]">
          This keeps your booking and delivery address private, visible only to you and Fly+.
        </p>
      </div>

      {!sent ? (
        <Button onClick={sendOtp} disabled={sending} className="w-full justify-center">
          {sending ? "Sending code…" : "Send verification code"}
        </Button>
      ) : (
        <div className="grid gap-3">
          <Field>
            <FieldLabel>Enter the 4-digit code</FieldLabel>
            <Input
              size="lg"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="• • • •"
              className="text-center text-[18px] tracking-[0.5em]"
            />
          </Field>
          <Button onClick={verify} disabled={otp.trim().length < 4 || verifying} className="w-full justify-center">
            {verifying ? "Verifying…" : "Verify code"}
          </Button>
          <button
            type="button"
            onClick={sendOtp}
            className="justify-self-center text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-95"
          >
            Didn't get it? Resend code
          </button>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Step 2 — Passport number                                                   */
/* -------------------------------------------------------------------------- */

function PassportStep({
  expectedPassportNumber,
  onProceed,
}: {
  expectedPassportNumber?: string;
  onProceed: (passportNumber: string) => void;
}) {
  const [passportNumber, setPassportNumber] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState("");

  const checkPassport = () => {
    const normalizedPassport = passportNumber.trim().toUpperCase();
    setIsChecking(true);
    setError("");

    window.setTimeout(() => {
      setIsChecking(false);

      if (expectedPassportNumber && normalizedPassport !== expectedPassportNumber.toUpperCase()) {
        setError("This passport number doesn't match the booking. Check it and try again.");
        return;
      }

      onProceed(normalizedPassport);
    }, 700);
  };

  return (
    <div className="grid gap-6">
      <StepHeading
        title="Enter your passport number"
        description="We use this to confirm your identity before releasing your bag."
      />

      <Field>
        <FieldLabel>Passport number</FieldLabel>
        <Input
          size="lg"
          value={passportNumber}
          onChange={(e) => {
            setPassportNumber(e.target.value.toUpperCase());
            if (error) setError("");
          }}
          placeholder="e.g. 192278507"
          className="text-[15px] tracking-[0.1em]"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? "passport-error" : undefined}
        />
        {error && (
          <p id="passport-error" role="alert" className="flex items-start gap-1.5 text-[13px] font-medium leading-5 text-destructive">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
      </Field>

      <Button
        onClick={checkPassport}
        disabled={passportNumber.trim().length < 5 || isChecking}
        className="w-full justify-center"
      >
        {isChecking ? "Checking…" : "Continue"}
      </Button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Step 3 — Delivery pending                                                  */
/* -------------------------------------------------------------------------- */

function PendingStep({ request, onProceed }: { request: LeftBehindRequest; onProceed: () => void }) {
  const [imagesOpen, setImagesOpen] = useState(false);
  const bags = getRequestBags(request);

  return (
    <div className="grid gap-6">
      <StepHeading
        title="You have a delivery pending"
        description={`${bags.length} left-behind ${bags.length === 1 ? "bag" : "bags"} from ${request.organization} ${bags.length === 1 ? "is" : "are"} ready to be scheduled.`}
      />

      <div className="grid gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[14px] font-semibold text-foreground">
            {bags.length} {bags.length === 1 ? "bag" : "bags"} ready
          </p>
          <p className="text-[13px] font-medium text-muted-foreground">Check each bag before continuing</p>
        </div>

        <div
          className="grid max-h-[420px] grid-cols-1 gap-3 overflow-y-auto pr-1 min-[440px]:grid-cols-2"
          aria-label={`${bags.length} bags pending delivery`}
        >
          {bags.map((bag, index) => (
            <article key={`${bag.tracerId}-${index}`} className="overflow-hidden rounded-xl border border-border bg-card">
              <button
                type="button"
                onClick={() => setImagesOpen(true)}
                className="group relative block w-full text-left"
                aria-label={`View bag ${index + 1} image`}
              >
                <img
                  src={bag.imageUrl}
                  alt={`Bag ${index + 1} of ${bags.length}`}
                  className="h-28 w-full object-cover"
                />
                <span className="absolute inset-x-0 bottom-0 bg-primary-solid/80 px-3 py-1.5 text-center text-[12px] font-semibold text-primary_on-brand opacity-0 transition duration-100 ease-linear group-hover:opacity-100 group-focus-visible:opacity-100">
                  View image
                </span>
              </button>
              <div className="grid gap-2 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14px] font-semibold text-card-foreground">Bag {index + 1}</p>
                  <p className="text-[12px] font-medium text-muted-foreground">{index + 1} of {bags.length}</p>
                </div>
                <div>
                  <p className="text-[12px] font-medium text-muted-foreground">Tracer ID</p>
                  <p className="mt-0.5 font-mono text-[14px] font-semibold text-card-foreground">{bag.tracerId}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <Button onClick={onProceed} className="w-full justify-center">
        Continue
      </Button>

      <BagImagesDialog request={request} open={imagesOpen} onOpenChange={setImagesOpen} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Step 3 — Delivery method, address & slot                                   */
/* -------------------------------------------------------------------------- */

export interface DeliveryChoice {
  method: "deliver" | "pickup";
  area: string;
  building: string;
  unit: string;
  floor: string;
  note: string;
  slot: string;
  coordinates: Coordinates | null;
}

function ChooseStep({
  choice,
  setChoice,
  request,
  onProceed,
}: {
  choice: DeliveryChoice;
  setChoice: (patch: Partial<DeliveryChoice>) => void;
  request: LeftBehindRequest;
  onProceed: () => void;
}) {
  const canProceed = choice.method === "pickup" || (
    choice.slot !== "" && choice.area.trim() !== "" && choice.building.trim() !== ""
  );

  return (
    <div className="grid gap-6">
      <StepHeading title="How should we get your bag to you?" />

      <div className="grid gap-2.5">
        <RadioRow
          selected={choice.method === "deliver"}
          onSelect={() => setChoice({ method: "deliver" })}
          title="Deliver to my address"
          description={`A delivery fee of SAR ${DELIVERY_FEE} applies.`}
        />
        <RadioRow
          selected={choice.method === "pickup"}
          onSelect={() => setChoice({ method: "pickup", slot: "" })}
          title="I'll pick it up myself"
          description={`${request.airport} — no delivery fee.`}
        />
      </div>

      {choice.method === "deliver" && (
        <div className="grid gap-4">
          <div className="grid gap-4 rounded-xl bg-[#f9fafb] p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Area</FieldLabel>
                <Input size="lg" value={choice.area} onChange={(e) => setChoice({ area: e.target.value })} placeholder="e.g. Al Olaya" />
              </Field>
              <Field>
                <FieldLabel>Building / Villa</FieldLabel>
                <Input size="lg" value={choice.building} onChange={(e) => setChoice({ building: e.target.value })} placeholder="e.g. Villa 41" />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Unit number</FieldLabel>
                <Input size="lg" value={choice.unit} onChange={(e) => setChoice({ unit: e.target.value })} placeholder="e.g. 12" />
              </Field>
              <Field>
                <FieldLabel>Floor number</FieldLabel>
                <Input size="lg" value={choice.floor} onChange={(e) => setChoice({ floor: e.target.value })} placeholder="e.g. 3" />
              </Field>
            </div>
            <Field>
              <FieldLabel className="flex w-full justify-between">
                <span>Note for the driver</span>
                <span className="text-[13px] font-normal text-[#98a2b3]">Optional</span>
              </FieldLabel>
              <Textarea
                value={choice.note}
                onChange={(e) => setChoice({ note: e.target.value })}
                placeholder="Gate code, landmark, or delivery instructions"
                className="min-h-[84px] resize-none"
              />
            </Field>
          </div>

          <LocationMapPreview
            addressParts={[choice.building, choice.area]}
            coordinates={choice.coordinates}
            onUseCurrentLocation={(coordinates) => setChoice({ coordinates })}
          />
        </div>
      )}

      {choice.method === "deliver" && (
        <div className="grid gap-2.5">
          <p className="text-[14px] font-semibold text-[#344054]">Choose a slot</p>
          {SLOTS.map((slot) => (
            <RadioRow key={slot} selected={choice.slot === slot} onSelect={() => setChoice({ slot })} title={slot} />
          ))}
        </div>
      )}

      <Button onClick={onProceed} disabled={!canProceed} className="w-full justify-center">
        Continue
      </Button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Step 4 — Review & confirm                                                  */
/* -------------------------------------------------------------------------- */

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#f2f4f7] py-3 last:border-0">
      <span className="text-[14px] font-medium text-[#667085]">{label}</span>
      <span className="max-w-[60%] text-right text-[14px] font-semibold text-[#22292f]">{value}</span>
    </div>
  );
}

function ReviewStep({
  request,
  choice,
  onConfirm,
  confirming,
}: {
  request: LeftBehindRequest;
  choice: DeliveryChoice;
  onConfirm: () => void;
  confirming: boolean;
}) {
  const fee = choice.method === "deliver" ? DELIVERY_FEE : 0;

  return (
    <div className="grid gap-6">
      <StepHeading title="Review & confirm" description="Double-check the details before we schedule your delivery." />

      <div className="rounded-xl border border-[#eaecf0] bg-white px-4">
        <ReviewRow label="Method" value={choice.method === "deliver" ? "Delivery to address" : "Self pick-up"} />
        {choice.method === "deliver" && <ReviewRow label="Address" value={`${choice.building}, ${choice.area}`} />}
        {choice.method === "deliver" && <ReviewRow label="Slot" value={choice.slot} />}
        {choice.method === "pickup" && <ReviewRow label="Booking reference" value={request.bookingId} />}
        {choice.method === "pickup" && <ReviewRow label="Check-out desk" value={`${request.airport} Terminal 3`} />}
        {choice.method === "pickup" && <ReviewRow label="Airport" value={request.airport} />}
      </div>

      {choice.method === "pickup" && (
        <div className="flex items-start gap-3 rounded-xl bg-secondary_subtle px-4 py-3.5" role="note">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-fg-primary" aria-hidden="true" />
          <p className="text-[14px] font-semibold leading-5 text-primary">
            Bring a valid form of identification when collecting your bag.
          </p>
        </div>
      )}

      <div className="flex items-center justify-between rounded-xl bg-[#f5f9ff] px-4 py-3.5">
        <span className="text-[14px] font-semibold text-[#101828]">Amount to be paid</span>
        {fee > 0 ? <Money amount={fee} className="text-[16px]" /> : <span className="text-[14px] font-semibold text-[#12b76a]">Free</span>}
      </div>

      <Button onClick={onConfirm} disabled={confirming} className="w-full justify-center">
        {confirming ? "Confirming…" : fee > 0 ? `Pay SAR ${fee} & Confirm` : "Confirm"}
      </Button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Step 5 — Confirmation + Tracking page information                          */
/* -------------------------------------------------------------------------- */

function SourcePill({ source }: { source: "customer" | "administrator" | "both" }) {
  return (
    <span className="inline-flex items-center rounded-full bg-[#eef2f6] px-2.5 py-1 text-[12px] font-semibold text-[#344054] ring-1 ring-[#eaecf0] ring-inset">
      {sourceLabels[source]}
    </span>
  );
}

function TrackingInfoRow({
  icon,
  label,
  value,
  status,
  updatedAt,
  updatedBy,
  action,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  status: string;
  updatedAt: string;
  updatedBy: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-lg bg-[#f9fafb] p-3.5">
      <div className="flex flex-wrap items-center gap-2">
        {icon}
        <p className="text-[13px] font-semibold text-[#101828]">{label}</p>
        <SourcePill source="customer" />
        <span className="inline-flex items-center rounded-full bg-[#dcfce7] px-2.5 py-1 text-[12px] font-semibold text-[#166534]">
          {status}
        </span>
        {action}
      </div>
      <p className="mt-2 text-[14px] font-semibold text-[#22292f]">{value}</p>
      <p className="mt-2 text-[12px] font-medium text-[#98a2b3]">
        Last updated {updatedAt} by {updatedBy}
      </p>
    </div>
  );
}

function ConfirmationStep({
  request,
  coordination,
  choice,
  onEditSlot,
}: {
  request: LeftBehindRequest;
  coordination: DeliveryCoordination;
  choice: DeliveryChoice;
  onEditSlot: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [imagesOpen, setImagesOpen] = useState(false);
  const bags = getRequestBags(request);

  const copyLink = async () => {
    const link = `${window.location.origin}/track/${encodeURIComponent(request.bookingId)}`;
    await navigator.clipboard?.writeText(link);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="grid gap-6">
      <div className="grid justify-items-center gap-3 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-[#ecfdf3] text-[#12b76a]">
          <Check width={28} height={28} />
        </span>
        <div>
          <h1 className="text-[20px] font-semibold text-[#101828]">Delivery scheduled</h1>
          <p className="mt-1 text-[14px] font-medium text-[#667085]">
            We'll notify you as your bag makes its way to {choice.method === "deliver" ? "you" : "the pickup point"}.
          </p>
        </div>
      </div>

      <div className="grid gap-3">
        <p className="text-[13px] font-semibold text-[#667085]">Tracking page information</p>
        <TrackingInfoRow
          icon={<Pin width={16} height={16} className="text-brand" />}
          label="Delivery location"
          value={coordination.location}
          status={coordination.locationStatus}
          updatedAt={coordination.locationUpdatedAt}
          updatedBy={coordination.locationUpdatedBy}
        />
        {choice.method === "deliver" && (
          <TrackingInfoRow
            icon={<Check width={16} height={16} className="text-brand" />}
            label="Delivery slot"
            value={coordination.slot}
            status={coordination.slotStatus}
            updatedAt={coordination.slotUpdatedAt}
            updatedBy={coordination.slotUpdatedBy}
            action={
              <button
                type="button"
                onClick={onEditSlot}
                className="ml-auto text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-95"
              >
                Edit
              </button>
            }
          />
        )}
      </div>

      <Button color="secondary" onClick={() => setImagesOpen(true)} className="w-full justify-center">
        View bag {bags.length === 1 ? "image" : `images (${bags.length})`}
      </Button>

      <div className="grid justify-items-center gap-2 rounded-xl border border-dashed border-[#d0d5dd] p-6 text-center">
        <span className="grid size-16 place-items-center rounded-lg bg-[#f9fafb] text-[#344054]">
          <QrCode className="size-8" aria-hidden="true" />
        </span>
        <p className="text-[13px] font-medium leading-5 text-[#667085]">
          Show this QR code at the check-out desk if you're collecting your bag in person.
        </p>
      </div>

      <button
        type="button"
        onClick={copyLink}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-white px-3 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
      >
        {copied ? "Link copied" : "Copy tracking link"}
      </button>

      <BagImagesDialog request={request} open={imagesOpen} onOpenChange={setImagesOpen} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Board                                                                       */
/* -------------------------------------------------------------------------- */

export function TrackingFlowBoard({ request }: { request: LeftBehindRequest }) {
  const [step, setStep] = useState(1);
  const [confirming, setConfirming] = useState(false);
  const [choice, setChoiceState] = useState<DeliveryChoice>({
    method: "deliver",
    area: "",
    building: "",
    unit: "",
    floor: "",
    note: "",
    slot: "",
    coordinates: null,
  });
  const [coordination, setCoordination] = useState<DeliveryCoordination | null>(null);

  const setChoice = (patch: Partial<DeliveryChoice>) => setChoiceState((current) => ({ ...current, ...patch }));

  const confirm = () => {
    setConfirming(true);
    window.setTimeout(() => {
      const timestamp = formatTimestamp();
      const updatedBy = `Customer - ${request.customer}`;
      const location = choice.method === "deliver" ? `${choice.building}, ${choice.area}` : `Self pick-up — ${request.airport}`;

      const next: DeliveryCoordination = {
        locationSource: "customer",
        location,
        locationStatus: "Location confirmed",
        locationUpdatedAt: timestamp,
        locationUpdatedBy: updatedBy,
        slotSource: "customer",
        slot: choice.slot,
        slotStatus: "Slot confirmed",
        slotUpdatedAt: timestamp,
        slotUpdatedBy: updatedBy,
      };

      writeCoordination(request.bookingId, next);
      setCoordination(next);
      setConfirming(false);
      setStep(6);
    }, 900);
  };

  return (
    <div className="min-h-screen bg-[#fafbfc]" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col gap-6 px-5 py-6 sm:py-10">
        <TopBar showBack={step > 1 && step < STEP_COUNT} onBack={() => setStep((s) => Math.max(1, s - 1))} />
        {step < STEP_COUNT && <ProgressBar step={step} />}

        <section className="rounded-2xl border border-[#eaecf0] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-8">
          {step === 1 && <VerifyStep phone={request.phone} onVerified={() => setStep(2)} />}
          {step === 2 && (
            <PassportStep expectedPassportNumber={request.passportNumber} onProceed={() => setStep(3)} />
          )}
          {step === 3 && <PendingStep request={request} onProceed={() => setStep(4)} />}
          {step === 4 && (
            <ChooseStep choice={choice} setChoice={setChoice} request={request} onProceed={() => setStep(5)} />
          )}
          {step === 5 && <ReviewStep request={request} choice={choice} onConfirm={confirm} confirming={confirming} />}
          {step === 6 && coordination && (
            <ConfirmationStep request={request} coordination={coordination} choice={choice} onEditSlot={() => setStep(4)} />
          )}
        </section>

        <p className="text-center text-[12px] font-medium text-[#98a2b3]">
          Powered by <span className="font-semibold text-[#667085]">Fly+</span>
        </p>
      </div>
    </div>
  );
}
