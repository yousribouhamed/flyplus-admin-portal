"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/base/button";
import { Tabs } from "@/components/base/tabs";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { LiveUpdateStatus, RecentUpdateMark, UpdatedValue } from "@/components/live-update-status";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CancelBookingModal } from "@/components/cancel-booking-modal";
import { paymentMethodForId } from "@/lib/refund-rules";
import { getServiceType } from "@/lib/booking-discovery";
import { RemoveBagsModal, type RemoveBagsResult } from "@/components/remove-bags-modal";
import { BaggageAdjustmentHistory } from "@/components/baggage-adjustment-history";
import { ActionFailure, BlockingFailureDialog } from "@/components/failure-surfaces";
import { toFailure, type Failure } from "@/lib/failures";
import { BAGGAGE_ADJUSTMENTS, BAGGAGE_ORIGINALLY_BOOKED, type BaggageAdjustment, type Booking } from "@/data";
import { Calendar, Car, Clock, Download, FileText, Luggage, Pin } from "@/icons";

const bookingTone: Record<Booking["status"], StatusBadgeTone> = {
  completed: "Delivered",
  cancelled: "Delivery Failed",
  pending: "Pending",
  active: "Scheduled",
  delivery: "Out for Delivery",
};

const bookingLabel: Record<Booking["status"], string> = {
  completed: "Completed",
  cancelled: "Cancelled",
  pending: "Payment Pending",
  active: "Active",
  delivery: "Out for Delivery",
};

const finalStatuses = new Set<Booking["status"]>(["cancelled", "completed"]);

function isLiveBooking(booking: Booking) {
  return !finalStatuses.has(booking.status);
}

function getAdditionalPassengers(booking: Booking) {
  return Math.max(0, Math.trunc(booking.additionalPassengers ?? 0));
}

function getTotalPassengers(booking: Booking) {
  return 1 + getAdditionalPassengers(booking);
}

const bags = [
  { key: "bag-1", id: "Bag-001", bagId: "BAG-672948", status: "Delivered", tone: "Delivered" as StatusBadgeTone },
  { key: "bag-2", id: "Bag-002", bagId: "BAG-314826", status: "Delayed - At Checkout", tone: "Delivery Failed" as StatusBadgeTone },
  { key: "bag-3", id: "Bag-003", bagId: "BAG-845193", status: "Awaiting Belt Pickup", tone: "Pending" as StatusBadgeTone },
  { key: "bag-4", id: "Bag-004", bagId: "BAG-206574", status: "Delivered", tone: "Delivered" as StatusBadgeTone },
  { key: "bag-5", id: "Bag-005", bagId: "BAG-759431", status: "Awaiting Belt Pickup", tone: "Pending" as StatusBadgeTone },
  { key: "bag-6", id: "Bag-006", bagId: "BAG-481625", status: "Awaiting Belt Pickup", tone: "Pending" as StatusBadgeTone },
];

const bagPhotos = ["/bag-photo-black.jpg", "/bag-photo-navy.jpg", "/bag-photo-red.jpg"];

type BagPreview = (typeof bags)[number] & { photo: string };

const auditRows = [
  {
    timestamp: "3:45 PM - 15 Mar 26",
    action: "Bag checked in at counter",
    bags: "Bag 1 - BAG-58964-001",
    by: "System auto-detected",
    note: "Bag scanned at King Abdulaziz Check-Out Desk #1",
  },
  {
    timestamp: "3:45 PM - 15 Mar 26",
    action: "Custody confirmed",
    bags: "Bag 2 - BAG-58964-001",
    by: "Manual verification",
    note: "Handled by operations team",
  },
];

function BookingRouteBadgeIcon() {
  return (
    <svg
      width="67"
      height="21"
      viewBox="0 0 42 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <path d="M23.6649 3.79333C24.2958 4.55749 25.235 5 26.2259 5H26.6543C28.2518 5 29.5469 3.70495 29.5469 2.10742C29.5469 1.10012 30.3638 0.283203 31.3711 0.283203H39.8516C40.8589 0.283203 41.6758 1.10012 41.6758 2.10742V10.5879C41.6758 11.5952 40.8589 12.4121 39.8516 12.4121H31.3711C30.3638 12.4121 29.5469 11.5952 29.5469 10.5879C29.5469 9.15864 28.3882 8 26.959 8H25.7879C24.6662 8 23.6031 8.50094 22.889 9.36597L20.9623 11.6999C20.6906 12.0291 20.286 12.2197 19.8591 12.2197H19.5591C18.4689 12.2197 17.8709 10.9506 18.5649 10.1099C19.259 9.26912 18.661 8 17.5708 8H14.7168C13.2875 8 12.1289 9.15864 12.1289 10.5879C12.1289 11.5952 11.312 12.4121 10.3047 12.4121H1.82422C0.816918 12.4121 0 11.5952 0 10.5879V2.10742C0 1.10012 0.816918 0.283203 1.82422 0.283203H10.3047C11.312 0.283203 12.1289 1.10012 12.1289 2.10742V2.17448C12.1289 3.73497 13.3939 5 14.9544 5H17.7093C19.0011 5 19.7096 3.49617 18.8872 2.5L18.7561 2.34118C17.9859 1.40829 18.6495 0 19.8592 0C20.286 0 20.6906 0.190607 20.9623 0.519759L23.6649 3.79333Z" fill="white" />
      <rect x="0.211914" y="0.424805" width="11.867" height="11.867" rx="1.82388" fill="white" />
      <path d="M8.81137 6.36615L8.02894 6.14881V5.7786C8.02894 5.72096 8.00604 5.66567 7.96528 5.62491C7.92452 5.58415 7.86924 5.56126 7.81159 5.56126C7.75395 5.56126 7.69867 5.58415 7.65791 5.62491C7.61715 5.66567 7.59425 5.72096 7.59425 5.7786V6.02782L6.79732 5.80613V4.18475C6.79732 4.01182 6.72863 3.84597 6.60635 3.72369C6.48407 3.60141 6.31822 3.53271 6.14529 3.53271C5.97236 3.53271 5.80652 3.60141 5.68424 3.72369C5.56196 3.84597 5.49326 4.01182 5.49326 4.18475V5.80685L4.69633 6.0242V5.7786C4.69633 5.72096 4.67344 5.66567 4.63268 5.62491C4.59192 5.58415 4.53663 5.56126 4.47899 5.56126C4.42135 5.56126 4.36606 5.58415 4.3253 5.62491C4.28455 5.66567 4.26165 5.72096 4.26165 5.7786V6.14881L3.47921 6.36615C3.43341 6.37882 3.39302 6.40616 3.36423 6.44398C3.33544 6.48179 3.31985 6.528 3.31982 6.57553V7.3C3.31984 7.33348 3.32759 7.36651 3.34247 7.3965C3.35735 7.42649 3.37895 7.45264 3.4056 7.4729C3.43225 7.49317 3.46322 7.507 3.49609 7.51333C3.52897 7.51966 3.56286 7.51831 3.59513 7.50938L5.49326 6.98268V7.98536L5.38676 8.01507C5.25072 8.05451 5.1311 8.13695 5.04582 8.25004C4.96054 8.36314 4.91418 8.50082 4.91368 8.64246V8.96631C4.91374 8.99988 4.92159 9.03299 4.93659 9.06303C4.9516 9.09307 4.97337 9.11922 5.00018 9.13944C5.02699 9.15965 5.05812 9.17338 5.09113 9.17954C5.12414 9.1857 5.15813 9.18413 5.19043 9.17495L6.14529 8.90255L7.10015 9.17495C7.11943 9.18072 7.13944 9.18365 7.15956 9.18365C7.20678 9.18345 7.2527 9.16822 7.29069 9.14018C7.31755 9.11986 7.33932 9.09358 7.35428 9.0634C7.36925 9.03323 7.37699 8.99999 7.3769 8.96631V8.64174C7.37688 8.50016 7.33078 8.36244 7.24556 8.24938C7.16034 8.13633 7.04064 8.05408 6.90455 8.01507L6.79732 7.98464V6.98268L8.69546 7.50938C8.72772 7.51831 8.76162 7.51966 8.79449 7.51333C8.82737 7.507 8.85834 7.49317 8.88498 7.4729C8.91163 7.45264 8.93324 7.42649 8.94812 7.3965C8.96299 7.36651 8.97074 7.33348 8.97076 7.3V6.57553C8.97074 6.528 8.95514 6.48179 8.92635 6.44398C8.89757 6.40616 8.85718 6.37882 8.81137 6.36615Z" fill="black" />
      <rect x="29.5967" y="0.565918" width="11.867" height="11.867" rx="1.82388" fill="white" />
      <rect x="29.4553" y="0.424561" width="12.1495" height="12.1495" rx="1.82388" fill="white" />
      <path d="M35.53 3.67383C35.53 3.67383 33.52 5.35027 32.3968 6.25819C32.3308 6.31595 32.2808 6.40009 32.2808 6.4993C32.2808 6.6729 32.426 6.81324 32.6057 6.81324H33.2555V9.01082C33.2555 9.18443 33.4008 9.32476 33.5805 9.32476H34.5553C34.7349 9.32476 34.8802 9.18412 34.8802 9.01082V7.75506H36.1799V9.01082C36.1799 9.18412 36.3251 9.32476 36.5048 9.32476H37.4796C37.6593 9.32476 37.8046 9.18443 37.8046 9.01082V6.81324H38.4544C38.6341 6.81324 38.7793 6.6729 38.7793 6.4993C38.7793 6.40009 38.7293 6.31595 38.6549 6.25819C37.5394 5.35027 35.53 3.67383 35.53 3.67383Z" fill="black" />
    </svg>
  );
}

export function CustomerBookingDetailBoard({ booking }: { booking: Booking }) {
  const [tab, setTab] = useState("details");
  const [moverModalOpen, setMoverModalOpen] = useState(false);
  const [driverModalOpen, setDriverModalOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [paymentHistoryModalOpen, setPaymentHistoryModalOpen] = useState(false);
  const [pushBookingModalOpen, setPushBookingModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedBag, setSelectedBag] = useState<BagPreview | null>(null);
  const [bagIdOverrides, setBagIdOverrides] = useState<Record<string, string>>({});
  const [removeBagsOpen, setRemoveBagsOpen] = useState(false);
  const [adjustments, setAdjustments] = useState<BaggageAdjustment[]>(BAGGAGE_ADJUSTMENTS);
  const liveBooking = isLiveBooking(booking);
  /** The brief scopes baggage quantity changes to services with a door pickup. */
  const hasPickupLeg = getServiceType(booking) !== "Airport-to-Door";
  const bagQuantity = adjustments.reduce(
    (total, entry) => total + entry.delta,
    BAGGAGE_ORIGINALLY_BOOKED,
  );

  /** Admin removals never overwrite the booked quantity — they append to the ledger. */
  const [removalFailure, setRemovalFailure] = useState<Failure | null>(null);
  const [lastRemoval, setLastRemoval] = useState<RemoveBagsResult | null>(null);
  const [bagVersion, setBagVersion] = useState(1);
  const [removing, setRemoving] = useState(false);

  /**
   * Hits the real endpoint. A stale version (two tabs, or a double submit)
   * comes back 409 and surfaces as the blocking dialog; a dropped connection
   * throws and surfaces inline. Nothing here is simulated.
   */
  const recordAdminRemoval = async (result: RemoveBagsResult) => {
    const { removed, reason, comment } = result;
    setLastRemoval(result);
    setRemoving(true);
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(booking.id)}/bags`, {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ removed, version: bagVersion }),
      });
      if (!response.ok) {
        throw Object.assign(new Error("bag removal rejected"), { status: response.status });
      }
      const data = (await response.json()) as { version: number };
      setBagVersion(data.version);
      setRemovalFailure(null);
      setAdjustments((current) => [
        ...current,
        {
          id: `adj-${current.length + 1}`,
          kind: "admin-removed",
          label: "Admin adjustment",
          delta: -removed,
          adjustedBy: "Admin",
          actorName: "Yousri Bouhamed",
          reason: comment ? `${reason} — ${comment}` : reason,
          passengerOtp: "Not required",
          timestamp: "Aug 30, 2026 · 11:05 AM",
        },
      ]);
    } catch (error) {
      setRemovalFailure(toFailure(error));
    } finally {
      setRemoving(false);
    }
  };

  const alreadyCancelled = booking.status === "cancelled";

  return (
    <>
      <div className="flex flex-col gap-5 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-[#22292f]">
            <span>Status:</span>
            <StatusBadge tone={bookingTone[booking.status]}>{bookingLabel[booking.status]}</StatusBadge>
            {liveBooking ? (
              <RecentUpdateMark label="Booking status synced" />
            ) : (
              <span className="text-[13px] font-semibold text-[#859bab]">
                Final update received. Live connection stopped.
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <LiveUpdateStatus
              label="Booking details"
              connection={liveBooking ? "live" : "paused"}
            />
            <Button color="secondary" onClick={() => setPushBookingModalOpen(true)}>
              Push Booking
            </Button>
            {!alreadyCancelled && (
              <Button
                className="bg-[#e11d25] shadow-[inset_0_0_0_1px_rgba(127,29,29,0.35)] hover:brightness-95"
                onClick={() => setCancelModalOpen(true)}
              >
                Cancel Booking
              </Button>
            )}
          </div>
        </div>

        <ProgressSteps activeStep={2} />

        <section className="relative h-[102px] overflow-hidden rounded-[10px] bg-[#101828]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/booking-hero.jpg" alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.72)_42%,rgba(0,0,0,0.42)_100%)]" />
          <div className="relative flex h-full items-center px-3">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <BookingRouteBadgeIcon />
                <span className="text-[13px] font-normal leading-[14px] text-white">
                  Get bags delivered home from
                </span>
              </div>
              <span className="text-[16px] font-bold leading-tight text-white">
                King Khaled International Airport
              </span>
            </div>
          </div>
        </section>

        <Tabs selectedKey={tab} onSelectionChange={(key) => setTab(key as string)} className="w-fit">
          <Tabs.List type="button-minimal" aria-label="Booking detail sections" className="w-fit">
            <Tabs.Item id="details">Details</Tabs.Item>
            <Tabs.Item id="booking">Booking</Tabs.Item>
            <Tabs.Item id="proof">Proof of delivery</Tabs.Item>
          </Tabs.List>
        </Tabs>

        {tab === "details" && (
          <DetailsTab
            booking={booking}
            onRequestMover={() => setMoverModalOpen(true)}
            onRequestDriver={() => setDriverModalOpen(true)}
            onViewInvoice={() => setInvoiceModalOpen(true)}
            onViewPaymentHistory={() => setPaymentHistoryModalOpen(true)}
            onBagClick={setSelectedBag}
            bagIdOverrides={bagIdOverrides}
            bagQuantity={bagQuantity}
            adjustments={adjustments}
            canRemoveBags={hasPickupLeg && !alreadyCancelled}
            onRemoveBags={() => setRemoveBagsOpen(true)}
            removalFailure={removalFailure}
            removing={removing}
            onRetryRemoval={() => lastRemoval && recordAdminRemoval(lastRemoval)}
            onDismissRemovalFailure={() => setRemovalFailure(null)}
          />
        )}
        {tab === "booking" && <BookingTab booking={booking} />}
        {tab === "proof" && <ProofTab />}
      </div>

      <RequestMoverPickupModal open={moverModalOpen} onOpenChange={setMoverModalOpen} />
      <RequestDriverDeliverModal open={driverModalOpen} onOpenChange={setDriverModalOpen} />
      <InvoiceModal open={invoiceModalOpen} onOpenChange={setInvoiceModalOpen} />
      <PaymentHistoryModal open={paymentHistoryModalOpen} onOpenChange={setPaymentHistoryModalOpen} />
      <PushBookingModal open={pushBookingModalOpen} onOpenChange={setPushBookingModalOpen} />
      <BagPreviewModal
        bag={selectedBag}
        onOpenChange={(open) => {
          if (!open) setSelectedBag(null);
        }}
        onSave={(bagId) => {
          if (selectedBag) {
            setBagIdOverrides((current) => ({ ...current, [selectedBag.key]: bagId }));
          }
          setSelectedBag(null);
        }}
      />
      <BlockingFailureDialog
        failure={removalFailure}
        open={Boolean(removalFailure?.blocking)}
        onOpenChange={(next) => { if (!next) setRemovalFailure(null); }}
        primaryLabel={removalFailure?.kind === "session" ? "Sign in again" : "Reload booking"}
        onPrimary={() => window.location.reload()}
      />

      <RemoveBagsModal
        open={removeBagsOpen}
        onOpenChange={setRemoveBagsOpen}
        currentQuantity={bagQuantity}
        onConfirm={recordAdminRemoval}
      />

      <CancelBookingModal
        open={cancelModalOpen}
        onOpenChange={setCancelModalOpen}
        booking={{
          reference: booking.id,
          bookingType: "Customer",
          customer: booking.customer,
          paymentMethod: paymentMethodForId(booking.id),
          total: 2184,
        }}
      />
    </>
  );
}

function PushBookingModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px] rounded-2xl p-0" showCloseButton>
        <DialogPanel className="p-6" scrollFade={false}>
          <div className="grid gap-5">
            <span className="grid size-12 place-items-center rounded-xl border border-[#d0d5dd] bg-white text-brand shadow-[0_1px_2px_rgba(16,24,40,0.08)]">
              <PushBookingIcon />
            </span>

            <div>
              <h2 className="text-[19px] font-semibold leading-tight text-[#101828]">Push Booking?</h2>
              <p className="mt-2 text-[15px] font-medium leading-6 text-[#525252]">
                Are you sure you want to push this booking to the next stage?
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <DialogClose render={<Button color="secondary" className="h-10 text-[14px]">Dismiss</Button>} />
              <Button
                color="primary"
                className="h-10 text-[14px] shadow-[inset_0_0_0_1px_rgba(22,119,255,0.24)]"
                onClick={() => onOpenChange(false)}
              >
                Proceed
              </Button>
            </div>
          </div>
        </DialogPanel>
      </DialogContent>
    </Dialog>
  );
}

function PushBookingIcon() {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="m13 7 5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 5h4M5 19h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function DetailsTab({
  booking,
  onRequestMover,
  onRequestDriver,
  onViewInvoice,
  onViewPaymentHistory,
  onBagClick,
  bagIdOverrides,
  bagQuantity,
  adjustments,
  canRemoveBags,
  onRemoveBags,
  removalFailure,
  removing,
  onRetryRemoval,
  onDismissRemovalFailure,
}: {
  booking: Booking;
  onRequestMover: () => void;
  onRequestDriver: () => void;
  onViewInvoice: () => void;
  onViewPaymentHistory: () => void;
  onBagClick: (bag: BagPreview) => void;
  bagIdOverrides: Record<string, string>;
  bagQuantity: number;
  adjustments: BaggageAdjustment[];
  canRemoveBags: boolean;
  onRemoveBags: () => void;
  removalFailure: Failure | null;
  removing: boolean;
  onRetryRemoval: () => void;
  onDismissRemovalFailure: () => void;
}) {
  const passengerName = booking.customer === "Aaliyah Khan" ? "Rami Bouhamed" : booking.customer;
  const totalPassengers = getTotalPassengers(booking);

  return (
    <div className="flex flex-col gap-4">
      <InfoCard
        title="Driver Details"
      >
        <FieldGrid>
          <Field label="Driver name" value={<UpdatedValue>Yousri Bouhamed</UpdatedValue>} />
          <Field label="Phone number" value="+971 5 8627 2193" />
          <Field label="ETA of arrival" value={<UpdatedValue>in 23 mins</UpdatedValue>} />
          <Field label="Pickup Time" value="28 Aug, 2024 | 11:20 AM - 1:20 PM" wide />
          <Field label="Pickup Address" value="Jeddah, Saudi Arabia" />
          <Field label="Villa" value="41" />
          <Field label="Floor" value="9" />
          <Field label="Units" value="901" />
        </FieldGrid>
      </InfoCard>

      <InfoCard title="Customer Details">
        <FieldGrid>
          <Field label="Passenger Name" value={passengerName} />
          <Field label="Phone Number" value={booking.phone} />
          <Field label="Email" value="yousri@bellman.media" />
          <Field label="Drop-off Time" value="28 Aug, 2024 | 11:20 AM - 1:20 PM" wide />
          {/* Reads from the same ledger-derived count as Baggage Details, so an
              admin removal updates here too. */}
          <Field
            label="Number of Bags"
            value={String(bagQuantity)}
            icon={Luggage}
            action={
              canRemoveBags ? (
                <button
                  type="button"
                  onClick={onRemoveBags}
                  className="text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-90"
                >
                  Edit
                </button>
              ) : undefined
            }
          />
          <Field label="Total Passengers" value={String(totalPassengers)} />
          <Field label="Identification" value="Passport - 10519860296867-8" />
          <Field label="Account Status" value={<StatusBadge tone="Delivery Failed">Deleted</StatusBadge>} />
          <Field label="Last Active" value={<StatusBadge tone="Delivery Failed">12 min ago</StatusBadge>} />
        </FieldGrid>
      </InfoCard>

      <InfoCard title="Flight Details" action={<Button color="secondary" className="h-8">Edit</Button>}>
        <FieldGrid>
          <Field label="Flight Code" value="AH6302" />
          <Field label="Service Provider" value="King Abdulaziz Check-Out Desk #1" wide />
          <Field label="Travel Class" value="Economy" />
          <Field label="Airport Code" value="JED" />
          <Field label="Airport" value="King Abdulaziz International Airport - Terminal 1" wide />
        </FieldGrid>
      </InfoCard>

      <InfoCard title="Pickup Details" action={<Button color="secondary" className="h-8">Edit</Button>}>
        <FieldGrid>
          <Field label="Pick-up slot" value="11 Feb, 2025 | 7:10 PM - 9:10 PM" wide />
          <Field label="Pickup Address" value="Jeddah Corniche" />
          <Field label="City" value="Jeddah" />
          <Field label="Floor" value="12" />
          <Field label="Unit" value="911" />
          <Field label="Apartment" value="aya 8" />
        </FieldGrid>
      </InfoCard>

      <BaggageSection
        onBagClick={onBagClick}
        bagIdOverrides={bagIdOverrides}
        bagQuantity={bagQuantity}
        adjustments={adjustments}
        canRemoveBags={canRemoveBags}
        onRemoveBags={onRemoveBags}
        onRequestMover={onRequestMover}
        onRequestDriver={onRequestDriver}
        removalFailure={removalFailure}
        removing={removing}
        onRetryRemoval={onRetryRemoval}
        onDismissRemovalFailure={onDismissRemovalFailure}
      />
      <PaymentDetails onViewInvoice={onViewInvoice} onViewPaymentHistory={onViewPaymentHistory} />
    </div>
  );
}

function BookingTab({ booking }: { booking: Booking }) {
  const additionalPassengers = getAdditionalPassengers(booking);
  const totalPassengers = getTotalPassengers(booking);

  return (
    <div className="flex flex-col gap-4">
      <InfoCard title="Booking Details" titleTrailing={<RecentUpdateMark label="Booking status synced" />}>
        <FieldGrid>
          <Field label="Booking ID" value="1-951501" />
          <Field label="Booking Type" value="Door to Door" />
          <Field label="Passenger Name" value={booking.customer} />
          <Field label="Additional Passengers" value={String(additionalPassengers)} />
          <Field label="Total Passengers" value={String(totalPassengers)} />
          <Field label="Current Status" value={<StatusBadge tone={bookingTone[booking.status]}>{bookingLabel[booking.status]}</StatusBadge>} />
        </FieldGrid>
      </InfoCard>

      <InfoCard
        title="Booking Tracking"
        titleTrailing={<span className="text-[13px] font-semibold text-[#98a2b3]">ID #134512</span>}
      >
        <div className="rounded-lg border border-[#d6e4ff] bg-[#f4f8ff] p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-[14px] font-semibold text-[#667085]">Service: Door to Door</p>
          </div>
          <TrackingTimeline />
        </div>
      </InfoCard>
    </div>
  );
}

const trackingSteps = [
  {
    date: "23/02/2025 - 2:30 PM",
    title: "Pickup from Airport Checkout Desk",
    state: "done",
  },
  {
    date: "22/02/2025 - 9:01 AM",
    title: "Confirmed",
    state: "done",
  },
  {
    date: "22/02/2025 - 9:01 AM",
    title: "In Customer Drop Off Task",
    state: "done",
  },
  {
    date: "20/02/2025 - 9:01 AM",
    title: "Box is out for the delivery",
    state: "current",
  },
] as const;

function TrackingTimeline() {
  return (
    <div className="relative flex flex-col">
      {trackingSteps.map((step, index) => (
        <div key={step.title} className="relative grid grid-cols-[40px_1fr] gap-3">
          {index !== trackingSteps.length - 1 && (
            <span className="absolute left-[15px] top-8 h-[calc(100%-32px)] w-px bg-[#12b76a]" />
          )}
          <span
            className={`z-10 mt-1 grid size-8 place-items-center rounded-full ${
              step.state === "done"
                ? "bg-[#12b76a] text-white"
                : "border-4 border-[#bfdbfe] bg-white text-[#207ce1]"
            }`}
          >
            {step.state === "done" ? "✓" : ""}
          </span>
          <div className={index !== trackingSteps.length - 1 ? "border-b border-[#dbe7ff] pb-4" : "pb-1"}>
            <p className="text-[14px] font-semibold text-[#98a2b3]">{step.date}</p>
            <p className="mt-1 text-[15px] font-semibold text-[#22292f]">{step.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProofTab() {
  const proofItems = ["Customer Signature", "Picture", "Passport"];

  return (
    <section className="rounded-xl border border-[#d5dde2] bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold text-brand">Proof of Pickup</h2>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            Required delivery proof has been captured and is ready for review.
          </p>
        </div>
        <StatusBadge tone="Delivered">3 completed</StatusBadge>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {proofItems.map((item) => (
          <article
            key={item}
            className="flex min-h-[112px] flex-col justify-between rounded-lg border border-[#dbe7ff] bg-[#f8fbff] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-[16px] font-semibold leading-none text-[#207ce1] ring-1 ring-[#bfdbfe] ring-inset">
                ✓
              </span>
              <button
                className="grid size-8 shrink-0 place-items-center rounded-md text-[#344054] transition duration-100 ease-linear hover:bg-white"
                aria-label={`View ${item}`}
              >
                <EyeIcon className="size-5" />
              </button>
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-[#22292f]">{item}</h3>
              <p className="mt-1 text-[12px] font-medium text-[#667085]">Verified and attached</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function EyeIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.25 12s3.5-6.25 9.75-6.25S21.75 12 21.75 12 18.25 18.25 12 18.25 2.25 12 2.25 12Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.75" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function AlertIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M10.3 4.2 2.6 18a2 2 0 0 0 1.75 3h15.3a2 2 0 0 0 1.75-3L13.7 4.2a2 2 0 0 0-3.4 0Z" fill="currentColor" />
      <path d="M12 9v4M12 16.5h.01" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function InfoDotIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z" fill="currentColor" />
      <path d="M12 11v5M12 8h.01" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Everything about this booking's bags in one card.
 *
 * These were four stacked sections — Baggage Details, Custody & Delivery Audit
 * Log, Bag Issues and Baggage Adjustment History — which meant scrolling past
 * three of them to reach the fourth. They answer four questions about the same
 * subject, so they're now four tabs with a shared summary line, and the count
 * badges surface what needs attention without opening anything.
 */
function BaggageSection({
  onBagClick,
  bagIdOverrides,
  bagQuantity,
  adjustments,
  canRemoveBags,
  onRemoveBags,
  onRequestMover,
  onRequestDriver,
  removalFailure,
  removing,
  onRetryRemoval,
  onDismissRemovalFailure,
}: {
  onBagClick: (bag: BagPreview) => void;
  bagIdOverrides: Record<string, string>;
  bagQuantity: number;
  adjustments: BaggageAdjustment[];
  canRemoveBags: boolean;
  onRemoveBags: () => void;
  onRequestMover: () => void;
  onRequestDriver: () => void;
  removalFailure: Failure | null;
  removing: boolean;
  onRetryRemoval: () => void;
  onDismissRemovalFailure: () => void;
}) {
  const [tab, setTab] = useState("bags");
  const issueCount = 1;

  return (
    <InfoCard
      title="Baggage"
      description={`${bagQuantity} booked · 9 collected · ${issueCount} needs attention`}
      action={
        canRemoveBags ? (
          <Button color="secondary" className="h-8" onClick={onRemoveBags}>
            Remove bags
          </Button>
        ) : undefined
      }
    >
      {/* A failed removal is reported where the action lives, and only blocks
          when continuing would be wrong (a 409 from another tab). */}
      {removalFailure && !removalFailure.blocking && (
        <div className="mb-4">
          <ActionFailure
            failure={removalFailure}
            onRetry={onRetryRemoval}
            onDismiss={onDismissRemovalFailure}
            retrying={removing}
          />
        </div>
      )}

      <Tabs selectedKey={tab} onSelectionChange={(key) => setTab(String(key))}>
        <Tabs.List type="underline" aria-label="Baggage views" className="w-fit">
          <Tabs.Item id="bags">Bags</Tabs.Item>
          <Tabs.Item id="issues">Issues{issueCount > 0 ? ` (${issueCount})` : ""}</Tabs.Item>
          <Tabs.Item id="timeline">Timeline</Tabs.Item>
          <Tabs.Item id="history">Adjustments</Tabs.Item>
        </Tabs.List>
      </Tabs>

      <div className="mt-5">
        {tab === "bags" && (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <StatusBadge tone="Partially Delivered">Partially Delivered</StatusBadge>
              <StatusBadge tone="Scheduled">Expected 12</StatusBadge>
              <StatusBadge tone="Delivered">Collected 9</StatusBadge>
              <StatusBadge tone="Pending">Awaiting Belt Pickup 3</StatusBadge>
              <StatusBadge tone="Delivery Failed">Delayed - At Checkout 2</StatusBadge>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {bags.map((bag, index) => {
                const previewBag = {
                  ...bag,
                  bagId: bagIdOverrides[bag.key] ?? bag.bagId,
                  photo: bagPhotos[index % bagPhotos.length],
                };
                const { key: bagKey, ...bagCardProps } = previewBag;
                return <BagCard key={bagKey} {...bagCardProps} onClick={() => onBagClick(previewBag)} />;
              })}
            </div>
          </>
        )}

        {tab === "issues" && (
          <BagIssuesPanel onRequestMover={onRequestMover} onRequestDriver={onRequestDriver} />
        )}

        {tab === "timeline" && <AuditLogTable />}

        {tab === "history" && (
          <BaggageAdjustmentHistory
            originallyBooked={BAGGAGE_ORIGINALLY_BOOKED}
            adjustments={adjustments}
          />
        )}
      </div>
    </InfoCard>
  );
}

function BagCard({
  id,
  status,
  tone,
  photo,
  onClick,
}: {
  id: string;
  status: string;
  tone: StatusBadgeTone;
  photo: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group overflow-hidden rounded-lg border border-[#d5dde2] bg-white text-left transition duration-100 ease-linear hover:border-[#98a2b3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      aria-label={`Preview ${id}`}
    >
      <div className="relative h-28 overflow-hidden bg-[#eef2f6]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" className="absolute inset-0 size-full object-cover transition duration-100 ease-linear group-hover:scale-[1.02]" />
        <div className="absolute left-2 top-2 rounded-md bg-[#207ce1] px-2 py-1 text-[11px] font-semibold text-white">
          {id}
        </div>
        <div className="absolute right-2 top-2">
          <StatusBadge tone={tone}>{status}</StatusBadge>
        </div>
      </div>
      <div className="grid gap-1 px-3 py-2 text-[12px] font-medium text-[#667085]">
        <span>Barcode: <strong className="text-[#22292f]">1102957392</strong></span>
        <span>Bag Weight: 15.23 KG</span>
      </div>
    </button>
  );
}

function BagPreviewModal({
  bag,
  onOpenChange,
  onSave,
}: {
  bag: BagPreview | null;
  onOpenChange: (open: boolean) => void;
  onSave: (bagId: string) => void;
}) {
  const [bagId, setBagId] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setBagId(bag?.bagId ?? "");
    setIsEditing(false);
  }, [bag]);

  if (!bag) return null;

  return (
    <Dialog open={Boolean(bag)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[720px]">
        <DialogHeader>
          <DialogTitle>Bag image preview</DialogTitle>
          <DialogDescription>Review the bag image and update its identifier if needed.</DialogDescription>
        </DialogHeader>

        <DialogPanel className="grid gap-5">
          <div className="overflow-hidden rounded-lg border border-[#d5dde2] bg-[#f9fafb] p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={bag.photo}
              alt={`Preview of ${bag.id}`}
              className="h-[min(52vh,420px)] w-full object-contain"
            />
          </div>
          <div className="grid max-w-sm gap-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14px] font-semibold text-[#344054]">Bag ID</span>
              {isEditing ? (
                <button
                  type="button"
                  onClick={() => {
                    setBagId(bag.bagId);
                    setIsEditing(false);
                  }}
                  className="text-[13px] font-semibold text-[#475467] transition duration-100 ease-linear hover:text-[#101828]"
                >
                  Cancel edit
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-90"
                >
                  Edit
                </button>
              )}
            </div>
            {isEditing ? (
              <Input
                nativeInput
                size="lg"
                value={bagId}
                onChange={(event) => setBagId(event.target.value)}
                aria-label="Bag ID"
                autoFocus
              />
            ) : (
              <div className="flex h-11 items-center rounded-lg bg-[#f9fafb] px-3 text-[16px] font-medium text-[#22292f] ring-1 ring-[#d0d5dd] ring-inset">
                {bagId}
              </div>
            )}
          </div>
        </DialogPanel>

        <DialogFooter>
          <DialogClose render={<Button color="secondary">Close</Button>} />
          {isEditing && <Button onClick={() => onSave(bagId.trim() || bag.bagId)}>Save changes</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Custody & delivery trail — the "Timeline" tab. */
function AuditLogTable() {
  const columns = "grid-cols-[minmax(160px,0.85fr)_minmax(220px,1.1fr)_minmax(190px,1fr)_minmax(300px,1.4fr)]";

  return (
    <div className="overflow-x-auto">
        <div className="min-w-[860px] overflow-hidden rounded-lg border border-[#eaecf0]">
          <div className={`grid w-full ${columns} items-center bg-[#eceff2]`}>
            <AuditHeaderCell>Timestamp</AuditHeaderCell>
            <AuditHeaderCell>Action</AuditHeaderCell>
            <AuditHeaderCell>Bags</AuditHeaderCell>
            <AuditHeaderCell>Performed By</AuditHeaderCell>
          </div>
          <div>
            {auditRows.map((row, index) => (
              <div
                key={`${row.timestamp}-${row.action}`}
                className={`grid w-full ${columns} items-center transition duration-100 ease-linear hover:bg-[#fcfcfd] ${
                  index !== auditRows.length - 1 ? "border-b border-[#d5dde2]" : ""
                }`}
              >
                <AuditCell>{row.timestamp}</AuditCell>
                <AuditCell>{row.action}</AuditCell>
                <AuditCell>{row.bags}</AuditCell>
                <AuditCell>
                  <div className="grid gap-0.5">
                    <strong className="text-[#175cd3]">{row.by}</strong>
                    <span className="text-[#667085]">{row.note}</span>
                  </div>
                </AuditCell>
              </div>
            ))}
          </div>
      </div>
    </div>
  );
}

function AuditHeaderCell({ children }: { children: ReactNode }) {
  return <div className="flex h-9 min-w-0 items-center px-3 text-[13px] font-medium text-[#667085]">{children}</div>;
}

function AuditCell({ children }: { children: ReactNode }) {
  return <div className="flex min-h-[56px] min-w-0 items-center px-3 py-3 text-[13px] font-medium text-[#344054]">{children}</div>;
}

/** Bags needing attention — the "Issues" tab. */
function BagIssuesPanel({
  onRequestMover,
  onRequestDriver,
}: {
  onRequestMover: () => void;
  onRequestDriver: () => void;
}) {
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[14px] font-medium text-[#667085]">
          1 bag pending collection — requires attention
          <RecentUpdateMark label="Task status synced" />
        </p>
        <div className="flex flex-wrap gap-2">
          <Button className="bg-[#f97316] hover:brightness-95" onClick={onRequestMover}>
            Request Mover to Pickup (3)
          </Button>
          <Button iconLeading={Car} onClick={onRequestDriver}>
            Request Driver to Deliver
          </Button>
        </div>
      </div>

      <article className="overflow-hidden rounded-lg border border-[#d5dde2] bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-[#d5dde2] bg-[#f9fafb] px-4 py-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#22292f]">Bag 1 (Samsonite Blue)</h3>
            <p className="text-[13px] font-medium text-[#667085]">Bag ID: BAG-58964-001</p>
          </div>
          <StatusBadge tone="Pending">Pending to Awaiting Belt Pickup</StatusBadge>
        </div>
        <div className="px-4 py-3">
          <p className="text-[14px] font-semibold text-[#344054]">Not found at pickup</p>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            Customer reported bag not visible at carousel. Checked with airport security - no matching bag found in lost luggage area.
          </p>
        </div>
        <div className="grid gap-3 border-t border-[#eaecf0] bg-[#f9fafb] px-4 py-3 md:grid-cols-3">
          <Field label="Mover" value={<UpdatedValue>Ahmed Al-Rashid</UpdatedValue>} icon={Car} />
          <Field label="Timestamp" value="Jan 3, 2028 3:15 PM" icon={Clock} />
          <Field label="Location" value="King Abdulaziz Airport, Terminal 1" icon={Pin} />
        </div>
      </article>
    </div>
  );
}

function RequestMoverPickupModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const methods = [
    "WorldTracer update",
    "Airline confirmation",
    "Manual Verification",
    "Phone call confirmation",
    "System auto-detected",
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>Request Mover to Pickup</DialogTitle>
          <DialogDescription>3 Bags</DialogDescription>
        </DialogHeader>

        <DialogPanel className="flex flex-col gap-5">
          <div className="flex gap-3 rounded-lg bg-[#ffedd5] px-4 py-3 text-[#22292f]">
            <AlertIcon className="mt-0.5 size-5 shrink-0 text-[#f97316]" />
            <p className="text-[14px] font-medium leading-5">
              This will dispatch a mover to collect the bag from the belt pickup area. The bag's
              status will change to 'Out for delivery' once confirmed.
            </p>
          </div>

          <div className="grid gap-4">
            <FieldLabel label="Pickup location" required>
              <Input nativeInput size="lg" defaultValue="Belt/Airport holding" />
            </FieldLabel>

            <FieldLabel label="Drop-off location" required>
              <button className="flex h-10 w-full items-center justify-between rounded-lg border border-[#d0d5dd] bg-white px-3 text-left text-[14px] font-semibold text-[#22292f] shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
                Checkout Desk list
                <span className="text-[#98a2b3]">⌄</span>
              </button>
            </FieldLabel>
          </div>

          <div>
            <p className="text-[14px] font-semibold text-[#22292f]">
              How was availability confirmed?<span className="font-medium text-[#667085]">(optional)</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {methods.map((method) => (
                <button
                  key={method}
                  className={`rounded-full px-3 py-1.5 text-[13px] font-medium ring-1 ring-inset transition duration-100 ease-linear ${
                    method === "System auto-detected"
                      ? "bg-[#101828] text-white ring-[#101828]"
                      : "bg-white text-[#344054] ring-[#d0d5dd] hover:bg-[#f9fafb]"
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          <FieldLabel label="Additional Note" optional>
            <Textarea
              className="min-h-[150px]"
              placeholder="e.g., WorldTracer reference #WT-283745, confirmed by airline agent Ibrahim..."
            />
          </FieldLabel>

          <div className="flex gap-3 rounded-lg bg-[#dbeafe] px-4 py-3 text-[#1e3a8a]">
            <InfoDotIcon className="mt-0.5 size-5 shrink-0" />
            <p className="text-[14px] font-medium leading-5">
              This action will be recorded in the audit log with your identity, timestamp,
              confirmation method, and any notes provided.
            </p>
          </div>
        </DialogPanel>

        <DialogFooter>
          <DialogClose render={<Button color="secondary">Cancel</Button>} />
          <Button className="bg-[#f97316] hover:brightness-95">Confirm Request</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RequestDriverDeliverModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>Request Driver to Deliver</DialogTitle>
          <DialogDescription>2 Bags</DialogDescription>
        </DialogHeader>

        <DialogPanel className="flex flex-col gap-5">
          <div className="flex gap-3 rounded-lg bg-[#ffedd5] px-4 py-3 text-[#22292f]">
            <AlertIcon className="mt-0.5 size-5 shrink-0 text-[#f97316]" />
            <p className="text-[14px] font-medium leading-5">
              This will dispatch a driver to deliver the bag from the checkout area to the
              customer. Availability must be confirmed before dispatch.
            </p>
          </div>

          <FieldLabel label="Additional Note" optional>
            <Textarea
              className="min-h-[180px]"
              placeholder="e.g., WorldTracer reference #WT-283745, confirmed by airline agent Ibrahim..."
            />
          </FieldLabel>

          <div className="flex gap-3 rounded-lg bg-[#dbeafe] px-4 py-3 text-[#1e3a8a]">
            <InfoDotIcon className="mt-0.5 size-5 shrink-0" />
            <p className="text-[14px] font-medium leading-5">
              This action will be recorded in the audit log with your identity, timestamp,
              confirmation method, and any notes provided.
            </p>
          </div>
        </DialogPanel>

        <DialogFooter>
          <DialogClose render={<Button color="secondary">Cancel</Button>} />
          <Button>Confirm Request</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FieldLabel({
  label,
  required,
  optional,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-[14px] font-semibold text-[#667085]">
        {label}
        {required && <span className="text-[#d92d20]">*</span>}
        {optional && <span className="font-medium text-[#667085]">(optional)</span>}
      </span>
      {children}
    </label>
  );
}

function PaymentDetails({
  onViewInvoice,
  onViewPaymentHistory,
}: {
  onViewInvoice: () => void;
  onViewPaymentHistory: () => void;
}) {
  return (
    <InfoCard
      title="Payment Details"
      titleTrailing={<RecentUpdateMark label="Payment status synced" />}
      action={
        <div className="flex gap-2">
          <Button color="secondary" onClick={onViewPaymentHistory}>Payment History</Button>
          <Button onClick={onViewInvoice}>View Invoice</Button>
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

function InvoiceModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[620px]">
        <DialogHeader className="border-b border-[#eaecf0]">
          <DialogTitle className="text-[20px] font-semibold text-brand">Invoices</DialogTitle>
          <DialogDescription>Generated invoice details for this booking payment.</DialogDescription>
        </DialogHeader>

        <DialogPanel className="flex flex-col gap-4">
          <p className="text-[15px] font-semibold text-[#101828]">13, Feb 2025 | 1:36 PM</p>
          <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-3">
                <p className="text-[15px] text-[#101828]">
                  <span className="font-semibold">Reference:</span> 50O0521
                </p>
                <p className="flex items-center gap-1.5 text-[15px] text-[#101828]">
                  <span className="font-semibold">Amount:</span>
                  <CurrencyAmount amount="2.00" className="text-[15px]" />
                </p>
              </div>
              <StatusBadge tone="Delivered">Successful</StatusBadge>
            </div>
            <button className="mt-4 text-[14px] font-semibold text-brand underline underline-offset-2">
              View invoice
            </button>
          </div>
        </DialogPanel>

        <DialogFooter className="bg-white">
          <DialogClose render={<Button color="secondary">Close</Button>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PaymentHistoryModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader className="border-b border-[#eaecf0]">
          <DialogTitle className="text-[20px] font-semibold text-brand">Payment History</DialogTitle>
          <DialogDescription>Payment events captured against this customer booking.</DialogDescription>
        </DialogHeader>

        <DialogPanel className="flex flex-col gap-4">
          <p className="text-[15px] font-semibold text-[#101828]">13, Feb 2025 | 1:36 PM</p>
          <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-[18px] font-semibold text-[#101828]">App-credit Payment</h3>
                <p className="mt-3 flex flex-wrap items-center gap-1.5 text-[15px] font-medium text-[#22292f]">
                  App Credit payment of
                  <CurrencyAmount amount="2.00" className="text-[15px]" />
                  against booking <span className="font-semibold">433</span>
                </p>
              </div>
              <StatusBadge tone="Paid">Paid</StatusBadge>
            </div>
          </div>
        </DialogPanel>

        <DialogFooter className="bg-white">
          <DialogClose render={<Button color="secondary">Close</Button>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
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

function InfoCard({
  title,
  description,
  action,
  titleTrailing,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  titleTrailing?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#d5dde2] bg-white p-4">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[16px] font-semibold text-brand">{title}</h2>
          {description && <p className="mt-1 text-[13px] font-medium text-[#667085]">{description}</p>}
        </div>
        {titleTrailing && <div className="ml-auto max-w-[calc(100%-180px)]">{titleTrailing}</div>}
        {action}
      </div>
      {children}
    </section>
  );
}

function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">{children}</div>;
}

function Field({
  label,
  value,
  wide,
  icon: Icon,
  action,
}: {
  label: string;
  value: ReactNode;
  wide?: boolean;
  icon?: typeof Calendar;
  /** Rendered beside the value — for fields an admin can change in place. */
  action?: ReactNode;
}) {
  return (
    <div className={wide ? "lg:col-span-2" : undefined}>
      <p className="flex items-center gap-1.5 text-[13px] font-medium text-[#7890a5]">
        {Icon && <Icon width={14} height={14} />}
        {label}
      </p>
      <div className="mt-1 flex items-center gap-2.5 text-[14px] font-semibold text-[#22292f]">
        {value}
        {action}
      </div>
    </div>
  );
}

function ProofItem({
  icon: Icon,
  title,
  value,
}: {
  icon: typeof FileText;
  title: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-[#eaecf0] bg-[#f9fafb] p-4">
      <Icon width={20} height={20} className="text-[#667085]" />
      <div>
        <p className="text-[14px] font-semibold text-[#22292f]">{title}</p>
        <p className="text-[13px] font-medium text-[#667085]">{value}</p>
      </div>
    </div>
  );
}

function ProgressSteps({ activeStep }: { activeStep: number }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {Array.from({ length: 5 }).map((_, index) => (
        <span
          key={index}
          className={`h-2 rounded-full ${index < activeStep ? "bg-brand" : "bg-[#dff2fb]"}`}
        />
      ))}
    </div>
  );
}
