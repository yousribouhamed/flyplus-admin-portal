"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/base/button";
import { Tabs } from "@/components/base/tabs";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { CancelBookingModal } from "@/components/cancel-booking-modal";
import { paymentMethodForId } from "@/lib/refund-rules";
import type { LeftBehindRequest } from "@/data";

const leftBehindDetailStatusMeta: Record<
  LeftBehindRequest["status"],
  { label: string; tone: StatusBadgeTone }
> = {
  completed: { label: "Completed", tone: "Delivered" },
  cancelled: { label: "Cancelled", tone: "Delivery Failed" },
  "in-progress": { label: "In Progress", tone: "Bag Details Required" },
};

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
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[#d5dde2] bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[16px] font-semibold text-brand">{title}</h2>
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

function BookingTab({ request }: { request: LeftBehindRequest }) {
  return (
    <div className="flex flex-col gap-4">
      <InfoCard title="Booking">
        <FieldGrid>
          <Field label="Booking Type" value="Surcharge" />
        </FieldGrid>
      </InfoCard>

      <PaymentDetails />

      <InfoCard title="Booking Tracking">
        <div className="mb-4">
          <p className="text-[14px] font-medium text-[#7890a5]">Tracking Link</p>
          <a
            href="https://flypluscustomerportal.azurewebsites.net/lc/63"
            className="mt-1 inline-block text-[15px] font-semibold text-[#22292f] underline decoration-[#22292f] underline-offset-2 transition duration-100 ease-linear hover:text-brand"
          >
            https://flypluscustomerportal.azurewebsites.net/lc/63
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

function DetailsTab({ request }: { request: LeftBehindRequest }) {
  return (
    <div className="flex flex-col gap-4">
      <InfoCard title="Passenger Details" action={<Button color="secondary">Edit</Button>}>
        <FieldGrid>
          <Field label="Customer name" value="Before Concert" />
          <Field label="Customer Number" value="+971586272193" />
          <Field label="Customer Email" value="yybouhamed@gmail.com" wide />
          <Field label="Drop-off address" value="King Abdulaziz International Airport - Terminal 1" wide />
          <Field label="Building" value="Oasis Tower One" />
          <Field label="Floor" value="9" />
          <Field label="Unit" value="911" />
          <Field label="Drop-off slot" value="7421 King Fahd Rd, Al Olaya, Riyadh 12211" wide />
        </FieldGrid>
      </InfoCard>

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

      <InfoCard title="Driver Details">
        <p className="text-[15px] font-medium text-[#7890a5]">
          Driver details will appear here once the booking is in progress.
        </p>
      </InfoCard>
    </div>
  );
}

export function LeftBehindDetailBoard({ request }: { request: LeftBehindRequest }) {
  const [tab, setTab] = useState("details");
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const statusMeta = leftBehindDetailStatusMeta[request.status];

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

          <Button color="primary" className="bg-[#f04438] hover:brightness-95" onClick={() => setCancelModalOpen(true)}>
            Cancel Booking
          </Button>
        </div>

        {tab === "details" ? <DetailsTab request={request} /> : <BookingTab request={request} />}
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
    </>
  );
}

