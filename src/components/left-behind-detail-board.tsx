"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, Clock3, FileCheck2, Image as ImageIcon, MapPin, Signature } from "lucide-react";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import {
  UseCurrentLocationButton,
  formatCoordinates,
  type Coordinates,
} from "@/components/use-current-location-button";
import { Button } from "@/components/base/button";
import { Tabs } from "@/components/base/tabs";
import { Field as FormField, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { OTPField, OTPFieldInput } from "@/components/ui/otp-field";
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
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { CancelBookingModal } from "@/components/cancel-booking-modal";
import { paymentMethodForId } from "@/lib/refund-rules";
import {
  deliverySlots,
  initialCoordination,
  readCoordination,
  sourceLabels,
  writeCoordination,
  type DeliveryCoordination,
  type ManagementSource,
} from "@/lib/delivery-coordination-store";
import type { LeftBehindRequest } from "@/data";

type AuditEntry = {
  id: number;
  timestamp: string;
  field: "Delivery location" | "Delivery slot" | "Operating model";
  action: string;
  previous: string;
  current: string;
  updatedBy: string;
};

const initialAuditEntries: AuditEntry[] = [
  {
    id: 1,
    timestamp: "03 Aug 2026, 14:36",
    field: "Delivery slot",
    action: "Slot confirmed",
    previous: "17 Jun 2026, 13:00-15:00",
    current: "17 Jun 2026, 21:00-23:00",
    updatedBy: "Airport Admin - Yousri Bouhamed",
  },
  {
    id: 2,
    timestamp: "03 Aug 2026, 14:32",
    field: "Delivery location",
    action: "Customer response received",
    previous: "Waiting for customer location",
    current: "7421 King Fahd Rd, Al Olaya, Riyadh 12211",
    updatedBy: "Customer - Before Concert",
  },
];

const leftBehindDetailStatusMeta: Record<
  LeftBehindRequest["status"],
  { label: string; tone: StatusBadgeTone }
> = {
  completed: { label: "Completed", tone: "Delivered" },
  cancelled: { label: "Cancelled", tone: "Delivery Failed" },
  "in-progress": { label: "Waiting for pickup", tone: "Pending" },
};

function CompleteBookingModal({
  open,
  onOpenChange,
  onContinue,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinue: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[440px]" showCloseButton>
        <DialogHeader>
          <DialogTitle>Complete booking?</DialogTitle>
          <DialogDescription>
            Confirm that the customer has collected their bag. You’ll verify this with a one-time passcode.
          </DialogDescription>
        </DialogHeader>
        <DialogPanel scrollFade={false}>
          <div className="flex flex-col items-center gap-4 rounded-lg border border-secondary bg-secondary_subtle p-5 text-center">
            <img
              src="/booking-complete-check.png"
              alt=""
              aria-hidden="true"
              className="h-24 w-auto object-contain"
            />
            <div className="grid max-w-[300px] gap-1">
              <p className="text-[14px] font-semibold text-primary">Ready to mark this booking as complete</p>
              <p className="text-[14px] font-medium leading-5 text-primary">
                This changes the booking status to Completed.
              </p>
            </div>
          </div>
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button color="secondary">Keep open</Button>} />
          <Button className="bg-success text-white hover:bg-success/85" onClick={onContinue}>
            Yes, complete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CloseBookingModal({
  open,
  onOpenChange,
  onContinue,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinue: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[440px]" showCloseButton>
        <DialogHeader>
          <DialogTitle>Close booking?</DialogTitle>
          <DialogDescription>
            Confirm that all collection steps are complete. You’ll verify the closure with a one-time passcode.
          </DialogDescription>
        </DialogHeader>
        <DialogPanel scrollFade={false}>
          <div className="flex flex-col items-center gap-4 rounded-lg border border-secondary bg-secondary_subtle p-5 text-center">
            <img src="/booking-complete-check.png" alt="" aria-hidden="true" className="h-24 w-auto object-contain" />
            <div className="grid max-w-[300px] gap-1">
              <p className="text-[14px] font-semibold text-primary">Ready to close this booking</p>
              <p className="text-[14px] font-medium leading-5 text-primary">
                Closing the request removes any remaining actions.
              </p>
            </div>
          </div>
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button color="secondary">Keep open</Button>} />
          <Button className="bg-success text-white hover:bg-success/85" onClick={onContinue}>
            Yes, close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CompletionOtpModal({
  open,
  onOpenChange,
  onConfirmed,
  title,
  description,
  confirmLabel,
  onBack,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmed: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  onBack: () => void;
}) {
  const [code, setCode] = useState("");
  const canConfirm = code.length === 6;

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next);
    if (!next) setCode("");
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[440px]" showCloseButton>
        <DialogHeader>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Back to confirmation"
              className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-fg-primary transition duration-100 ease-linear hover:bg-secondary_hover"
              onClick={() => {
                handleOpenChange(false);
                onBack();
              }}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <DialogTitle>{title}</DialogTitle>
          </div>
          <DialogDescription className="font-medium text-primary">{description}</DialogDescription>
        </DialogHeader>
        <DialogPanel scrollFade={false}>
          <div className="grid gap-3">
            <p className="text-[14px] font-medium text-primary">Verification code <span className="text-error-primary">*</span></p>
            <OTPField
              value={code}
              onValueChange={setCode}
              length={6}
              size="lg"
              className="justify-between gap-2"
              aria-label="Completion verification code"
            >
              {Array.from({ length: 6 }).map((_, index) => (
                <OTPFieldInput
                  key={index}
                  className="size-12 rounded-xl border-0 bg-secondary text-[18px] font-semibold shadow-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/24 sm:size-12"
                />
              ))}
            </OTPField>
            <button
              type="button"
              className="justify-self-center text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-95"
              onClick={() => setCode("")}
            >
              Resend code
            </button>
          </div>
        </DialogPanel>
        <DialogFooter>
          <DialogClose render={<Button color="secondary">Cancel</Button>} />
          <Button
            className="bg-success text-white hover:bg-success/85"
            disabled={!canConfirm}
            onClick={() => {
              onConfirmed();
              handleOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ProgressSteps({ activeStep }: { activeStep: number }) {
  return (
    <div className="grid flex-1 grid-cols-5 gap-2">
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          className={`h-2 rounded-full ${index < activeStep ? "bg-brand" : "bg-[#dff2fb]"}`}
        />
      ))}
    </div>
  );
}

function InfoCard({
  title,
  titleAddon,
  action,
  children,
}: {
  title: string;
  titleAddon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#d5dde2] bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[16px] font-semibold text-brand">{title}</h2>
          {titleAddon}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">{children}</div>;
}

function Field({
  label,
  value,
  wide,
}: {
  label: string;
  value: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "lg:col-span-2 xl:col-span-2" : undefined}>
      <p className="text-[14px] font-medium text-[#7890a5]">{label}</p>
      <div className="mt-1 text-[15px] font-semibold text-[#22292f]">{value}</div>
    </div>
  );
}

const bookingTimeline = [
  { date: "23/02/2025 - 2:30 PM", title: "Pickup from Airport Checkout Desk", state: "done" },
  { date: "22/02/2025 - 9:01 AM", title: "Confirmed", state: "done" },
  { date: "22/02/2025 - 9:01 AM", title: "In Customer Drop Off Task", state: "done" },
  { date: "20/02/2025 - 9:01 AM", title: "Box is out for the delivery", state: "current" },
] as const;

function CoordinationStatus({ children }: { children: ReactNode }) {
  const waiting = String(children).startsWith("Waiting");
  const pending = String(children).includes("pending");

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold ${
        waiting || pending
          ? "bg-[#fef3c7] text-[#92400e]"
          : "bg-[#dcfce7] text-[#166534]"
      }`}
    >
      {children}
    </span>
  );
}

function SourcePill({ source }: { source: ManagementSource }) {
  return (
    <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[12px] font-semibold text-primary ring-1 ring-border-secondary ring-inset">
      {sourceLabels[source]}
    </span>
  );
}

function DeliveryMap({
  location,
  coordinates,
  onUseCurrentLocation,
}: {
  location: string;
  coordinates?: Coordinates | null;
  onUseCurrentLocation?: (coordinates: Coordinates) => void;
}) {
  return (
    <div className="relative min-h-36 overflow-hidden rounded-lg border border-secondary bg-secondary">
      <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,var(--color-border-tertiary)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border-tertiary)_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="absolute inset-0 grid place-items-center px-4 text-center">
        <div className="grid place-items-center gap-2">
          <span className="grid size-10 place-items-center rounded-full bg-brand text-white shadow-sm ring-4 ring-background">
            <MapPin className="size-5" aria-hidden="true" />
          </span>
          <span className="max-w-[280px] rounded-md bg-background px-2 py-1 text-[12px] font-semibold text-primary shadow-sm ring-1 ring-border-secondary ring-inset">
            {location || "Select a delivery point"}
          </span>
          {coordinates && (
            <span className="text-[11px] font-medium text-tertiary">
              Pinned at {formatCoordinates(coordinates)}
            </span>
          )}
        </div>
      </div>

      {onUseCurrentLocation && (
        <UseCurrentLocationButton onLocate={onUseCurrentLocation} className="absolute right-3 top-3" />
      )}
    </div>
  );
}

function DeliveryCoordinationCard({
  coordination,
  onSave,
  entries,
}: {
  coordination: DeliveryCoordination;
  onSave: (next: DeliveryCoordination) => void;
  entries: AuditEntry[];
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(coordination);
  const [pinnedCoordinates, setPinnedCoordinates] = useState<Coordinates | null>(null);
  const locationAdminEditable = draft.locationSource !== "customer";
  const slotAdminEditable = draft.slotSource !== "customer";
  const sharedSource = coordination.locationSource === coordination.slotSource
    ? coordination.locationSource
    : undefined;

  const startEdit = () => {
    setDraft(coordination);
    setEditing(true);
  };

  return (
    <InfoCard
      title="Delivery Management"
      titleAddon={sharedSource ? <SourcePill source={sharedSource} /> : undefined}
      action={
        <Button color="secondary" onClick={startEdit}>Edit</Button>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2 sm:divide-x sm:divide-border-secondary">
        <section className="sm:pr-6">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[14px] font-semibold text-primary">Delivery location</h3>
            <CoordinationStatus>{coordination.locationStatus}</CoordinationStatus>
          </div>
          <p className="mt-1 text-[12px] font-medium text-tertiary">
            Updated {coordination.locationUpdatedAt} by {coordination.locationUpdatedBy}
          </p>

          <div className="mt-4 grid content-start gap-3">
            {editing && locationAdminEditable ? (
              <FormField>
                <FieldLabel>Delivery address</FieldLabel>
                <Input
                  size="lg"
                  value={draft.location}
                  onChange={(event) => setDraft((current) => ({ ...current, location: event.target.value }))}
                  placeholder="Building, street, or national address"
                />
              </FormField>
            ) : (
              <div>
                <p className="text-[12px] font-semibold text-tertiary">Active address</p>
                <p className="mt-1 text-[14px] font-semibold text-primary">
                  {coordination.location || "Waiting for the customer to provide a delivery address"}
                </p>
              </div>
            )}
            {editing && coordination.locationSource === "customer" && (
              <p className="text-[12px] font-medium text-tertiary">
                Customer-managed information is read-only for administrators.
              </p>
            )}
            {editing && coordination.locationSource !== "customer" && (
              <DeliveryMap
                location={draft.location}
                coordinates={pinnedCoordinates}
                onUseCurrentLocation={setPinnedCoordinates}
              />
            )}
          </div>
        </section>

        <section className="sm:pl-6">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[14px] font-semibold text-primary">Delivery slot</h3>
            <CoordinationStatus>{coordination.slotStatus}</CoordinationStatus>
          </div>
          <p className="mt-1 text-[12px] font-medium text-tertiary">
            Updated {coordination.slotUpdatedAt} by {coordination.slotUpdatedBy}
          </p>

          <div className="mt-4 grid gap-3">
            {editing && slotAdminEditable ? (
              <div className="grid gap-2 md:grid-cols-3">
                {deliverySlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={draft.slot === slot}
                    onClick={() => setDraft((current) => ({ ...current, slot }))}
                    className={`rounded-lg border px-3 py-2.5 text-left text-[13px] font-semibold transition duration-100 ease-linear ${
                      draft.slot === slot
                        ? "border-brand bg-[#eff6ff] text-brand-secondary"
                        : "border-secondary bg-background text-primary hover:bg-primary_hover"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-[14px] font-semibold text-primary">
                {coordination.slot || "Waiting for the customer to select a delivery slot"}
              </p>
            )}
            {editing && coordination.slotSource === "customer" && (
              <p className="text-[12px] font-medium text-tertiary">
                Customer-managed slots are read-only for administrators. Airport capacity rules still apply.
              </p>
            )}
          </div>
        </section>
      </div>

      {editing && (
        <div className="mt-5 flex justify-end gap-2 border-t border-secondary pt-4">
          <Button color="secondary" onClick={() => setEditing(false)}>Cancel</Button>
          <Button
            onClick={() => {
              onSave(draft);
              setEditing(false);
            }}
          >
            Save changes
          </Button>
        </div>
      )}

      <ActivityLog
        className="mt-6 border-t border-secondary pt-5"
        entries={entries.map((entry): ActivityLogEntry => ({
          actor: entry.updatedBy,
          action: `${entry.action.toLowerCase()} for ${entry.field.toLowerCase()}: ${entry.current}`,
          timestamp: entry.timestamp,
          category: entry.field === "Delivery location" ? "location" : "update",
        }))}
      />
    </InfoCard>
  );
}

function TrackingInformation({ coordination }: { coordination: DeliveryCoordination }) {
  return (
    <InfoCard title="Tracking page information">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg bg-secondary_subtle p-3">
          <div className="flex flex-wrap items-center gap-2">
            <MapPin className="size-4 text-fg-brand-primary" aria-hidden="true" />
            <p className="text-[13px] font-semibold text-primary">Delivery location</p>
            <CoordinationStatus>{coordination.locationStatus}</CoordinationStatus>
          </div>
          <p className="mt-2 text-[14px] font-semibold text-primary">{coordination.location || "Not provided yet"}</p>
          <p className="mt-2 text-[12px] font-medium text-tertiary">
            Last updated {coordination.locationUpdatedAt} by {coordination.locationUpdatedBy}
          </p>
        </div>
        <div className="rounded-lg bg-secondary_subtle p-3">
          <div className="flex flex-wrap items-center gap-2">
            <Clock3 className="size-4 text-fg-brand-primary" aria-hidden="true" />
            <p className="text-[13px] font-semibold text-primary">Delivery slot</p>
            <CoordinationStatus>{coordination.slotStatus}</CoordinationStatus>
          </div>
          <p className="mt-2 text-[14px] font-semibold text-primary">{coordination.slot || "Not selected yet"}</p>
          <p className="mt-2 text-[12px] font-medium text-tertiary">
            Last updated {coordination.slotUpdatedAt} by {coordination.slotUpdatedBy}
          </p>
        </div>
      </div>
    </InfoCard>
  );
}

function BookingTab({ request, coordination }: { request: LeftBehindRequest; coordination: DeliveryCoordination }) {
  const trackingPath = `/track/${encodeURIComponent(request.bookingId)}`;
  const [trackingUrl, setTrackingUrl] = useState(trackingPath);

  useEffect(() => {
    setTrackingUrl(`${window.location.origin}${trackingPath}`);
  }, [trackingPath]);

  return (
    <div className="flex flex-col gap-4">
      <InfoCard title="Booking">
        <FieldGrid>
          <Field label="Booking Type" value="Surcharge" />
        </FieldGrid>
      </InfoCard>

      <PaymentDetails />

      <TrackingInformation coordination={coordination} />

      <InfoCard title="Booking Tracking">
        <div className="mb-4">
          <p className="text-[14px] font-medium text-[#7890a5]">Tracking Link</p>
          <a
            href={trackingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-[15px] font-semibold text-[#22292f] underline decoration-[#22292f] underline-offset-2 transition duration-100 ease-linear hover:text-brand"
          >
            {trackingUrl}
          </a>
        </div>

        <div className="rounded-lg border border-[#d6e4ff] bg-[#f4f8ff] p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-[14px] font-semibold text-[#667085]">Service: Door to Door</p>
            <span className="text-[13px] font-semibold text-[#98a2b3]">ID #134512</span>
          </div>

          <div className="relative flex flex-col">
            {bookingTimeline.map((step, index) => (
              <div key={step.title} className="relative grid grid-cols-[40px_1fr] gap-3">
                {index !== bookingTimeline.length - 1 && (
                  <span
                    className={`absolute left-[15px] top-8 h-[calc(100%-32px)] w-px ${
                      step.state === "current" ? "bg-[#d0d5dd]" : "bg-[#12b76a]"
                    }`}
                  />
                )}
                <span
                  className={`z-10 mt-1 grid size-8 place-items-center rounded-full text-[13px] font-semibold ${
                    step.state === "done"
                      ? "bg-[#12b76a] text-white"
                      : step.state === "current"
                        ? "border-4 border-[#bfdbfe] bg-white text-[#207ce1]"
                        : "border border-[#d0d5dd] bg-white text-[#98a2b3]"
                  }`}
                >
                  {step.state === "done" ? "✓" : ""}
                </span>
                <div className={index !== bookingTimeline.length - 1 ? "border-b border-[#dbe7ff] pb-4" : "pb-1"}>
                  <p className="text-[14px] font-semibold text-[#98a2b3]">{step.date}</p>
                  <p className="mt-1 text-[15px] font-semibold text-[#22292f]">{step.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </InfoCard>
    </div>
  );
}

function PaymentDetails() {
  return (
    <InfoCard
      title="Payment Details"
      action={
        <div className="flex gap-2">
          <Button color="secondary">Payment History</Button>
          <Button>View Invoice</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        <PaymentRow title="Payment 1: Original Booking" subtitle="Aug 28, 2024 at 9:15 AM" amount="450" />
        <PaymentRow title="Payment 2: Extra Bags" subtitle="Aug 28, 2024 at 9:15 AM · BAG-003 (Added at pickup)" amount="150" />
      </div>
      <div className="mt-4">
        <p className="text-[14px] font-medium text-[#7890a5]">Total Charges including VAT</p>
        <div className="mt-1">
          <CurrencyAmount amount="2184" className="text-[18px]" iconClassName="h-4 w-3.5" />
        </div>
        <p className="mt-3 text-[13px] font-medium text-[#667085]">
          Fare is calculated based on the distance from the airport and the airline-agreed rates.
        </p>
      </div>
    </InfoCard>
  );
}

function PaymentRow({ title, subtitle, amount }: { title: string; subtitle: string; amount: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-[#eaecf0] bg-[#f9fafb] px-4 py-3">
      <div>
        <p className="text-[13px] font-semibold text-[#22292f]">{title}</p>
        <p className="mt-1 text-[12px] font-medium text-[#667085]">{subtitle}</p>
      </div>
      <div className="text-right">
        <CurrencyAmount amount={amount} className="justify-end text-[16px]" />
        <StatusBadge tone="Paid">Paid</StatusBadge>
      </div>
    </div>
  );
}

function CurrencyAmount({
  amount,
  className = "",
  iconClassName = "h-3.5 w-3",
}: {
  amount: string;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold text-[#101828] ${className}`}>
      <SarIcon className={iconClassName} />
      {amount}
    </span>
  );
}

function SarIcon({ className = "" }: { className?: string }) {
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

function DetailsTab({
  request,
  coordination,
  auditEntries,
  onCoordinationSave,
  showProofOfDelivery,
}: {
  request: LeftBehindRequest;
  coordination: DeliveryCoordination;
  auditEntries: AuditEntry[];
  onCoordinationSave: (next: DeliveryCoordination) => void;
  showProofOfDelivery: boolean;
}) {
  const [passenger, setPassenger] = useState({
    fullName: "Before Concert",
    email: "yybouhamed@gmail.com",
    phone: "+971586272193",
  });
  const [draft, setDraft] = useState(passenger);
  const [isEditingPassenger, setIsEditingPassenger] = useState(false);
  const emailIsValid = /^\S+@\S+\.\S+$/.test(draft.email);
  const phoneIsValid = /^\+?[0-9\s()-]{7,}$/.test(draft.phone);
  const canSavePassenger = Boolean(draft.fullName.trim() && emailIsValid && phoneIsValid);

  const startPassengerEdit = () => {
    setDraft(passenger);
    setIsEditingPassenger(true);
  };

  const cancelPassengerEdit = () => {
    setDraft(passenger);
    setIsEditingPassenger(false);
  };

  const savePassenger = () => {
    if (!canSavePassenger) return;
    setPassenger({
      fullName: draft.fullName.trim(),
      email: draft.email.trim(),
      phone: draft.phone.trim(),
    });
    setIsEditingPassenger(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <InfoCard
        title="Passenger Details"
        action={
          !isEditingPassenger ? (
            <Button color="secondary" onClick={startPassengerEdit}>Edit</Button>
          ) : undefined
        }
      >
        {isEditingPassenger ? (
          <div className="grid max-w-[1040px] gap-5 md:grid-cols-3">
            <PassengerField
              label="Full Name"
              value={draft.fullName}
              onChange={(fullName) => setDraft((current) => ({ ...current, fullName }))}
            />
            <PassengerField
              label="Email"
              type="email"
              value={draft.email}
              onChange={(email) => setDraft((current) => ({ ...current, email }))}
              isInvalid={draft.email.length > 0 && !emailIsValid}
              errorMessage="Enter a valid email address."
            />
            <PassengerField
              label="Phone Number"
              type="tel"
              value={draft.phone}
              onChange={(phone) => setDraft((current) => ({ ...current, phone }))}
              isInvalid={draft.phone.length > 0 && !phoneIsValid}
              errorMessage="Enter a valid phone number."
            />
          </div>
        ) : (
          <FieldGrid>
            <Field label="Customer name" value={passenger.fullName} />
            <Field label="Customer Number" value={passenger.phone} />
            <Field label="Customer Email" value={passenger.email} wide />
          </FieldGrid>
        )}

        <div className={isEditingPassenger ? "mt-6 border-t border-[#eaecf0] pt-5" : "mt-5"}>
        <FieldGrid>
          <Field label="Drop-off address" value="King Abdulaziz International Airport - Terminal 1" wide />
          <Field label="Building" value="Oasis Tower One" />
          <Field label="Floor" value="9" />
          <Field label="Unit" value="911" />
          <Field label="Drop-off slot" value="7421 King Fahd Rd, Al Olaya, Riyadh 12211" wide />
        </FieldGrid>
        </div>

        {isEditingPassenger && (
          <div className="mt-5 flex justify-end gap-2 border-t border-[#eaecf0] pt-4">
            <Button color="secondary" onClick={cancelPassengerEdit}>Cancel</Button>
            <Button disabled={!canSavePassenger} onClick={savePassenger}>Save Changes</Button>
          </div>
        )}
      </InfoCard>

      <DeliveryCoordinationCard
        coordination={coordination}
        onSave={onCoordinationSave}
        entries={auditEntries}
      />

      <InfoCard title="Flight Details">
        <FieldGrid>
          <Field label="Flight Code" value="AH6391" />
          <Field label="Service Provider" value={request.organization} />
          <Field label="Airport" value="King Abdulaziz International Airport - Terminal 1" wide />
          <Field label="Airport Code" value="JED" />
        </FieldGrid>
      </InfoCard>

      <InfoCard title="Desk Details">
        <FieldGrid>
          <Field label="Check-out Desk Name" value="Desk Hero" />
          <Field label="Airport" value="King Abdulaziz International Airport - Terminal 1" wide />
        </FieldGrid>
      </InfoCard>

      <InfoCard title="Baggage Details" action={<Button color="secondary">View</Button>}>
        <FieldGrid>
          <Field label="Bag 1" value="AH6391" />
          <Field label="Service Provider" value={request.organization} />
          <Field label="Airport" value="King Abdulaziz International Airport - Terminal 1" wide />
          <Field label="Airport Code" value="JED" />
        </FieldGrid>
      </InfoCard>

      {showProofOfDelivery && <ProofOfDeliveryTab request={request} />}

      <InfoCard title="Driver Details">
        <p className="text-[15px] font-medium text-[#7890a5]">
          Driver details will appear here once the booking is in progress.
        </p>
      </InfoCard>
    </div>
  );
}

function PassengerField({
  label,
  type = "text",
  value,
  onChange,
  isInvalid = false,
  errorMessage,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  isInvalid?: boolean;
  errorMessage?: string;
}) {
  return (
    <FormField>
      <FieldLabel>{label}<span className="text-destructive">*</span></FieldLabel>
      <Input
        size="lg"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={isInvalid || undefined}
      />
      {isInvalid && errorMessage && (
        <p className="text-[12px] font-medium text-destructive">{errorMessage}</p>
      )}
    </FormField>
  );
}

function ProofOfDeliveryTab({ request }: { request: LeftBehindRequest }) {
  const proofItems = [
    {
      label: "Customer signature",
      detail: `Signed at handover · ${request.customer}`,
      icon: Signature,
    },
    {
      label: "Handover photo",
      detail: "Captured at the confirmed delivery location",
      icon: ImageIcon,
    },
    {
      label: "Closure confirmation",
      detail: "Verified with the customer’s one-time passcode",
      icon: FileCheck2,
    },
  ];
  const [selectedProof, setSelectedProof] = useState<(typeof proofItems)[number] | null>(null);

  return (
    <>
      <section className="rounded-xl border border-[#d5dde2] bg-white p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-brand">Proof of delivery</h2>
            <p className="mt-1 text-[13px] font-medium text-[#667085]">
              Completion evidence captured for request {request.bookingId}.
            </p>
          </div>
          <p className="text-[13px] font-semibold text-secondary">3 proofs captured</p>
        </div>

        <div className="divide-y divide-[#e4e7ec] rounded-lg border border-[#dbe7ff] bg-[#f8fbff]">
          {proofItems.map((proof) => {
            const Icon = proof.icon;
            return (
              <div key={proof.label} className="flex items-center gap-3 px-4 py-3">
                <Icon className="size-5 shrink-0 text-[#207ce1]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-[#22292f]">{proof.label}</p>
                  <p className="mt-0.5 text-[12px] font-medium text-[#667085]">{proof.detail}</p>
                </div>
                <button
                  type="button"
                  className="text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-95"
                  onClick={() => setSelectedProof(proof)}
                >
                  View
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <Dialog open={Boolean(selectedProof)} onOpenChange={(open) => !open && setSelectedProof(null)}>
        <DialogContent className="max-w-[480px]">
          <DialogHeader>
            <DialogTitle>{selectedProof?.label ?? "Proof"}</DialogTitle>
            <DialogDescription className="font-medium text-primary">{selectedProof?.detail}</DialogDescription>
          </DialogHeader>
          <DialogPanel scrollFade={false}>
            {selectedProof?.label === "Handover photo" ? (
              <img
                src={request.bagItems?.[0]?.imageUrl ?? "/bag-photo-navy.jpg"}
                alt="Handover evidence"
                className="max-h-72 w-full rounded-lg object-cover"
              />
            ) : (
              <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-lg bg-secondary_subtle p-5 text-center">
                {selectedProof && <selectedProof.icon className="size-7 text-fg-brand-primary" aria-hidden="true" />}
                <p className="max-w-[280px] text-[14px] font-medium leading-5 text-primary">{selectedProof?.detail}</p>
              </div>
            )}
          </DialogPanel>
          <DialogFooter>
            <DialogClose render={<Button color="secondary">Close</Button>} />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function LeftBehindDetailBoard({ request }: { request: LeftBehindRequest }) {
  const [tab, setTab] = useState("details");
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [completionOtpOpen, setCompletionOtpOpen] = useState(false);
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [closeOtpOpen, setCloseOtpOpen] = useState(false);
  const [isPickedUp, setIsPickedUp] = useState(false);
  const [isDone, setIsDone] = useState(request.status === "completed");
  const [coordination, setCoordination] = useState(() => readCoordination(request.bookingId, initialCoordination));
  const [auditEntries, setAuditEntries] = useState(initialAuditEntries);
  const statusMeta = isDone
    ? { label: "Closed", tone: "Delivered" as StatusBadgeTone }
    : isPickedUp
      ? { label: "Picked Up", tone: "In Pickup" as StatusBadgeTone }
      : leftBehindDetailStatusMeta[request.status];
  const canComplete = request.status === "in-progress" && !isPickedUp && !isDone;

  const addAuditEntry = (entry: Omit<AuditEntry, "id">) => {
    setAuditEntries((current) => [
      { ...entry, id: Math.max(0, ...current.map((item) => item.id)) + 1 },
      ...current,
    ]);
  };

  const saveCoordination = (next: DeliveryCoordination) => {
    const timestamp = "03 Aug 2026, 14:48";
    const updatedBy = "Airport Admin - Yousri Bouhamed";
    const locationChanged =
      next.location !== coordination.location || next.locationSource !== coordination.locationSource;
    const slotChanged = next.slot !== coordination.slot || next.slotSource !== coordination.slotSource;

    const updated: DeliveryCoordination = {
      ...next,
      locationStatus:
        next.locationSource === "customer"
          ? "Waiting for customer location"
          : next.location.trim()
            ? "Location confirmed"
            : "Location pending",
      locationUpdatedAt: locationChanged ? timestamp : coordination.locationUpdatedAt,
      locationUpdatedBy: locationChanged ? updatedBy : coordination.locationUpdatedBy,
      slotStatus:
        next.slotSource === "customer"
          ? "Waiting for slot selection"
          : next.slot
            ? "Slot confirmed"
            : "Slot pending",
      slotUpdatedAt: slotChanged ? timestamp : coordination.slotUpdatedAt,
      slotUpdatedBy: slotChanged ? updatedBy : coordination.slotUpdatedBy,
    };

    if (locationChanged) {
      addAuditEntry({
        timestamp,
        field: "Delivery location",
        action: "Administrator update",
        previous: coordination.location || coordination.locationStatus,
        current: updated.location || updated.locationStatus,
        updatedBy,
      });
    }

    if (slotChanged) {
      addAuditEntry({
        timestamp,
        field: "Delivery slot",
        action: "Administrator update",
        previous: coordination.slot || coordination.slotStatus,
        current: updated.slot || updated.slotStatus,
        updatedBy,
      });
    }

    setCoordination(updated);
    writeCoordination(request.bookingId, updated);
  };

  return (
    <>
      <div className="flex flex-col gap-5 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-[#22292f]">
            <span>Status:</span>
            <StatusBadge tone={statusMeta.tone}>{statusMeta.label}</StatusBadge>
          </div>
        </div>

        <ProgressSteps activeStep={1} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs selectedKey={tab} onSelectionChange={(key) => setTab(key as string)} className="w-fit">
            <Tabs.List type="button-minimal" aria-label="Left behind detail sections" className="w-fit">
              <Tabs.Item id="details">Details</Tabs.Item>
              <Tabs.Item id="booking">Booking</Tabs.Item>
            </Tabs.List>
          </Tabs>

          <div className="flex flex-wrap items-center gap-2">
            {!isDone && (isPickedUp ? (
              <Button className="bg-success text-white hover:bg-success/85" onClick={() => setCloseModalOpen(true)}>
                Mark as done
              </Button>
            ) : canComplete ? (
              <Button className="bg-success text-white hover:bg-success/85" onClick={() => setCompleteModalOpen(true)}>
                Mark as completed
              </Button>
            ) : (
              <Button
                className="bg-[#e11d25] shadow-[inset_0_0_0_1px_rgba(127,29,29,0.35)] hover:brightness-95"
                onClick={() => setCancelModalOpen(true)}
              >
                Cancel Booking
              </Button>
            ))}
          </div>
        </div>

        {tab === "details" ? (
          <DetailsTab
            request={request}
            coordination={coordination}
            auditEntries={auditEntries}
            onCoordinationSave={saveCoordination}
            showProofOfDelivery={isDone}
          />
        ) : tab === "booking" ? (
          <BookingTab request={request} coordination={coordination} />
        ) : null}
      </div>

      <CancelBookingModal
        open={cancelModalOpen}
        onOpenChange={setCancelModalOpen}
        booking={{
          reference: request.bookingId,
          bookingType: "Left Behind",
          customer: request.customer,
          paymentMethod: paymentMethodForId(request.bookingId),
          total: 2184,
        }}
      />
      <CompleteBookingModal
        open={completeModalOpen}
        onOpenChange={setCompleteModalOpen}
        onContinue={() => {
          setCompleteModalOpen(false);
          setCompletionOtpOpen(true);
        }}
      />
      <CompletionOtpModal
        open={completionOtpOpen}
        onOpenChange={setCompletionOtpOpen}
        onConfirmed={() => setIsPickedUp(true)}
        title="Confirm pickup"
        description="Enter the six-digit code sent to the customer to confirm their collection."
        confirmLabel="Confirm pickup"
        onBack={() => setCompleteModalOpen(true)}
      />
      <CloseBookingModal
        open={closeModalOpen}
        onOpenChange={setCloseModalOpen}
        onContinue={() => {
          setCloseModalOpen(false);
          setCloseOtpOpen(true);
        }}
      />
      <CompletionOtpModal
        open={closeOtpOpen}
        onOpenChange={setCloseOtpOpen}
        onConfirmed={() => setIsDone(true)}
        title="Confirm closure"
        description="Enter the six-digit code sent to the customer to close this booking."
        confirmLabel="Close booking"
        onBack={() => setCloseModalOpen(true)}
      />
    </>
  );
}
