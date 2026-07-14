"use client";

import {
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Calendar, Check, ChevronDown, FileText, Upload } from "@/icons";
import { Checkbox } from "@/components/ui/checkbox";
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
  return (
    <div className="relative">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg bg-white pl-3 pr-10 text-[14px] font-medium text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear placeholder:text-[#98a2b3] focus:ring-2 focus:ring-brand"
      />
      <Calendar width={18} height={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
    </div>
  );
}

function NumberSelect({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-10 w-full appearance-none rounded-lg bg-white pl-3 pr-10 text-[14px] font-medium outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus:ring-2 focus:ring-brand ${value ? "text-[#22292f]" : "text-[#98a2b3]"}`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {Array.from({ length: 15 }).map((_, i) => (
          <option key={i + 1} value={String(i + 1)} className="text-[#22292f]">
            {i + 1}
          </option>
        ))}
      </select>
      <ChevronDown width={16} height={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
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

const DEFAULT_STEP_NAMES = [
  "Booking Type",
  "Baggage Service",
  "Flight Details",
  "Location Details",
  "Booking Details",
  "Summary",
];

const DEPARTURE_STEP_NAMES = [
  "Booking Type",
  "Baggage Service",
  "Flight Details",
  "Location Details",
  "Time Details",
  "Summary",
];

const GROUP_STEP_NAMES = [
  "Booking Type",
  "Baggage Service",
  "Flight & Location",
  "Booking Details",
  "Summary",
];

const GROUP_DEPARTURE_STEP_NAMES = [
  "Booking Type",
  "Baggage Service",
  "Flight & Location",
  "Booking Details",
  "Time Details",
  "Summary",
];

function Stepper({ step, stepNames }: { step: number; stepNames: string[] }) {
  return (
    <div className="rounded-lg border border-[#eaecf0] bg-white p-4">
      <div className="flex gap-1.5">
        {stepNames.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
              i < step ? "bg-brand" : "bg-[#dbeafe]"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 text-[13px] font-semibold text-brand">
        Step {step} of {stepNames.length} · {stepNames[step - 1]}
      </p>
    </div>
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
type BaggageService = "arrival" | "departure" | "both";

const serviceLabel: Record<BaggageService, string> = {
  arrival: "Arrival",
  departure: "Departure",
  both: "Both",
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
  const [service, setService] = useState<BaggageService | "">("");

  const [arrivalCode, setArrivalCode] = useState("");
  const [arrivalDate, setArrivalDate] = useState("");
  const [departureCode, setDepartureCode] = useState("");
  const [departureDate, setDepartureDate] = useState("");

  const [dropoff, setDropoff] = useState("");
  const [pickup, setPickup] = useState("");
  const [departureTimeSlot, setDepartureTimeSlot] = useState("");

  const [email, setEmail] = useState("");
  const [phoneCode, setPhoneCode] = useState("+966");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [bags, setBags] = useState("");
  const [coPassengers, setCoPassengers] = useState("");
  const [groupName, setGroupName] = useState("");
  const [groupRepresentative, setGroupRepresentative] = useState("");
  const [groupEmail, setGroupEmail] = useState("");
  const [groupPhoneCode, setGroupPhoneCode] = useState("+971");
  const [groupPhone, setGroupPhone] = useState("");
  const [groupBags, setGroupBags] = useState("");
  const [groupPeople, setGroupPeople] = useState("");

  const needsArrival = service === "arrival" || service === "both";
  const needsDeparture = service === "departure" || service === "both";
  const isDepartureOnly = service === "departure";
  const isGroupBooking = bookingType === "Group";
  const stepNames = isGroupBooking
    ? isDepartureOnly
      ? GROUP_DEPARTURE_STEP_NAMES
      : GROUP_STEP_NAMES
    : isDepartureOnly
      ? DEPARTURE_STEP_NAMES
      : DEFAULT_STEP_NAMES;
  const isReviewStep = step === stepNames.length;

  const canContinue = useMemo(() => {
    switch (step) {
      case 1:
        return !!bookingType;
      case 2:
        return !!service;
      case 3:
        return (
          (!needsArrival || (arrivalCode.trim() !== "" && arrivalDate.trim() !== "")) &&
          (!needsDeparture || (departureCode.trim() !== "" && departureDate.trim() !== "")) &&
          (!isGroupBooking || dropoff.trim() !== "")
        );
      case 4:
        if (isGroupBooking) {
          return (
            groupName.trim() !== "" &&
            groupRepresentative.trim() !== "" &&
            groupEmail.trim() !== "" &&
            groupPhone.trim() !== "" &&
            groupBags !== "" &&
            groupPeople !== ""
          );
        }
        return (!needsArrival || dropoff.trim() !== "") && (!needsDeparture || pickup.trim() !== "");
      case 5:
        if (isGroupBooking) {
          return isDepartureOnly ? departureTimeSlot !== "" : true;
        }
        if (isDepartureOnly) {
          return departureTimeSlot !== "";
        }
        return (
          email.trim() !== "" &&
          phone.trim() !== "" &&
          name.trim() !== "" &&
          bags !== "" &&
          coPassengers !== ""
        );
      default:
        return true;
    }
  }, [step, bookingType, service, needsArrival, needsDeparture, isDepartureOnly, isGroupBooking, arrivalCode, arrivalDate, departureCode, departureDate, dropoff, pickup, departureTimeSlot, email, phone, name, bags, coPassengers, groupName, groupRepresentative, groupEmail, groupPhone, groupBags, groupPeople]);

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
      <div className="flex min-h-[60vh] items-center justify-center" style={{ fontFamily: "var(--font-ui)" }}>
        <div className="w-full max-w-[440px] rounded-2xl border border-[#eaecf0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#ecfdf3] text-[#12b76a]">
            <Check width={28} height={28} />
          </span>
          <h1 className="mt-5 text-[20px] font-semibold text-[#101828]">Booking created</h1>
          <p className="mt-2 text-[14px] font-medium text-[#667085]">
            The {bookingType.toLowerCase()} booking has been created and added to Agency Bookings.
          </p>
          <div className="mt-6 flex justify-center gap-2.5">
            <SecondaryButton onClick={() => router.push("/agency-booking")}>Back to bookings</SecondaryButton>
            <PrimaryButton
              onClick={() => {
                setSubmitted(false);
                setStep(1);
              }}
            >
              Create another
            </PrimaryButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#eaecf0] pb-4">
        <div>
          <h1 className="text-[18px] font-semibold text-[#101828]">Add Booking</h1>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            Step {step} of {stepNames.length}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {step === 1 ? (
            <SecondaryButton onClick={() => router.push("/agency-booking")}>Cancel</SecondaryButton>
          ) : (
            <SecondaryButton onClick={() => setStep((s) => s - 1)}>Back</SecondaryButton>
          )}
          <PrimaryButton onClick={handlePrimary} disabled={!canContinue || submitting}>
            {submitting ? "Creating…" : step === stepNames.length ? "Review & Accept" : "Continue"}
          </PrimaryButton>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <main className="min-w-0">
          <Stepper step={step} stepNames={stepNames} />
          <div className="mt-4 grid gap-4">
            {step === 1 && <BookingTypeStep value={bookingType} onChange={setBookingType} />}
            {step === 2 && <BaggageServiceStep value={service} onChange={setService} />}
            {step === 3 && (
              <FlightDetailsStep
                bookingType={bookingType}
                needsArrival={needsArrival}
                needsDeparture={needsDeparture}
                arrivalCode={arrivalCode}
                setArrivalCode={setArrivalCode}
                arrivalDate={arrivalDate}
                setArrivalDate={setArrivalDate}
                departureCode={departureCode}
                setDepartureCode={setDepartureCode}
                departureDate={departureDate}
                setDepartureDate={setDepartureDate}
                dropoff={dropoff}
                setDropoff={setDropoff}
              />
            )}
            {step === 4 && isGroupBooking && (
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
              />
            )}
            {step === 4 && !isGroupBooking && (
              <LocationDetailsStep
                needsArrival={needsArrival}
                needsDeparture={needsDeparture}
                dropoff={dropoff}
                setDropoff={setDropoff}
                pickup={pickup}
                setPickup={setPickup}
              />
            )}
            {step === 5 && isDepartureOnly && (
              <DepartureTimeDetailsStep
                bookingType={bookingType}
                service={serviceLabel.departure}
                timeSlot={departureTimeSlot}
                setTimeSlot={setDepartureTimeSlot}
              />
            )}
            {step === 5 && !isDepartureOnly && !isGroupBooking && (
              <BookingDetailsStep
                bookingType={bookingType}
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
                coPassengers={coPassengers}
                setCoPassengers={setCoPassengers}
              />
            )}
            {isReviewStep && (
              <ReviewStep
                base={base}
                vat={vat}
                discount={discount}
                total={total}
                data={{
                  bookingType,
                  service: service ? serviceLabel[service] : "—",
                  email: isGroupBooking ? groupEmail : email,
                  phone: isGroupBooking
                    ? groupPhone
                      ? `${groupPhoneCode} ${groupPhone}`
                      : "—"
                    : phone
                      ? `${phoneCode} ${phone}`
                      : "—",
                  name: isGroupBooking ? groupName : name,
                  bags: isGroupBooking ? groupBags : bags,
                  coPassengers: isGroupBooking ? groupPeople : coPassengers,
                  groupRepresentative,
                  arrivalCode,
                  arrivalDate,
                  departureCode,
                  departureDate,
                  dropoff,
                  pickup,
                  departureTimeSlot,
                  needsArrival,
                  needsDeparture,
                }}
              />
            )}
          </div>
        </main>

        <aside className="grid h-fit gap-4">
          {/* Live summary */}
          <section className="rounded-lg border border-[#eaecf0] bg-white p-4">
            <h2 className="text-[15px] font-semibold text-[#22292f]">Booking summary</h2>
            <div className="mt-4 grid gap-2.5">
              <SummaryRow label="Booking type" value={bookingType} />
              <SummaryRow label="Baggage service" value={service ? serviceLabel[service] : ""} />
              {needsArrival && <SummaryRow label="Arrival flight" value={arrivalCode} />}
              {needsDeparture && <SummaryRow label="Departure flight" value={departureCode} />}
              {isDepartureOnly && <SummaryRow label="Time slot" value={departureTimeSlot} />}
              <SummaryRow label="Name" value={isGroupBooking ? groupName : name} />
              <SummaryRow label="Bags" value={isGroupBooking ? groupBags : bags} />
            </div>
            <div className="mt-4 rounded-lg border border-[#eaecf0] bg-[#f9fafb] p-3">
              <p className="text-[12px] font-semibold text-[#344054]">What's next</p>
              <p className="mt-1 text-[12px] font-medium leading-5 text-[#667085]">
                {step < stepNames.length
                  ? "Complete each step — required fields must be filled before you can continue."
                  : "Review the summary and charges, then accept to create the booking."}
              </p>
            </div>
          </section>

          {isGroupBooking && step === 4 && <GroupManifestGuidanceCard />}
        </aside>
      </div>

      <AcceptTermsModal
        open={acceptModalOpen}
        onOpenChange={setAcceptModalOpen}
        servicePolicyAccepted={servicePolicyAccepted}
        onServicePolicyAccepted={setServicePolicyAccepted}
        airlineInstructionsAccepted={airlineInstructionsAccepted}
        onAirlineInstructionsAccepted={setAirlineInstructionsAccepted}
        onAccept={handleAcceptTerms}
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
    <Section title="Booking Type" description="Who is this booking for?">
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

function BaggageServiceStep({ value, onChange }: { value: BaggageService | ""; onChange: (v: BaggageService) => void }) {
  return (
    <Section title="Baggage Service" description="Which baggage service do you need?">
      <div className="grid gap-3">
        <RadioCard
          selected={value === "arrival"}
          title="Arrival"
          description="Baggage delivered to your hotel after flight landing"
          onSelect={() => onChange("arrival")}
        />
        <RadioCard
          selected={value === "departure"}
          title="Departure"
          description="Baggage picked up from your hotel before your flight"
          onSelect={() => onChange("departure")}
        />
        <RadioCard
          selected={value === "both"}
          title="Both"
          description="Pickup before departure and delivery after arrival"
          onSelect={() => onChange("both")}
        />
      </div>
    </Section>
  );
}

function FlightDetailsStep({
  bookingType,
  needsArrival,
  needsDeparture,
  arrivalCode,
  setArrivalCode,
  arrivalDate,
  setArrivalDate,
  departureCode,
  setDepartureCode,
  departureDate,
  setDepartureDate,
  dropoff,
  setDropoff,
}: {
  bookingType: BookingType;
  needsArrival: boolean;
  needsDeparture: boolean;
  arrivalCode: string;
  setArrivalCode: (v: string) => void;
  arrivalDate: string;
  setArrivalDate: (v: string) => void;
  departureCode: string;
  setDepartureCode: (v: string) => void;
  departureDate: string;
  setDepartureDate: (v: string) => void;
  dropoff: string;
  setDropoff: (v: string) => void;
}) {
  return (
    <Section title="Flight Details" description="Enter the flight information for the selected service.">
      <div className="grid gap-5">
        {needsArrival && (
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldControl label="Arrival flight code" required>
              <TextInput value={arrivalCode} onChange={(e) => setArrivalCode(e.target.value)} placeholder="eg. AH 75XX" />
            </FieldControl>
            <FieldControl label="Arrival date" required>
              <DateInput value={arrivalDate} onChange={setArrivalDate} />
            </FieldControl>
          </div>
        )}
        {needsDeparture && (
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldControl label="Departure flight code" required>
              <TextInput value={departureCode} onChange={(e) => setDepartureCode(e.target.value)} placeholder="eg. AH 75XX" />
            </FieldControl>
            <FieldControl label="Departure date" required>
              <DateInput value={departureDate} onChange={setDepartureDate} />
            </FieldControl>
          </div>
        )}
        {bookingType === "Group" && (
          <LocationField label="Drop-off location (Hotel/Address)" value={dropoff} onChange={setDropoff} />
        )}
      </div>
    </Section>
  );
}

function LocationField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <FieldControl label={label} required>
      <TextInput value={value} onChange={(e) => onChange(e.target.value)} placeholder="Enter your location" />
      <button type="button" className="mt-0.5 w-fit text-[13px] font-semibold text-brand hover:brightness-90">
        + Add new address
      </button>
    </FieldControl>
  );
}

function LocationDetailsStep({
  needsArrival,
  needsDeparture,
  dropoff,
  setDropoff,
  pickup,
  setPickup,
}: {
  needsArrival: boolean;
  needsDeparture: boolean;
  dropoff: string;
  setDropoff: (v: string) => void;
  pickup: string;
  setPickup: (v: string) => void;
}) {
  return (
    <Section title="Location Details" description="Where should we collect and deliver the baggage?">
      <div className="grid gap-5 sm:grid-cols-2">
        {needsArrival && <LocationField label="Drop-off location (Hotel/Address)" value={dropoff} onChange={setDropoff} />}
        {needsDeparture && <LocationField label="Pickup location (Hotel/Address)" value={pickup} onChange={setPickup} />}
      </div>
    </Section>
  );
}

function DepartureTimeDetailsStep({
  bookingType,
  service,
  timeSlot,
  setTimeSlot,
}: {
  bookingType: BookingType;
  service: string;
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
      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <div className="grid gap-x-10 gap-y-4 sm:grid-cols-[max-content_max-content]">
          <div>
            <p className="text-[13px] font-semibold text-[#8aa0b2]">Booking Type</p>
            <p className="mt-1 text-[14px] font-semibold text-[#22292f]">{bookingType}</p>
          </div>
          <div>
            <p className="text-[13px] font-semibold text-[#8aa0b2]">Baggage Service</p>
            <p className="mt-1 text-[14px] font-semibold text-[#22292f]">{service}</p>
          </div>
        </div>
      </section>

      <Section title="Time Details">
        <FieldControl label="Time Slot" required className="max-w-[420px]">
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

function UploadBox({ title, description }: { title: string; description: string }) {
  return (
    <button
      type="button"
      className="flex min-h-[140px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#d0d5dd] bg-[#fcfcfd] p-5 text-center transition duration-100 ease-linear hover:border-brand hover:bg-[#f5f9ff]"
    >
      <span className="grid size-11 place-items-center rounded-full border border-[#d0d5dd] bg-white text-[#667085]">
        <Upload width={18} height={18} />
      </span>
      <span className="mt-4 text-[14px] font-semibold text-[#22292f]">{title}</span>
      <span className="mt-1 text-[13px] font-medium text-[#667085]">{description}</span>
      <span className="mt-2 text-[12px] font-medium text-[#98a2b3]">CSV, Excel, PDF · Max 5 files · Up to 100MB</span>
    </button>
  );
}

function UploadedFileRow({ name, size }: { name: string; size: string }) {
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
      <button type="button" className="shrink-0 rounded-md px-2 text-[20px] leading-none text-[#98a2b3] transition duration-100 ease-linear hover:bg-[#f2f4f7] hover:text-[#344054]">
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
                    className="h-10 w-full appearance-none rounded-lg bg-white pl-3 pr-8 text-[14px] font-semibold text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset focus:ring-2 focus:ring-brand"
                  >
                    <option value="+971">+971</option>
                    <option value="+966">+966</option>
                    <option value="+973">+973</option>
                    <option value="+974">+974</option>
                    <option value="+965">+965</option>
                  </select>
                  <ChevronDown width={14} height={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
                </div>
                <TextInput value={props.phone} onChange={(e) => props.setPhone(e.target.value)} placeholder="(555) 000-0000" />
              </div>
            </FieldControl>
            <FieldControl label="Number of Bags" required>
              <NumberSelect value={props.bags} onChange={props.setBags} placeholder="Select number" />
            </FieldControl>
            <FieldControl label="Total People in Group" required>
              <NumberSelect value={props.people} onChange={props.setPeople} placeholder="Select number" />
            </FieldControl>
          </div>

          <p className="text-[12px] font-medium text-[#667085]">Baggage will be delivered after flight arrival automatically.</p>

          <FieldControl label="Passengers List" required>
            <UploadBox
              title="Upload passenger list (manifest) for this group"
              description="Drag and drop or click to browse"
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
            />
          </div>

          <div className="grid gap-2">
            <UploadedFileRow name="document.pdf" size="516.34KB" />
            <UploadedFileRow name="intro.zip" size="246.95KB" />
            <UploadedFileRow name="conclusion.xlsx" size="344.6KB" />
          </div>

          <SecondaryButton className="w-fit">Remove all files</SecondaryButton>
      </div>
    </Section>
  );
}

function BookingDetailsStep(props: {
  bookingType: BookingType;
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
  coPassengers: string;
  setCoPassengers: (v: string) => void;
}) {
  return (
    <Section title="Booking Details" description="Passenger contact and baggage information.">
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
                  className="h-10 w-full appearance-none rounded-lg bg-white pl-3 pr-8 text-[14px] font-semibold text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset focus:ring-2 focus:ring-brand"
                >
                  <option value="+966">+966</option>
                  <option value="+971">+971</option>
                  <option value="+973">+973</option>
                  <option value="+974">+974</option>
                  <option value="+965">+965</option>
                </select>
                <ChevronDown width={14} height={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
              </div>
              <TextInput value={props.phone} onChange={(e) => props.setPhone(e.target.value)} placeholder="(555) 000-0000" />
            </div>
          </FieldControl>
        </div>

        <FieldControl label={`${props.bookingType} name`} required>
          <TextInput value={props.name} onChange={(e) => props.setName(e.target.value)} placeholder="Enter full name" />
        </FieldControl>

        <div className="grid gap-5 sm:grid-cols-2">
          <FieldControl label="Number of bags" required>
            <NumberSelect value={props.bags} onChange={props.setBags} placeholder="Select number" />
          </FieldControl>
          <FieldControl label="No. of co-passengers" required>
            <NumberSelect value={props.coPassengers} onChange={props.setCoPassengers} placeholder="Select number" />
          </FieldControl>
        </div>

        <p className="text-[12px] font-medium text-[#667085]">
          Baggage will be delivered after flight arrival automatically.
        </p>
      </div>
    </Section>
  );
}

interface ReviewData {
  bookingType: string;
  service: string;
  email: string;
  phone: string;
  name: string;
  bags: string;
  coPassengers: string;
  groupRepresentative: string;
  arrivalCode: string;
  arrivalDate: string;
  departureCode: string;
  departureDate: string;
  dropoff: string;
  pickup: string;
  departureTimeSlot: string;
  needsArrival: boolean;
  needsDeparture: boolean;
}

function ReviewStep({ base, vat, discount, total, data }: { base: number; vat: number; discount: number; total: number; data: ReviewData }) {
  return (
    <div className="grid gap-4">
      <section className="rounded-xl border border-[#d5dde2] bg-white p-5">
        <h2 className="text-[16px] font-semibold text-brand">Summary</h2>

        <div className="mt-6 grid gap-5">
          <ReviewGrid>
            <ReviewItem label="Booking Type" value={data.bookingType || "Individual"} />
            <ReviewItem label="Baggage Service" value={data.service || "Both"} />
            <ReviewItem label="Email Address" value={data.email || "yybouhamed@gmail.com"} />
            <ReviewItem label="Phone Number" value={data.phone || "0586272193"} />
          </ReviewGrid>

          <ReviewGrid className="border-t border-dashed border-[#d5dde2] pt-5">
            <ReviewItem label="Arrival Flight code" value={data.arrivalCode || "FF 51A4"} />
            <ReviewItem label="Arrival Date" value={data.arrivalDate || "24, July 2025"} />
            <ReviewItem
              label="Drop-off location (Hotel/Address)"
              value={data.dropoff || "7421 King Fahd Rd, Al Olaya, Riyadh 12211"}
              span2
            />
          </ReviewGrid>

          <ReviewGrid className="border-t border-dashed border-[#d5dde2] pt-5">
            <ReviewItem label="Departure Flight code" value={data.departureCode || "FF 51A4"} />
            <ReviewItem label="Departure Date" value={data.departureDate || "24, July 2025"} />
            {data.departureTimeSlot && <ReviewItem label="Time Slot" value={data.departureTimeSlot} />}
            <ReviewItem
              label="Pickup location (Hotel/Address)"
              value={data.pickup || "Al Faisaliah Hotel, Olaya Street, Riyadh 12212"}
              span2
            />
          </ReviewGrid>

          <ReviewGrid className="border-t border-dashed border-[#d5dde2] pt-5">
            <ReviewItem label={`${data.bookingType || "Individual"} Name`} value={data.name || "King Khalid International Airport"} />
            <ReviewItem label="Number of Bags" value={data.bags || "4"} />
            <ReviewItem label="No of co-passengers" value={data.coPassengers || "12"} />
          </ReviewGrid>
        </div>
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

function AcceptTermsModal({
  open,
  onOpenChange,
  servicePolicyAccepted,
  onServicePolicyAccepted,
  airlineInstructionsAccepted,
  onAirlineInstructionsAccepted,
  onAccept,
  isSubmitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  servicePolicyAccepted: boolean;
  onServicePolicyAccepted: (checked: boolean) => void;
  airlineInstructionsAccepted: boolean;
  onAirlineInstructionsAccepted: (checked: boolean) => void;
  onAccept: () => void;
  isSubmitting: boolean;
}) {
  const canAccept = servicePolicyAccepted && airlineInstructionsAccepted && !isSubmitting;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[760px] rounded-2xl p-0" showCloseButton>
        <DialogPanel className="p-6" scrollFade={false}>
          <div className="text-center">
            <h2 className="text-[22px] font-semibold tracking-[-0.01em] text-[#101828]">
              Accept Terms & Airline Instructions
            </h2>
            <p className="mt-2 text-[15px] font-medium text-[#667085]">Last update: August 5, 2025</p>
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
                Cancel
              </SecondaryButton>
            }
          />
          <PrimaryButton type="button" className="h-10 px-5" disabled={!canAccept} onClick={onAccept}>
            {isSubmitting ? "Creating…" : "Accept & Create Booking"}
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
