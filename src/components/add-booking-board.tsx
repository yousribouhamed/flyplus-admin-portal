"use client";

import {
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { FlowStepper } from "@/components/flow-stepper";
import { DatePicker } from "@/components/ui/date-picker";
import { ArrowUpRight, Check, ChevronDown, FileText, Luggage, Upload, Users } from "@/icons";
import {
  CURRENT_SESSION,
  TRAVEL_AGENCIES,
  bookingServiceLabels,
  travelAgencyCapabilities,
  type BookingService,
} from "@/data";
import { Checkbox } from "@/components/ui/checkbox";
import { isCentralAdmin } from "@/lib/permissions";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogPanel,
} from "@/components/ui/dialog";

/* -------------------------------------------------------------------------- */
/*  Shared primitives (consistent with the Add Left Behind flow)              */
/* -------------------------------------------------------------------------- */

function PrimaryButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...props}
      className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-brand px-3.5 text-[14px] font-semibold whitespace-nowrap text-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] transition duration-100 ease-linear hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

function SecondaryButton({
  children,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode }) {
  return (
    <button
      {...props}
      className={`inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-white px-3.5 text-[14px] font-semibold whitespace-nowrap text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-[#d5dde2] bg-white p-5">
      <h2 className="text-[16px] font-semibold text-brand">{title}</h2>
      {description && <p className="mt-1 text-[13px] font-medium text-[#667085]">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function FieldControl({
  label,
  required,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid gap-2 ${className}`}>
      <span className="text-[14px] font-semibold text-[#667085]">
        {label}
        {required && <span className="text-[#d92d20]">*</span>}
      </span>
      {children}
    </label>
  );
}

function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="h-10 w-full rounded-lg bg-white px-3 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
    />
  );
}

function DateInput({ value, onChange, placeholder = "DD/MM/YYYY" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <DatePicker value={value} onValueChange={onChange} placeholder={placeholder} ariaLabel="Flight date" />;
}

/** Stepper input: − value + . Used for passenger and bag counts. */
function Counter({
  value,
  onChange,
  min = 1,
  max = 20,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  min?: number;
  max?: number;
  label: string;
}) {
  const current = Number(value || min);
  const step = (delta: number) => onChange(String(Math.min(max, Math.max(min, current + delta))));

  return (
    <div className="inline-flex h-10 items-center rounded-lg bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset">
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        onClick={() => step(-1)}
        disabled={current <= min}
        className="grid h-full w-10 shrink-0 place-items-center rounded-l-lg text-[18px] font-semibold text-[#344054] transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-40"
      >
        −
      </button>
      <span
        aria-live="polite"
        className="min-w-12 border-x border-[#e4e7ec] px-3 text-center text-[14px] font-semibold text-[#22292f]"
      >
        {current}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        onClick={() => step(1)}
        disabled={current >= max}
        className="grid h-full w-10 shrink-0 place-items-center rounded-r-lg text-[18px] font-semibold text-[#344054] transition duration-100 ease-linear hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}

function RadioCard({
  selected,
  title,
  description,
  onSelect,
}: {
  selected: boolean;
  title: string;
  description?: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex w-full items-start gap-3 rounded-lg border p-4 text-left transition duration-100 ease-linear ${
        selected
          ? "border-brand bg-[#f5f9ff] ring-1 ring-brand"
          : "border-[#d5dde2] bg-white hover:border-[#b6c2cf] hover:bg-[#fcfcfd]"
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
        <span className="block text-[15px] font-semibold text-[#101828]">{title}</span>
        {description && <span className="mt-0.5 block text-[13px] font-medium text-[#667085]">{description}</span>}
      </span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*  Stepper + summary                                                          */
/* -------------------------------------------------------------------------- */

type StepId =
  | "mode"
  | "flight"
  | "ticket"
  | "service"
  | "passenger"
  | "pickup"
  | "pickupSlot"
  | "delivery"
  | "deliverySlot"
  | "review";

const stepLabels: Record<StepId, string> = {
  mode: "Booking Mode",
  flight: "Flight Details",
  ticket: "Ticket Details",
  service: "Service",
  passenger: "Passenger Details",
  pickup: "Pickup Details",
  pickupSlot: "Pickup Slot",
  delivery: "Delivery Details",
  deliverySlot: "Delivery Slot",
  review: "Review Booking",
};

/**
 * Builds the step list for an assisted booking.
 * - Booking Mode only appears when the Agency can do both Individual and Group.
 * - Flight and Ticket come first; their labels are service-agnostic because the
 *   service isn't chosen until afterwards.
 * - Location and slot are paired per leg: pickup location → pickup slot, then
 *   delivery location → delivery slot.
 * - A2D has no door pickup, and its delivery follows flight arrival
 *   automatically, so it has neither slot step.
 */
function buildSteps({
  showModeStep,
  service,
}: {
  showModeStep: boolean;
  service: BookingService | "";
}): StepId[] {
  const resolved = service || "D2A";
  const steps: StepId[] = [];
  if (showModeStep) steps.push("mode");
  steps.push("flight", "ticket", "service", "passenger");
  if (resolved === "D2A" || resolved === "D2D") steps.push("pickup", "pickupSlot");
  if (resolved === "A2D" || resolved === "D2D") steps.push("delivery");
  if (resolved === "D2D") steps.push("deliverySlot");
  steps.push("review");
  return steps;
}

/**
 * Success state after an assisted booking is created. Reuses the existing
 * individual passenger tracking link — no separate Agency tracking flow.
 */
function BookingCreatedScreen({
  passengerName,
  isGroup,
  groupName,
  onBack,
  onCreateAnother,
}: {
  passengerName: string;
  isGroup: boolean;
  groupName: string;
  onBack: () => void;
  onCreateAnother: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const reference = "875011";
  const trackingLink = `flyplus.co/track/${reference}`;

  const copyLink = async () => {
    await navigator.clipboard?.writeText(`https://${trackingLink}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center" style={{ fontFamily: "var(--font-ui)" }}>
      <div className="w-full max-w-[520px] rounded-2xl border border-[#eaecf0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#ecfdf3] text-[#12b76a]">
          <Check width={28} height={28} />
        </span>
        <h1 className="mt-5 text-[20px] font-semibold text-[#101828]">Booking Created Successfully</h1>
        <p className="mt-2 text-[14px] font-medium text-[#667085]">
          The booking has been created for {(isGroup ? groupName : passengerName) || "the passenger"}.
        </p>

        <div className="mt-6 rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-4 text-left">
          <p className="text-[13px] font-semibold text-[#344054]">
            {isGroup
              ? "The tracking link is ready to share with the Group Representative."
              : "The passenger tracking link is ready to share."}
          </p>
          {isGroup && (
            <p className="mt-1 text-[12px] font-medium text-[#667085]">
              Group bookings continue through {passengerName || "the Group Representative"}, who coordinates
              tracking on behalf of the group.
            </p>
          )}
          <div className="mt-3 flex items-center gap-3 rounded-lg border border-[#eaecf0] bg-white px-3 py-2.5">
            <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#22292f]">{trackingLink}</p>
            <SecondaryButton onClick={copyLink} className="h-8 shrink-0 px-3 text-[13px]">
              {copied ? "Copied" : "Copy link"}
            </SecondaryButton>
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-2.5">
          <SecondaryButton onClick={onBack}>Back to bookings</SecondaryButton>
          <PrimaryButton onClick={onCreateAnother}>Create another</PrimaryButton>
        </div>
      </div>
    </div>
  );
}

/** "2 people | 1 bag" — the icon pair used in both the sidebar and the review step. */
function PassengerCount({ people, bags }: { people: string; bags: string }) {
  if (!people && !bags) return null;
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-flex items-center gap-1.5">
        {people || "—"}
        <Users className="h-4 w-4 text-[#344054]" aria-hidden="true" />
      </span>
      <span className="text-[#d0d5dd]">|</span>
      <span className="inline-flex items-center gap-1.5">
        {bags || "—"}
        <Luggage className="h-4 w-4 text-[#344054]" aria-hidden="true" />
      </span>
    </span>
  );
}

function SummaryRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="shrink-0 text-[13px] font-medium text-[#667085]">{label}</span>
      <span className="min-w-0 text-right text-[13px] font-semibold text-[#22292f]">
        {value || <span className="font-medium text-[#98a2b3]">—</span>}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

type BookingType = "Individual" | "Group";

const serviceDescriptions: Record<BookingService, string> = {
  D2A: "Baggage collected from the passenger's door and taken to the airport.",
  A2D: "Baggage collected at the airport and delivered to the passenger's door.",
  D2D: "Baggage collected and delivered door to door — no flight required.",
};

/* -------------------------------------------------------------------------- */
/*  Board                                                                       */
/* -------------------------------------------------------------------------- */

export function AddBookingBoard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [servicePolicyAccepted, setServicePolicyAccepted] = useState(false);
  const [airlineInstructionsAccepted, setAirlineInstructionsAccepted] = useState(false);

  const [bookingType, setBookingType] = useState<BookingType>("Individual");
  const [service, setService] = useState<BookingService | "">("");

  const [flightCode, setFlightCode] = useState("");
  const [flightDate, setFlightDate] = useState("");
  const [eTicket, setETicket] = useState("");
  const [pnr, setPnr] = useState("");
  const [travelClass, setTravelClass] = useState("");

  const [dropoff, setDropoff] = useState("");
  const [pickup, setPickup] = useState("");
  const [pickupTimeSlot, setPickupTimeSlot] = useState("");
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState("");

  const [email, setEmail] = useState("");
  const [phoneCode, setPhoneCode] = useState("+966");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [bags, setBags] = useState("1");
  const [totalPassengers, setTotalPassengers] = useState("1");
  const [groupName, setGroupName] = useState("");
  const [groupRepresentative, setGroupRepresentative] = useState("");
  const [groupEmail, setGroupEmail] = useState("");
  const [groupPhoneCode, setGroupPhoneCode] = useState("+971");
  const [groupPhone, setGroupPhone] = useState("");
  const [groupBags, setGroupBags] = useState("1");
  const [groupPeople, setGroupPeople] = useState("1");
  const [groupManifest, setGroupManifest] = useState<UploadedFile[]>([]);
  const [groupDocuments, setGroupDocuments] = useState<UploadedFile[]>([]);

  /**
   * Attribution and capabilities come from the Agency the booking is made for.
   * An Agent is locked to their own Agency (§6); a Central Admin books on behalf
   * of any Agency, so they get to choose it.
   */
  const [agencyName, setAgencyName] = useState(CURRENT_SESSION.agency);
  const agency = useMemo(
    () => TRAVEL_AGENCIES.find((item) => item.agency === agencyName),
    [agencyName],
  );
  const capabilities = agency?.capabilities ?? travelAgencyCapabilities;

  /** Switching Agency restarts the flow — its capabilities re-shape the steps. */
  const changeAgency = (next: string) => {
    setAgencyName(next);
    setService("");
    setBookingType("Individual");
    setStep(1);
  };
  const showModeStep = capabilities.individualBooking && capabilities.groupBooking;
  const availableServices = useMemo(
    () =>
      (["D2A", "A2D", "D2D"] as const).filter((option) =>
        option === "D2A" ? capabilities.d2a : option === "A2D" ? capabilities.a2d : capabilities.d2d,
      ),
    [capabilities],
  );

  const isGroupBooking = showModeStep && bookingType === "Group";
  /** D2A picks up at the door; A2D delivers to the door; D2D does both. */
  const needsPickup = service === "D2A" || service === "D2D";
  const needsDelivery = service === "A2D" || service === "D2D";
  const summaryPeople = isGroupBooking ? groupPeople : totalPassengers;
  const summaryBags = isGroupBooking ? groupBags : bags;
  const summaryAddress = [needsPickup ? pickup : "", needsDelivery ? dropoff : ""]
    .filter(Boolean)
    .join(" \u2192 ");

  const steps = useMemo(() => buildSteps({ showModeStep, service }), [showModeStep, service]);
  const stepNames = steps.map((id) => stepLabels[id]);
  const currentStep = steps[step - 1];
  const isReviewStep = currentStep === "review";

  const canContinue = useMemo(() => {
    switch (currentStep) {
      case "mode":
        return !!bookingType;
      case "service":
        return !!service;
      case "flight":
        return flightCode.trim() !== "" && flightDate.trim() !== "";
      case "ticket":
        return eTicket.trim() !== "" && pnr.trim() !== "" && travelClass !== "";
      case "pickup":
        return pickup.trim() !== "";
      case "delivery":
        return dropoff.trim() !== "";
      case "passenger":
        if (isGroupBooking) {
          return (
            groupName.trim() !== "" &&
            groupRepresentative.trim() !== "" &&
            groupEmail.trim() !== "" &&
            groupPhone.trim() !== "" &&
            groupBags !== "" &&
            groupPeople !== "" &&
            groupManifest.length > 0
          );
        }
        return (
          email.trim() !== "" &&
          phone.trim() !== "" &&
          name.trim() !== "" &&
          bags !== "" &&
          totalPassengers !== ""
        );
      case "pickupSlot":
        return pickupTimeSlot !== "";
      case "deliverySlot":
        return deliveryTimeSlot !== "";
      default:
        return true;
    }
  }, [currentStep, bookingType, service, flightCode, flightDate, eTicket, pnr, travelClass, needsPickup, needsDelivery, isGroupBooking, dropoff, pickup, pickupTimeSlot, deliveryTimeSlot, email, phone, name, bags, totalPassengers, groupName, groupRepresentative, groupEmail, groupPhone, groupBags, groupPeople, groupManifest]);

  const passengerName = isGroupBooking ? groupRepresentative : name;

  const base = 125;
  const vat = 125;
  const discount = 125;
  const total = 125;

  const handlePrimary = () => {
    if (step < stepNames.length) {
      setStep((s) => s + 1);
      return;
    }
    setAcceptModalOpen(true);
  };

  const handleAcceptTerms = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setAcceptModalOpen(false);
      setSubmitted(true);
    }, 900);
  };

  if (submitted) {
    return (
      <BookingCreatedScreen
        passengerName={passengerName}
        isGroup={isGroupBooking}
        groupName={groupName}
        onBack={() => router.push("/agency-booking")}
        onCreateAnother={() => {
          setSubmitted(false);
          setStep(1);
        }}
      />
    );
  }

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Header */}
      <div className="mb-5 border-b border-[#eaecf0] pb-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold text-[#101828]">Create Booking</h1>
            <p className="mt-1 text-[14px] font-medium text-[#667085]">
              Create a booking on behalf of a passenger.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
            {step === 1 ? (
              <SecondaryButton onClick={() => router.push("/agency-booking")}>Cancel</SecondaryButton>
            ) : (
              <SecondaryButton onClick={() => setStep((s) => s - 1)}>Back</SecondaryButton>
            )}
            <PrimaryButton onClick={handlePrimary} disabled={!canContinue || submitting}>
              {submitting ? "Creating…" : isReviewStep ? "Create Booking" : "Continue"}
            </PrimaryButton>
          </div>
        </div>
        <div className="mt-4 min-w-0">
          <FlowStepper step={step} stepNames={stepNames} />
        </div>
      </div>

      <div className={`grid gap-5 ${isReviewStep ? "" : "xl:grid-cols-[minmax(0,1fr)_360px]"}`}>
        <main className="min-w-0">
          <div className="grid gap-4">
            {currentStep === "mode" && <BookingTypeStep value={bookingType} onChange={setBookingType} />}
            {currentStep === "service" && (
              <ServiceStep value={service} onChange={setService} options={availableServices} />
            )}
            {currentStep === "flight" && (
              <FlightDetailsStep code={flightCode} setCode={setFlightCode} date={flightDate} setDate={setFlightDate} />
            )}
            {currentStep === "ticket" && (
              <TicketDetailsStep
                eTicket={eTicket}
                setETicket={setETicket}
                pnr={pnr}
                setPnr={setPnr}
                travelClass={travelClass}
                setTravelClass={setTravelClass}
              />
            )}
            {currentStep === "pickup" && (
              <LocationDetailsStep
                title="Pickup Details"
                description="Where should we collect the passenger's baggage?"
                label="Pickup location (Hotel/Address)"
                value={pickup}
                onChange={setPickup}
              />
            )}
            {currentStep === "delivery" && (
              <LocationDetailsStep
                title="Delivery Details"
                description="Where should we deliver the passenger's baggage?"
                label="Delivery location (Hotel/Address)"
                value={dropoff}
                onChange={setDropoff}
              />
            )}
            {currentStep === "passenger" && isGroupBooking && (
              <GroupBookingDetailsStep
                groupName={groupName}
                setGroupName={setGroupName}
                representative={groupRepresentative}
                setRepresentative={setGroupRepresentative}
                email={groupEmail}
                setEmail={setGroupEmail}
                phoneCode={groupPhoneCode}
                setPhoneCode={setGroupPhoneCode}
                phone={groupPhone}
                setPhone={setGroupPhone}
                bags={groupBags}
                setBags={setGroupBags}
                people={groupPeople}
                setPeople={setGroupPeople}
                manifest={groupManifest}
                setManifest={setGroupManifest}
                documents={groupDocuments}
                setDocuments={setGroupDocuments}
              />
            )}
            {currentStep === "passenger" && !isGroupBooking && service && (
              <BookingDetailsStep
                service={service}
                email={email}
                setEmail={setEmail}
                phoneCode={phoneCode}
                setPhoneCode={setPhoneCode}
                phone={phone}
                setPhone={setPhone}
                name={name}
                setName={setName}
                bags={bags}
                setBags={setBags}
                totalPassengers={totalPassengers}
                setTotalPassengers={setTotalPassengers}
              />
            )}
            {currentStep === "pickupSlot" && (
              <TimeSlotStep
                title="Pickup Slot"
                label="Pickup Time Slot"
                description="When should the driver collect the baggage?"
                timeSlot={pickupTimeSlot}
                setTimeSlot={setPickupTimeSlot}
              />
            )}
            {currentStep === "deliverySlot" && (
              <TimeSlotStep
                title="Delivery Slot"
                label="Delivery Time Slot"
                description="When should the baggage be delivered?"
                timeSlot={deliveryTimeSlot}
                setTimeSlot={setDeliveryTimeSlot}
              />
            )}
            {isReviewStep && service && (
              <ReviewStep
                base={base}
                vat={vat}
                discount={discount}
                total={total}
                data={{
                  bookingMode: showModeStep ? bookingType : "Individual",
                  service,
                  agency: agencyName,
                  createdBy: CURRENT_SESSION.agentName,
                  bookingChannel: CURRENT_SESSION.bookingChannel,
                  email: isGroupBooking ? groupEmail : email,
                  phone: isGroupBooking
                    ? groupPhone
                      ? `${groupPhoneCode} ${groupPhone}`
                      : ""
                    : phone
                      ? `${phoneCode} ${phone}`
                      : "",
                  name: passengerName,
                  bags: isGroupBooking ? groupBags : bags,
                  totalPassengers: isGroupBooking ? groupPeople : totalPassengers,
                  flightCode,
                  flightDate,
                  eTicket,
                  pnr,
                  travelClass,
                  dropoff,
                  pickup,
                  pickupTimeSlot,
                  deliveryTimeSlot,
                  needsPickup,
                  needsDelivery,
                }}
              />
            )}
          </div>
        </main>

        {!isReviewStep && (
        <aside className="grid h-fit gap-4">
          {/* Live summary */}
          <section className="rounded-lg border border-[#eaecf0] bg-white p-4">
            <h2 className="text-[15px] font-semibold text-[#22292f]">Review Booking</h2>
            <div className="mt-4 grid gap-2.5">
              {showModeStep && <SummaryRow label="Mode" value={bookingType} />}
              <SummaryRow
                label="Flight Code, Date"
                value={[flightCode, flightDate].filter(Boolean).join(" | ")}
              />
              <SummaryRow label="PNR, Travel class" value={[pnr, travelClass].filter(Boolean).join(", ")} />
              <SummaryRow
                label="Service"
                value={service ? `${service} · ${bookingServiceLabels[service]}` : ""}
              />
              <SummaryRow label="Passenger Details" value={<PassengerCount people={summaryPeople} bags={summaryBags} />} />
              <SummaryRow label="Address" value={summaryAddress} />
              {steps.includes("pickupSlot") && <SummaryRow label="Pickup Slot" value={pickupTimeSlot} />}
              {steps.includes("deliverySlot") && <SummaryRow label="Delivery Slot" value={deliveryTimeSlot} />}
            </div>

            <div className="mt-4 grid gap-2.5 border-t border-[#eaecf0] pt-4">
              <p className="text-[12px] font-semibold text-[#344054]">Booking source</p>
              {isCentralAdmin ? (
                <label className="grid gap-1.5">
                  <span className="text-[13px] font-medium text-[#667085]">Booking for Agency</span>
                  <div className="relative">
                    <select
                      value={agencyName}
                      onChange={(event) => changeAgency(event.target.value)}
                      className="h-9 w-full appearance-none rounded-lg bg-white pl-3 pr-9 text-[13px] font-semibold text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus:ring-2 focus:ring-brand"
                    >
                      {TRAVEL_AGENCIES.map((item) => (
                        <option key={item.agency} value={item.agency}>
                          {item.agency} · {item.agencyType}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      width={14}
                      height={14}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]"
                    />
                  </div>
                </label>
              ) : (
                <SummaryRow label="Agency" value={agencyName} />
              )}
              <SummaryRow label="Created by" value={CURRENT_SESSION.agentName} />
              <SummaryRow label="Channel" value={CURRENT_SESSION.bookingChannel} />
            </div>

          </section>

          {isGroupBooking && currentStep === "passenger" && <GroupManifestGuidanceCard />}
        </aside>
        )}
      </div>

      <ConfirmBookingModal
        open={acceptModalOpen}
        onOpenChange={setAcceptModalOpen}
        servicePolicyAccepted={servicePolicyAccepted}
        onServicePolicyAccepted={setServicePolicyAccepted}
        airlineInstructionsAccepted={airlineInstructionsAccepted}
        onAirlineInstructionsAccepted={setAirlineInstructionsAccepted}
        onConfirm={handleAcceptTerms}
        isSubmitting={submitting}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Steps                                                                       */
/* -------------------------------------------------------------------------- */

function BookingTypeStep({ value, onChange }: { value: BookingType; onChange: (v: BookingType) => void }) {
  return (
    <Section title="Booking Mode" description="Who is this booking for?">
      <div className="grid gap-3 sm:grid-cols-2">
        <RadioCard
          selected={value === "Individual"}
          title="Individual"
          description="A single passenger booking"
          onSelect={() => onChange("Individual")}
        />
        <RadioCard
          selected={value === "Group"}
          title="Group"
          description="Multiple passengers under one booking"
          onSelect={() => onChange("Group")}
        />
      </div>
    </Section>
  );
}

function ServiceStep({
  value,
  onChange,
  options,
}: {
  value: BookingService | "";
  onChange: (v: BookingService) => void;
  options: readonly BookingService[];
}) {
  return (
    <Section title="Service" description="Select the service required for this passenger.">
      <div className="grid gap-3">
        {options.map((option) => (
          <RadioCard
            key={option}
            selected={value === option}
            title={`${bookingServiceLabels[option]} (${option})`}
            description={serviceDescriptions[option]}
            onSelect={() => onChange(option)}
          />
        ))}
      </div>
    </Section>
  );
}

function FlightDetailsStep({
  code,
  setCode,
  date,
  setDate,
}: {
  code: string;
  setCode: (v: string) => void;
  date: string;
  setDate: (v: string) => void;
}) {
  return (
    <Section title="Flight Details" description="Enter the passenger's flight for this booking.">
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldControl label="Flight Code" required>
          <TextInput value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g., AH 7500" />
        </FieldControl>
        <FieldControl label="Flight Date" required>
          <DateInput value={date} onChange={setDate} />
        </FieldControl>
      </div>
    </Section>
  );
}

const TRAVEL_CLASSES = ["Economy", "Premium Economy", "Business", "First"];

function TicketDetailsStep({
  eTicket,
  setETicket,
  pnr,
  setPnr,
  travelClass,
  setTravelClass,
}: {
  eTicket: string;
  setETicket: (v: string) => void;
  pnr: string;
  setPnr: (v: string) => void;
  travelClass: string;
  setTravelClass: (v: string) => void;
}) {
  return (
    <Section title="Ticket Details" description="Enter the passenger's ticket reference and travel class.">
      <div className="grid gap-4 sm:grid-cols-3">
        <FieldControl label="E-ticket Number" required>
          <TextInput value={eTicket} onChange={(e) => setETicket(e.target.value)} placeholder="e.g., 065-2412345678" />
        </FieldControl>
        <FieldControl label="PNR" required>
          <TextInput value={pnr} onChange={(e) => setPnr(e.target.value.toUpperCase())} placeholder="e.g., YG1986" />
        </FieldControl>
        <FieldControl label="Travel Class" required>
          <div className="relative">
            <select
              value={travelClass}
              onChange={(e) => setTravelClass(e.target.value)}
              className={`h-10 w-full appearance-none rounded-lg bg-white pl-3 pr-10 text-[14px] font-medium outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus:ring-2 focus:ring-brand ${travelClass ? "text-[#22292f]" : "text-[#98a2b3]"}`}
            >
              <option value="" disabled>
                Select travel class
              </option>
              {TRAVEL_CLASSES.map((option) => (
                <option key={option} value={option} className="text-[#22292f]">
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown width={16} height={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
          </div>
        </FieldControl>
      </div>
    </Section>
  );
}

function LocationField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <FieldControl label={label} required>
      <TextInput value={value} onChange={(e) => onChange(e.target.value)} placeholder="Search for a hotel or enter an address" />
      <button type="button" className="mt-0.5 w-fit text-[13px] font-semibold text-brand hover:brightness-90">
        + Add new address
      </button>
    </FieldControl>
  );
}

function LocationDetailsStep({
  title,
  description,
  label,
  value,
  onChange,
}: {
  title: string;
  description: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="grid gap-4">
      <Section title={title} description={description}>
        <LocationField label={label} value={value} onChange={onChange} />
      </Section>
    </div>
  );
}

function TimeSlotStep({
  title,
  label,
  description,
  timeSlot,
  setTimeSlot,
}: {
  title: string;
  label: string;
  description: string;
  timeSlot: string;
  setTimeSlot: (v: string) => void;
}) {
  const timeSlots = [
    "08:00 AM - 10:00 AM",
    "10:00 AM - 12:00 PM",
    "12:00 PM - 02:00 PM",
    "02:00 PM - 04:00 PM",
    "04:00 PM - 06:00 PM",
  ];

  return (
    <div className="grid gap-4">
      <Section title={title} description={description}>
        <FieldControl label={label} required className="max-w-[420px]">
          <div className="relative">
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className={`h-10 w-full appearance-none rounded-lg bg-white pl-3 pr-10 text-[14px] font-medium outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus:ring-2 focus:ring-brand ${timeSlot ? "text-[#22292f]" : "text-[#98a2b3]"}`}
            >
              <option value="" disabled>
                Select time slot
              </option>
              {timeSlots.map((slot) => (
                <option key={slot} value={slot} className="text-[#22292f]">
                  {slot}
                </option>
              ))}
            </select>
            <ChevronDown width={16} height={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
          </div>
        </FieldControl>
      </Section>
    </div>
  );
}

const MAX_UPLOAD_FILES = 5;
const MAX_UPLOAD_BYTES = 100 * 1024 * 1024;
const UPLOAD_ACCEPT = ".csv,.xls,.xlsx,.pdf,.zip";

interface UploadedFile {
  id: string;
  name: string;
  size: number;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)}MB`;
}

/** Drop zone backed by a real file input. Reports accepted files and rejection reasons. */
function UploadBox({
  title,
  description,
  files,
  onFilesChange,
}: {
  title: string;
  description: string;
  files: UploadedFile[];
  onFilesChange: (next: UploadedFile[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const addFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;

    const tooLarge: string[] = [];
    const accepted: UploadedFile[] = [];

    Array.from(incoming).forEach((file) => {
      if (file.size > MAX_UPLOAD_BYTES) {
        tooLarge.push(file.name);
        return;
      }
      if (files.some((existing) => existing.name === file.name && existing.size === file.size)) return;
      accepted.push({ id: `${file.name}-${file.size}-${file.lastModified}`, name: file.name, size: file.size });
    });

    const room = MAX_UPLOAD_FILES - files.length;
    const kept = accepted.slice(0, Math.max(0, room));

    const messages: string[] = [];
    if (tooLarge.length > 0) messages.push(`${tooLarge.join(", ")} exceeds the 100MB limit.`);
    if (accepted.length > kept.length) messages.push(`Only ${MAX_UPLOAD_FILES} files can be uploaded.`);
    setError(messages.join(" "));

    if (kept.length > 0) onFilesChange([...files, ...kept]);
  };

  return (
    <div className="grid gap-2">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
      >
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`flex min-h-[140px] w-full flex-col items-center justify-center rounded-xl border border-dashed p-5 text-center transition duration-100 ease-linear hover:border-brand hover:bg-[#f5f9ff] ${
            dragging ? "border-brand bg-[#f5f9ff]" : "border-[#d0d5dd] bg-[#fcfcfd]"
          }`}
        >
          <span className="grid size-11 place-items-center rounded-full border border-[#d0d5dd] bg-white text-[#667085]">
            <Upload width={18} height={18} />
          </span>
          <span className="mt-4 text-[14px] font-semibold text-[#22292f]">{title}</span>
          <span className="mt-1 text-[13px] font-medium text-[#667085]">{description}</span>
          <span className="mt-2 text-[12px] font-medium text-[#98a2b3]">
            CSV, Excel, PDF · Max {MAX_UPLOAD_FILES} files · Up to 100MB
          </span>
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={UPLOAD_ACCEPT}
          className="sr-only"
          aria-label={title}
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {error && <p className="text-[12px] font-medium text-[#b42318]">{error}</p>}

      {files.length > 0 && (
        <div className="grid gap-2">
          {files.map((file) => (
            <UploadedFileRow
              key={file.id}
              name={file.name}
              size={formatFileSize(file.size)}
              onRemove={() => onFilesChange(files.filter((item) => item.id !== file.id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function UploadedFileRow({ name, size, onRemove }: { name: string; size: string; onRemove: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-[#eaecf0] bg-white p-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-[#eaecf0] bg-[#f9fafb] text-[#667085]">
          <FileText width={18} height={18} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[14px] font-semibold text-[#22292f]">{name}</p>
          <p className="mt-0.5 text-[12px] font-medium text-[#667085]">{size}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${name}`}
        className="shrink-0 rounded-md px-2 text-[20px] leading-none text-[#98a2b3] transition duration-100 ease-linear hover:bg-[#f2f4f7] hover:text-[#344054]"
      >
        ×
      </button>
    </div>
  );
}

function GroupManifestGuidanceCard() {
  return (
    <section className="rounded-xl border border-[#eaecf0] bg-[#f9fafb] p-4">
      <p className="text-[14px] font-semibold leading-6 text-[#101828]">
        Upload a CSV, PDF or Excel file using the standard template. Each row should represent one passenger.
      </p>
      <p className="mt-3 text-[13px] font-medium leading-5 text-[#667085]">
        Ensure all required fields are filled correctly, including name, passport number, flight details, and PNR for each passenger.
      </p>
      <button type="button" className="mt-4 text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-90">
        Download Template
      </button>
      <p className="mt-4 border-t border-[#eaecf0] pt-4 text-[12px] font-medium leading-5 text-[#8aa0b2]">
        Note: If you don't have a PNR per passenger, you may enter the group PNR for each passenger.
      </p>
    </section>
  );
}

function GroupBookingDetailsStep(props: {
  groupName: string;
  setGroupName: (v: string) => void;
  representative: string;
  setRepresentative: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  phoneCode: string;
  setPhoneCode: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  bags: string;
  setBags: (v: string) => void;
  people: string;
  setPeople: (v: string) => void;
  manifest: UploadedFile[];
  setManifest: (next: UploadedFile[]) => void;
  documents: UploadedFile[];
  setDocuments: (next: UploadedFile[]) => void;
}) {
  return (
    <Section title="Booking Details" description="Group representative details, baggage count, and passenger manifest.">
      <div className="grid gap-5">
          <div className="grid gap-5 md:grid-cols-2">
            <FieldControl label="Group Name" required>
              <TextInput value={props.groupName} onChange={(e) => props.setGroupName(e.target.value)} placeholder="Enter group name" />
            </FieldControl>
            <FieldControl label="Group Representative Name" required>
              <TextInput value={props.representative} onChange={(e) => props.setRepresentative(e.target.value)} placeholder="Enter full name" />
            </FieldControl>
            <FieldControl label="Representative Email Address" required>
              <TextInput
                type="email"
                value={props.email}
                onChange={(e) => props.setEmail(e.target.value)}
                placeholder="Enter representative email address"
              />
            </FieldControl>
            <FieldControl label="Representative Phone Number" required>
              <div className="grid gap-2 sm:grid-cols-[110px_1fr]">
                <div className="relative">
                  <select
                    value={props.phoneCode}
                    onChange={(e) => props.setPhoneCode(e.target.value)}
                    className="h-10 w-full appearance-none rounded-lg bg-white pl-3 pr-9 text-[14px] font-semibold text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset focus:ring-2 focus:ring-brand"
                  >
                    <option value="+971">+971</option>
                    <option value="+966">+966</option>
                    <option value="+973">+973</option>
                    <option value="+974">+974</option>
                    <option value="+965">+965</option>
                  </select>
                  <ChevronDown width={14} height={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
                </div>
                <TextInput value={props.phone} onChange={(e) => props.setPhone(e.target.value)} placeholder="(555) 000-0000" />
              </div>
            </FieldControl>
            <FieldControl label="Number of Bags" required>
              <Counter value={props.bags} onChange={props.setBags} min={1} label="number of bags" />
            </FieldControl>
            <FieldControl label="Total People in Group" required>
              <Counter value={props.people} onChange={props.setPeople} min={1} label="total people in group" />
            </FieldControl>
          </div>

          <p className="text-[12px] font-medium text-[#667085]">Baggage will be delivered after flight arrival automatically.</p>

          <FieldControl label="Passengers List" required>
            <UploadBox
              title="Upload passenger list (manifest) for this group"
              description="Drag and drop or click to browse"
              files={props.manifest}
              onFilesChange={props.setManifest}
            />
          </FieldControl>

          <div className="grid gap-2">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[14px] font-semibold text-[#344054]">Supported Documents</p>
              <span className="text-[13px] font-semibold text-[#98a2b3]">Optional</span>
            </div>
            <UploadBox
              title="Upload supporting documents for this group"
              description="Drag and drop or click to browse"
              files={props.documents}
              onFilesChange={props.setDocuments}
            />
          </div>

          {(props.manifest.length > 0 || props.documents.length > 0) && (
            <SecondaryButton
              className="w-fit"
              onClick={() => {
                props.setManifest([]);
                props.setDocuments([]);
              }}
            >
              Remove all files
            </SecondaryButton>
          )}
      </div>
    </Section>
  );
}

function BookingDetailsStep(props: {
  service: BookingService;
  email: string;
  setEmail: (v: string) => void;
  phoneCode: string;
  setPhoneCode: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  name: string;
  setName: (v: string) => void;
  bags: string;
  setBags: (v: string) => void;
  totalPassengers: string;
  setTotalPassengers: (v: string) => void;
}) {
  return (
    <Section
      title="Passenger Details"
      description="Enter the details of the passenger for whom you are creating this booking."
    >
      <div className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldControl label="Email address" required>
            <TextInput
              type="email"
              value={props.email}
              onChange={(e) => props.setEmail(e.target.value)}
              placeholder="Enter passenger email address"
            />
          </FieldControl>
          <FieldControl label="Passenger phone number" required>
            <div className="grid gap-2 sm:grid-cols-[110px_1fr]">
              <div className="relative">
                <select
                  value={props.phoneCode}
                  onChange={(e) => props.setPhoneCode(e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg bg-white pl-3 pr-9 text-[14px] font-semibold text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset focus:ring-2 focus:ring-brand"
                >
                  <option value="+966">+966</option>
                  <option value="+971">+971</option>
                  <option value="+973">+973</option>
                  <option value="+974">+974</option>
                  <option value="+965">+965</option>
                </select>
                <ChevronDown width={14} height={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
              </div>
              <TextInput value={props.phone} onChange={(e) => props.setPhone(e.target.value)} placeholder="(555) 000-0000" />
            </div>
          </FieldControl>
        </div>

        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_max-content_max-content]">
          <FieldControl label="Passenger Name" required>
            <TextInput value={props.name} onChange={(e) => props.setName(e.target.value)} placeholder="Enter full name" />
          </FieldControl>

          <FieldControl label="Total Passengers" required>
            <Counter value={props.totalPassengers} onChange={props.setTotalPassengers} min={1} label="total passengers" />
          </FieldControl>

          <FieldControl label="Number of bags" required>
            <Counter value={props.bags} onChange={props.setBags} min={1} label="number of bags" />
          </FieldControl>
        </div>

        <p className="text-[12px] font-medium text-[#667085]">
          {props.service === "A2D"
            ? "Baggage will be delivered after flight arrival automatically."
            : props.service === "D2A"
              ? "Baggage will be collected before the flight and checked in at the airport."
              : "Baggage will be collected and delivered between the selected addresses."}
        </p>
      </div>
    </Section>
  );
}

interface ReviewData {
  bookingMode: string;
  service: BookingService;
  agency: string;
  createdBy: string;
  bookingChannel: string;
  email: string;
  phone: string;
  name: string;
  bags: string;
  totalPassengers: string;
  flightCode: string;
  flightDate: string;
  eTicket: string;
  pnr: string;
  travelClass: string;
  dropoff: string;
  pickup: string;
  pickupTimeSlot: string;
  deliveryTimeSlot: string;
  needsPickup: boolean;
  needsDelivery: boolean;
}

function ReviewStep({ base, vat, discount, total, data }: { base: number; vat: number; discount: number; total: number; data: ReviewData }) {
  const totalPassengers = Number(data.totalPassengers || 1);
  return (
    <div className="grid gap-4">
      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[16px] font-semibold text-brand">Review Booking</h2>
        <p className="mt-1 text-[13px] font-medium text-[#667085]">
          Review the passenger and service details before confirming the booking.
        </p>

        <div className="mt-6 grid gap-5">
          <ReviewGrid>
            <ReviewItem label="Passenger Name" value={data.name} />
            <ReviewItem label="Email Address" value={data.email} />
            <ReviewItem label="Phone Number" value={data.phone} />
          </ReviewGrid>

          <ReviewGrid className="border-t border-dashed border-[#d5dde2] pt-5">
            <ReviewItem label="Booking Mode" value={data.bookingMode} />
            <ReviewItem label="Service" value={`${data.service} · ${bookingServiceLabels[data.service]}`} />
            <ReviewItem label="Total Passengers" value={String(totalPassengers)} />
            <ReviewItem label="Number of Bags" value={data.bags} />
          </ReviewGrid>

          <ReviewGrid className="border-t border-dashed border-[#d5dde2] pt-5">
            <ReviewItem label="Flight Code" value={data.flightCode} />
            <ReviewItem label="Flight Date" value={data.flightDate} />
            <ReviewItem label="E-ticket Number" value={data.eTicket} />
            <ReviewItem label="PNR" value={data.pnr} />
            <ReviewItem label="Travel Class" value={data.travelClass} />
          </ReviewGrid>

          <ReviewGrid className="border-t border-dashed border-[#d5dde2] pt-5">
            {data.needsPickup && <ReviewItem label="Pickup location (Hotel/Address)" value={data.pickup} span2 />}
            {data.pickupTimeSlot && <ReviewItem label="Pickup Slot" value={data.pickupTimeSlot} span2 />}
            {data.needsDelivery && <ReviewItem label="Delivery location (Hotel/Address)" value={data.dropoff} span2 />}
            {data.deliveryTimeSlot && <ReviewItem label="Delivery Slot" value={data.deliveryTimeSlot} span2 />}
          </ReviewGrid>
        </div>
      </section>

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[16px] font-semibold text-brand">Booking Source</h2>
        <p className="mt-1 text-[13px] font-medium text-[#667085]">
          Recorded automatically from your account — the passenger is stored separately.
        </p>
        <ReviewGrid className="mt-6">
          <ReviewItem label="Agency" value={data.agency} />
          <ReviewItem label="Created By" value={data.createdBy} />
          <ReviewItem label="Booking Channel" value={data.bookingChannel} />
        </ReviewGrid>
      </section>

      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[16px] font-semibold text-brand">Payment</h2>
        <div className="mt-6 rounded-lg border border-[#eaecf0] bg-[#f9fafb] px-4 py-3">
          <PaymentRow label="Base Price" amount={base} />
          <PaymentRow label="VAT" amount={vat} />
          <PaymentRow label="Discount" amount={discount} />
          <div className="mt-3 flex items-center justify-between border-t border-[#eaecf0] pt-3">
            <span className="text-[14px] font-semibold text-[#101828]">Total Charges</span>
            <CurrencyAmount amount={total} className="text-[14px] font-semibold text-[#101828]" />
          </div>
        </div>
      </section>
    </div>
  );
}

function ReviewGrid({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`grid grid-cols-1 gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-4 ${className}`}>{children}</div>;
}

function ReviewItem({ label, value, span2 }: { label: string; value: string; span2?: boolean }) {
  return (
    <div className={`min-w-0 ${span2 ? "col-span-2" : ""}`}>
      <p className="text-[13px] font-medium text-[#98a2b3]">{label}</p>
      <p className="mt-1 truncate text-[14px] font-semibold text-[#101828]">
        {value || <span className="font-medium text-[#98a2b3]">—</span>}
      </p>
    </div>
  );
}

function PaymentRow({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-[14px] font-medium text-[#667085]">{label}</span>
      <CurrencyAmount amount={amount} className="text-[14px] font-medium text-[#344054]" />
    </div>
  );
}

function CurrencyAmount({ amount, className = "" }: { amount: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      {amount.toLocaleString()}
      <SarIcon className="h-3.5 w-3" />
    </span>
  );
}

function SarIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 67 75" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M39.0264 10.8058C41.8394 7.64808 43.5682 6.23042 46.9637 4.43809V57.0198L39.0264 58.66V10.8058Z" fill="currentColor" />
      <path d="M64.387 37.2414C66.0325 33.7681 66.2261 32.2244 66.6667 28.6613L5.82523 41.8724C4.38244 45.0862 3.91802 46.8827 3.69568 50.0733L64.387 37.2414Z" fill="currentColor" />
      <path d="M64.387 53.3469C66.0325 49.8736 66.2261 48.33 66.6667 44.7668L39.3168 50.5557C39.1232 53.7395 39.3455 55.3729 39.1232 58.5635L64.387 53.3469Z" fill="currentColor" />
      <path d="M64.387 69.4502C66.0325 65.9769 66.2261 64.4332 66.6667 60.8701L41.7367 66.2819C40.4783 68.0186 39.7039 70.913 39.1232 74.6668L64.387 69.4502Z" fill="currentColor" />
      <path d="M24.7973 63.9664C27.2172 60.9755 29.7339 57.2128 31.4762 54.1255L2.12954 60.4864C0.686757 63.7002 0.222341 65.4967 0 68.6872L24.7973 63.9664Z" fill="currentColor" />
      <path d="M23.539 6.3677C26.352 3.20999 28.0808 1.79233 31.4763 0V54.3184L23.539 55.9585V6.3677Z" fill="currentColor" />
    </svg>
  );
}

function ConfirmBookingModal({
  open,
  onOpenChange,
  servicePolicyAccepted,
  onServicePolicyAccepted,
  airlineInstructionsAccepted,
  onAirlineInstructionsAccepted,
  onConfirm,
  isSubmitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  servicePolicyAccepted: boolean;
  onServicePolicyAccepted: (checked: boolean) => void;
  airlineInstructionsAccepted: boolean;
  onAirlineInstructionsAccepted: (checked: boolean) => void;
  onConfirm: () => void;
  isSubmitting: boolean;
}) {
  const canAccept = servicePolicyAccepted && airlineInstructionsAccepted && !isSubmitting;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[760px] rounded-2xl p-0" showCloseButton>
        <DialogPanel className="p-6" scrollFade={false}>
          <div className="text-center">
            <h2 className="text-[22px] font-semibold tracking-[-0.01em] text-[#101828]">Confirm Booking</h2>
            <p className="mt-2 text-[15px] font-medium text-[#667085]">
              Are you sure you want to create this booking on behalf of the passenger?
            </p>
          </div>

          <div className="mt-7 grid gap-3">
            <PolicyCard
              title="General Service Policy"
              description="Review our complete service terms, cancellation policy, refund conditions, and baggage handling procedures."
              cta="View Service Policy"
            />
            <PolicyCard
              title="Airline Instructions"
              description="Important airline-specific requirements, baggage limits, prohibited items, and check-in procedures."
              cta="View Airline Instructions"
            />
          </div>

          <div className="mt-6 grid gap-3">
            <AgreementCheckbox
              checked={servicePolicyAccepted}
              onCheckedChange={onServicePolicyAccepted}
              label="I have reviewed and understand the General Service Policy including all terms, conditions, and cancellation procedures."
            />
            <AgreementCheckbox
              checked={airlineInstructionsAccepted}
              onCheckedChange={onAirlineInstructionsAccepted}
              label="I have reviewed the Airline Instructions and confirm that my baggage complies with all airline requirements and regulations."
            />
          </div>
        </DialogPanel>

        <DialogFooter className="gap-3 bg-white px-6 py-4">
          <DialogClose
            render={
              <SecondaryButton type="button" className="h-10 px-5">
                Back
              </SecondaryButton>
            }
          />
          <PrimaryButton type="button" className="h-10 px-5" disabled={!canAccept} onClick={onConfirm}>
            {isSubmitting ? "Creating…" : "Confirm Booking"}
          </PrimaryButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PolicyCard({ title, description, cta }: { title: string; description: string; cta: string }) {
  return (
    <article className="rounded-xl border border-[#d5dde2] bg-white p-4">
      <h3 className="text-[16px] font-semibold text-[#101828]">{title}</h3>
      <p className="mt-2 text-[14px] font-medium leading-6 text-[#667085]">{description}</p>
      <button
        type="button"
        className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-90"
      >
        {cta}
        <ArrowUpRight width={16} height={16} />
      </button>
    </article>
  );
}

function AgreementCheckbox({
  checked,
  onCheckedChange,
  label,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg p-1.5 transition duration-100 ease-linear hover:bg-[#f9fafb]">
      <Checkbox
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        className="mt-0.5 border-[#d0d5dd] data-checked:border-[#1570ef] data-checked:bg-[#1570ef]"
      />
      <span className="text-[14px] font-semibold leading-6 text-[#101828]">{label}</span>
    </label>
  );
}
