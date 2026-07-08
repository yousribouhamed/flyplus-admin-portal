"use client";

import {
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { Calendar, Check, ChevronDown, Plus } from "@/icons";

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

const STEP_NAMES = [
  "Booking Type",
  "Baggage Service",
  "Flight Details",
  "Location Details",
  "Booking Details",
  "Review & Pay",
];

function Stepper({ step }: { step: number }) {
  return (
    <div className="rounded-lg border border-[#eaecf0] bg-white p-4">
      <div className="flex gap-1.5">
        {STEP_NAMES.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
              i < step ? "bg-brand" : "bg-[#dbeafe]"
            }`}
          />
        ))}
      </div>
      <p className="mt-3 text-[13px] font-semibold text-brand">
        Step {step} of {STEP_NAMES.length} · {STEP_NAMES[step - 1]}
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

  const [bookingType, setBookingType] = useState<BookingType>("Individual");
  const [service, setService] = useState<BaggageService | "">("");

  const [arrivalCode, setArrivalCode] = useState("");
  const [arrivalDate, setArrivalDate] = useState("");
  const [departureCode, setDepartureCode] = useState("");
  const [departureDate, setDepartureDate] = useState("");

  const [dropoff, setDropoff] = useState("");
  const [pickup, setPickup] = useState("");

  const [email, setEmail] = useState("");
  const [phoneCode, setPhoneCode] = useState("+966");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [bags, setBags] = useState("");
  const [coPassengers, setCoPassengers] = useState("");

  const needsArrival = service === "arrival" || service === "both";
  const needsDeparture = service === "departure" || service === "both";

  const canContinue = useMemo(() => {
    switch (step) {
      case 1:
        return !!bookingType;
      case 2:
        return !!service;
      case 3:
        return (
          (!needsArrival || (arrivalCode.trim() !== "" && arrivalDate.trim() !== "")) &&
          (!needsDeparture || (departureCode.trim() !== "" && departureDate.trim() !== ""))
        );
      case 4:
        return (!needsArrival || dropoff.trim() !== "") && (!needsDeparture || pickup.trim() !== "");
      case 5:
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
  }, [step, bookingType, service, needsArrival, needsDeparture, arrivalCode, arrivalDate, departureCode, departureDate, dropoff, pickup, email, phone, name, bags, coPassengers]);

  // Pricing (mock): base scales with bags, +15% VAT.
  const base = (parseInt(bags, 10) || 1) * 40;
  const vat = Math.round(base * 0.15);
  const discount = service === "both" ? 20 : 0;
  const total = base + vat - discount;

  const handlePrimary = () => {
    if (step < 6) {
      setStep((s) => s + 1);
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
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
            Step {step} of {STEP_NAMES.length}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {step === 1 ? (
            <SecondaryButton onClick={() => router.push("/agency-booking")}>Cancel</SecondaryButton>
          ) : (
            <SecondaryButton onClick={() => setStep((s) => s - 1)}>Back</SecondaryButton>
          )}
          <PrimaryButton onClick={handlePrimary} disabled={!canContinue || submitting}>
            {submitting ? "Creating…" : step === 6 ? "Review & Accept" : "Continue"}
          </PrimaryButton>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <main className="min-w-0">
          <Stepper step={step} />
          <div className="mt-4 grid gap-4">
            {step === 1 && <BookingTypeStep value={bookingType} onChange={setBookingType} />}
            {step === 2 && <BaggageServiceStep value={service} onChange={setService} />}
            {step === 3 && (
              <FlightDetailsStep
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
              />
            )}
            {step === 4 && (
              <LocationDetailsStep
                needsArrival={needsArrival}
                needsDeparture={needsDeparture}
                dropoff={dropoff}
                setDropoff={setDropoff}
                pickup={pickup}
                setPickup={setPickup}
              />
            )}
            {step === 5 && (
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
            {step === 6 && (
              <ReviewStep
                base={base}
                vat={vat}
                discount={discount}
                total={total}
                data={{
                  bookingType,
                  service: service ? serviceLabel[service] : "—",
                  email,
                  phone: phone ? `${phoneCode} ${phone}` : "—",
                  name,
                  bags,
                  coPassengers,
                  arrivalCode,
                  arrivalDate,
                  departureCode,
                  departureDate,
                  dropoff,
                  pickup,
                  needsArrival,
                  needsDeparture,
                }}
              />
            )}
          </div>
        </main>

        {/* Live summary */}
        <aside className="h-fit rounded-lg border border-[#eaecf0] bg-white p-4">
          <h2 className="text-[15px] font-semibold text-[#22292f]">Booking summary</h2>
          <div className="mt-4 grid gap-2.5">
            <SummaryRow label="Booking type" value={bookingType} />
            <SummaryRow label="Baggage service" value={service ? serviceLabel[service] : ""} />
            {needsArrival && <SummaryRow label="Arrival flight" value={arrivalCode} />}
            {needsDeparture && <SummaryRow label="Departure flight" value={departureCode} />}
            <SummaryRow label="Name" value={name} />
            <SummaryRow label="Bags" value={bags} />
          </div>
          <div className="mt-4 rounded-lg border border-[#eaecf0] bg-[#f9fafb] p-3">
            <p className="text-[12px] font-semibold text-[#344054]">What's next</p>
            <p className="mt-1 text-[12px] font-medium leading-5 text-[#667085]">
              {step < 6
                ? "Complete each step — required fields must be filled before you can continue."
                : "Review the summary and charges, then accept to create the booking."}
            </p>
          </div>
        </aside>
      </div>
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
}: {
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
  arrivalCode: string;
  arrivalDate: string;
  departureCode: string;
  departureDate: string;
  dropoff: string;
  pickup: string;
  needsArrival: boolean;
  needsDeparture: boolean;
}

function ReviewStep({ base, vat, discount, total, data }: { base: number; vat: number; discount: number; total: number; data: ReviewData }) {
  return (
    <div className="grid gap-4">
      <Section title="Summary">
        <div className="grid gap-5">
          <ReviewGrid>
            <ReviewItem label="Booking Type" value={data.bookingType} />
            <ReviewItem label="Baggage Service" value={data.service} />
            <ReviewItem label="Email Address" value={data.email} />
            <ReviewItem label="Phone Number" value={data.phone} />
          </ReviewGrid>

          {data.needsArrival && (
            <ReviewGrid className="border-t border-dashed border-[#e4e7ec] pt-5">
              <ReviewItem label="Arrival Flight code" value={data.arrivalCode} />
              <ReviewItem label="Arrival Date" value={data.arrivalDate} />
              <ReviewItem label="Drop-off location" value={data.dropoff} span2 />
            </ReviewGrid>
          )}

          {data.needsDeparture && (
            <ReviewGrid className="border-t border-dashed border-[#e4e7ec] pt-5">
              <ReviewItem label="Departure Flight code" value={data.departureCode} />
              <ReviewItem label="Departure Date" value={data.departureDate} />
              <ReviewItem label="Pickup location" value={data.pickup} span2 />
            </ReviewGrid>
          )}

          <ReviewGrid className="border-t border-dashed border-[#e4e7ec] pt-5">
            <ReviewItem label={`${data.bookingType} Name`} value={data.name} />
            <ReviewItem label="Number of Bags" value={data.bags} />
            <ReviewItem label="No. of co-passengers" value={data.coPassengers} />
          </ReviewGrid>
        </div>
      </Section>

      <Section title="Payment">
        <div className="rounded-lg bg-[#f9fafb] p-4 ring-1 ring-[#eaecf0] ring-inset">
          <PaymentRow label="Base Price" amount={base} />
          <PaymentRow label="VAT (15%)" amount={vat} />
          <PaymentRow label="Discount" amount={-discount} />
          <div className="mt-2 flex items-center justify-between border-t border-[#eaecf0] pt-3">
            <span className="text-[15px] font-semibold text-[#101828]">Total Charges</span>
            <span className="text-[15px] font-semibold text-[#101828]">SAR {total.toLocaleString()}</span>
          </div>
        </div>
      </Section>
    </div>
  );
}

function ReviewGrid({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 ${className}`}>{children}</div>;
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
  const isNegative = amount < 0;
  const value = Math.abs(amount).toLocaleString();
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-[14px] font-medium text-[#667085]">{label}</span>
      <span className="text-[14px] font-medium text-[#344054]">
        {isNegative ? "− " : ""}SAR {value}
      </span>
    </div>
  );
}
