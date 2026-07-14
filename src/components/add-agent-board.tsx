"use client";

import {
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { Alert, Calendar, Check, ChevronDown, Upload } from "@/icons";
import { VEHICLES } from "@/data";
import { Button } from "@/components/base/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Radio, RadioGroup } from "@/components/ui/radio-group";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";

/* -------------------------------------------------------------------------- */
/*  Shared primitives (consistent with the Add Left Behind flow)              */
/* -------------------------------------------------------------------------- */

function PrimaryButton({
  children,
  className = "",
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & { children: ReactNode }) {
  return <Button {...props} className={className}>{children}</Button>;
}

function SecondaryButton({
  children,
  className = "",
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> & { children: ReactNode }) {
  return <Button {...props} color="secondary" className={className}>{children}</Button>;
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
    <Field className={`grid gap-2 ${className}`}>
      <FieldLabel className="text-[14px] font-semibold text-[#667085]">
        {label}
        {required && <span className="text-[#d92d20]">*</span>}
      </FieldLabel>
      {children}
    </Field>
  );
}

function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Input size="lg" {...props} />
  );
}

function DateInput({ value, onChange, placeholder = "DD/MM/YYYY" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <Input
        size="lg"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <Calendar width={18} height={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
    </div>
  );
}

type Option = { value: string; label: string };

function SelectInput({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  options: Option[];
}) {
  return (
    <Select value={value || null} onValueChange={(nextValue) => onChange(String(nextValue ?? ""))}>
      <SelectTrigger size="lg"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectPopup>{options.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectPopup>
    </Select>
  );
}

function RadioPill({
  selected,
  label,
  onSelect,
}: {
  selected: boolean;
  label: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex items-center gap-2 text-[15px] font-medium text-[#101828]"
    >
      <RadioGroup value={selected ? label : null} onValueChange={onSelect} className="contents">
        <Radio value={label} />
      </RadioGroup>
      {label}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*  Per agent-type configuration                                               */
/* -------------------------------------------------------------------------- */

type UploadKey = "license" | "visa" | "idFront" | "idBack" | "passport";
type Step3Kind = "vehicle" | "airport" | "desk";

const AGENT_TYPES = ["Driver", "Mover", "Check-in Desk", "Check-out Desk", "Baggage Coordinator", "Travel Agent"];

const AGENT_CONFIG: Record<string, { uploads: UploadKey[]; step3: Step3Kind }> = {
  Driver: { uploads: ["license", "visa", "idFront", "idBack", "passport"], step3: "vehicle" },
  Mover: { uploads: ["visa", "idFront", "idBack", "passport"], step3: "airport" },
  "Check-in Desk": { uploads: ["visa", "idFront", "idBack", "passport"], step3: "desk" },
  "Check-out Desk": { uploads: ["visa", "idFront", "idBack", "passport"], step3: "desk" },
  "Baggage Coordinator": { uploads: ["license", "visa", "idFront", "idBack", "passport"], step3: "airport" },
  "Travel Agent": { uploads: ["visa", "idFront", "idBack", "passport"], step3: "airport" },
};

/* -------------------------------------------------------------------------- */
/*  Stepper                                                                     */
/* -------------------------------------------------------------------------- */

const STEP_NAMES = ["Personal Information", "Upload Files", "Add Information"];

function Stepper({ step }: { step: number }) {
  return (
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
  );
}

/* -------------------------------------------------------------------------- */
/*  Step 1 — Personal information                                              */
/* -------------------------------------------------------------------------- */

const GENDERS = ["Male", "Female"];

const NATIONALITIES = [
  "Saudi Arabian",
  "Emirati",
  "Egyptian",
  "Jordanian",
  "British",
  "Indian",
  "Filipino",
  "Pakistani",
  "Nigerian",
];

function ConfigWarning() {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-[#fef3e2] px-3 py-2.5 text-[13px] font-medium text-[#b54708]">
      <Alert width={16} height={16} className="mt-0.5 shrink-0 text-[#f79009]" />
      <p>
        Required configurations <span className="font-semibold text-[#dc6803]">Vehicles, Shift Times</span> are
        missing. Please set them up before creating a new agent.{" "}
        <button className="font-semibold text-[#dc6803] underline decoration-[#dc6803] underline-offset-2 transition duration-100 ease-linear hover:text-[#b54708]">
          Click-here
        </button>
      </p>
    </div>
  );
}

function PersonalInformationStep({
  data,
  set,
}: {
  data: AgentForm;
  set: <K extends keyof AgentForm>(key: K, value: AgentForm[K]) => void;
}) {
  return (
    <Section title="Let's add personal information">
      <div className="grid gap-5">
        <div>
          <p className="mb-2 text-[14px] font-semibold text-[#667085]">Agent Type</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {AGENT_TYPES.map((type) => (
              <RadioPill
                key={type}
                label={type}
                selected={data.agentType === type}
                onSelect={() => set("agentType", type)}
              />
            ))}
          </div>
        </div>

        <ConfigWarning />

        <div className="grid gap-5 md:grid-cols-2">
          <FieldControl label="First Name" required>
            <TextInput
              placeholder="Enter first name"
              value={data.firstName}
              onChange={(e) => set("firstName", e.target.value)}
            />
          </FieldControl>
          <FieldControl label="Last Name" required>
            <TextInput
              placeholder="Enter last name"
              value={data.lastName}
              onChange={(e) => set("lastName", e.target.value)}
            />
          </FieldControl>
          <button className="justify-self-start text-[13px] font-semibold text-brand transition duration-100 ease-linear hover:brightness-95 md:col-span-2">
            + Add Arabic Agent Name
          </button>
        </div>

        <div>
          <p className="mb-2 text-[14px] font-semibold text-[#667085]">Gender</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {GENDERS.map((gender) => (
              <RadioPill
                key={gender}
                label={gender}
                selected={data.gender === gender}
                onSelect={() => set("gender", gender)}
              />
            ))}
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FieldControl label="Phone Number" required>
            <div className="grid grid-cols-[104px_1fr] gap-2">
              <div className="relative">
                <select
                  value={data.phoneCode}
                  onChange={(e) => set("phoneCode", e.target.value)}
                  className="h-10 w-full appearance-none rounded-lg bg-white pl-3 pr-8 text-[14px] font-semibold text-[#22292f] outline-none shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear focus:ring-2 focus:ring-brand"
                >
                  <option value="+971">+971</option>
                  <option value="+966">+966</option>
                  <option value="+20">+20</option>
                </select>
                <ChevronDown width={14} height={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#98a2b3]" />
              </div>
              <TextInput
                placeholder="(555) 000-0000"
                value={data.phone}
                onChange={(e) => set("phone", e.target.value)}
              />
            </div>
          </FieldControl>
          <FieldControl label="Agent Email" required>
            <TextInput
              type="email"
              placeholder="Enter agent email address"
              value={data.email}
              onChange={(e) => set("email", e.target.value)}
            />
          </FieldControl>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FieldControl label="Date of Birth" required>
            <DateInput value={data.dob} onChange={(v) => set("dob", v)} />
          </FieldControl>
          <FieldControl label="Nationality" required>
            <SelectInput
              value={data.nationality}
              onChange={(v) => set("nationality", v)}
              placeholder="Select your nationality"
              options={NATIONALITIES.map((n) => ({ value: n, label: n }))}
            />
          </FieldControl>
        </div>
      </div>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Step 2 — Upload files                                                       */
/* -------------------------------------------------------------------------- */

function ImageIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="m21 15-5-5L5 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UploadField({
  label,
  buttonLabel,
  uploaded,
  onUpload,
}: {
  label: string;
  buttonLabel: string;
  uploaded: boolean;
  onUpload: () => void;
}) {
  return (
    <div className="grid gap-2">
      <p className="text-[14px] font-semibold text-[#667085]">
        {label}
        <span className="text-[#d92d20]">*</span>
      </p>
      <div
        className={`flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-6 text-center transition duration-100 ease-linear ${
          uploaded ? "border-brand bg-[#f5f9ff]" : "border-[#cfd8e3] bg-white"
        }`}
      >
        <span
          className={`grid size-11 place-items-center rounded-full border ${
            uploaded ? "border-brand bg-white text-brand" : "border-[#eaecf0] bg-[#f9fafb] text-[#667085]"
          }`}
        >
          {uploaded ? <Check width={20} height={20} /> : <ImageIcon />}
        </span>
        <p className="text-[13px] font-medium text-[#667085]">
          {uploaded ? "File uploaded" : "SVG, PNG, JPG or GIF (max. 10MB)"}
        </p>
        <button
          type="button"
          onClick={onUpload}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-[14px] font-semibold text-[#344054] shadow-[0_1px_2px_rgba(16,24,40,0.05)] ring-1 ring-[#d0d5dd] ring-inset transition duration-100 ease-linear hover:bg-[#f9fafb]"
        >
          <Upload width={16} height={16} />
          {uploaded ? "Replace file" : buttonLabel}
        </button>
      </div>
    </div>
  );
}

const UPLOAD_META: Record<UploadKey, { label: string; button: string }> = {
  license: { label: "Upload Driver License", button: "Upload Driver License" },
  visa: { label: "Upload Visa", button: "Upload Visa" },
  idFront: { label: "Upload National ID Front", button: "Upload ID Front" },
  idBack: { label: "Upload National ID Back", button: "Upload ID Back" },
  passport: { label: "Upload Passport", button: "Upload Passport" },
};

function UploadFilesStep({
  uploads,
  data,
  toggle,
}: {
  uploads: UploadKey[];
  data: AgentForm;
  toggle: (key: UploadKey) => void;
}) {
  const has = (key: UploadKey) => uploads.includes(key);
  const single = (key: UploadKey) => (
    <UploadField
      label={UPLOAD_META[key].label}
      buttonLabel={UPLOAD_META[key].button}
      uploaded={data.uploads[key]}
      onUpload={() => toggle(key)}
    />
  );

  return (
    <Section title="Upload Files">
      <div className="grid gap-5">
        {has("license") && single("license")}
        {has("visa") && single("visa")}
        <div className="grid gap-5 md:grid-cols-2">
          {has("idFront") && single("idFront")}
          {has("idBack") && single("idBack")}
        </div>
        {has("passport") && single("passport")}
      </div>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Step 3 — Add information (varies per agent type)                            */
/* -------------------------------------------------------------------------- */

const SHIFTS = ["Morning (06:00 - 14:00)", "Afternoon (14:00 - 22:00)", "Night (22:00 - 06:00)"];

type Airport = { code: string; city: string; name: string; terminal: string };

const AIRPORTS: Airport[] = [
  { code: "JED", city: "Jeddah", name: "King Abdulaziz International Airport", terminal: "Terminal 1" },
  { code: "RUH", city: "Riyadh", name: "King Khalid International Airport", terminal: "Terminal 1" },
  { code: "DMM", city: "Dammam", name: "King Fahd International Airport", terminal: "Terminal 2" },
];

function DeskRadio({
  selected,
  title,
  deskName,
  onSelect,
}: {
  selected: boolean;
  title: string;
  deskName: string;
  onSelect: () => void;
}) {
  return (
    <button type="button" onClick={onSelect} className="text-left">
      <span className="flex items-center gap-2 text-[15px] font-semibold text-[#101828]">
        <span
          className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${
            selected ? "border-brand" : "border-[#cbd5e1]"
          }`}
        >
          {selected && <span className="size-2.5 rounded-full bg-brand" />}
        </span>
        {title}
      </span>
      <span className="mt-1.5 block pl-7 text-[13px] font-medium text-[#98a2b3]">Desk name</span>
      <span className="block pl-7 text-[14px] font-medium text-[#22292f]">{deskName}</span>
    </button>
  );
}

function VehicleStep({
  data,
  set,
}: {
  data: AgentForm;
  set: <K extends keyof AgentForm>(key: K, value: AgentForm[K]) => void;
}) {
  const vehicle = VEHICLES.find((v) => v.plate === data.vehicle);
  return (
    <div className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <FieldControl label="Shift" required>
          <SelectInput
            value={data.shift}
            onChange={(v) => set("shift", v)}
            placeholder="Select shift"
            options={SHIFTS.map((s) => ({ value: s, label: s }))}
          />
        </FieldControl>
        <FieldControl label="Assign Vehicle" required>
          <SelectInput
            value={data.vehicle}
            onChange={(v) => set("vehicle", v)}
            placeholder="Select Vehicle"
            options={VEHICLES.map((v) => ({ value: v.plate, label: v.plate }))}
          />
        </FieldControl>
      </div>
      {vehicle && (
        <div className="rounded-lg border border-[#eaecf0] bg-[#f9fafb] p-4 text-[14px] font-medium text-[#22292f]">
          <p>
            <span className="font-semibold">Vehicle ID:</span> {vehicle.name}
          </p>
          <p className="mt-1.5">
            <span className="font-semibold">Vehicle Type:</span> {vehicle.type}
          </p>
          <p className="mt-1.5">
            <span className="font-semibold">Plate Number:</span> {vehicle.plate}
          </p>
        </div>
      )}
    </div>
  );
}

function AirportStep({
  kind,
  data,
  set,
}: {
  kind: Step3Kind;
  data: AgentForm;
  set: <K extends keyof AgentForm>(key: K, value: AgentForm[K]) => void;
}) {
  const airport = AIRPORTS.find((a) => a.code === data.airport);
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <FieldControl label="Airport" required className="min-w-[260px] flex-1">
          <SelectInput
            value={data.airport}
            onChange={(v) => set("airport", v)}
            placeholder="Select airport"
            options={AIRPORTS.map((a) => ({ value: a.code, label: `${a.code} - ${a.name} ${a.terminal}` }))}
          />
        </FieldControl>
        <SecondaryButton className="h-10">+ Add Airport</SecondaryButton>
      </div>

      {airport && (
        <div className="rounded-lg border border-[#eaecf0] bg-[#f9fafb] p-4">
          <p className="text-[15px] font-semibold text-[#22292f]">{airport.name}</p>
          <p className="mt-0.5 text-[14px] font-medium text-[#98a2b3]">{airport.terminal}</p>
          <p className="mt-3 text-[14px] font-medium text-[#22292f]">
            <span className="font-semibold">Code:</span>{" "}
            <span className="text-[#98a2b3]">
              {airport.code} - {airport.city}
            </span>
          </p>

          {kind === "desk" && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <DeskRadio
                selected={data.desk === "checkin"}
                onSelect={() => set("desk", "checkin")}
                title="Check-in Desk"
                deskName="King Abdulaziz Check-in Desk 1"
              />
              <DeskRadio
                selected={data.desk === "checkout"}
                onSelect={() => set("desk", "checkout")}
                title="Check-Out Desk"
                deskName="King Abdulaziz Check-out Desk 2"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AddInformationStep({
  kind,
  data,
  set,
}: {
  kind: Step3Kind;
  data: AgentForm;
  set: <K extends keyof AgentForm>(key: K, value: AgentForm[K]) => void;
}) {
  return (
    <Section title="Add Information">
      {kind === "vehicle" ? <VehicleStep data={data} set={set} /> : <AirportStep kind={kind} data={data} set={set} />}
    </Section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Board                                                                        */
/* -------------------------------------------------------------------------- */

interface AgentForm {
  agentType: string;
  firstName: string;
  lastName: string;
  gender: string;
  phoneCode: string;
  phone: string;
  email: string;
  dob: string;
  nationality: string;
  uploads: Record<UploadKey, boolean>;
  shift: string;
  vehicle: string;
  airport: string;
  desk: "" | "checkin" | "checkout";
}

const initialForm: AgentForm = {
  agentType: "Driver",
  firstName: "",
  lastName: "",
  gender: "Male",
  phoneCode: "+971",
  phone: "",
  email: "",
  dob: "",
  nationality: "",
  uploads: { license: false, visa: false, idFront: false, idBack: false, passport: false },
  shift: "",
  vehicle: "",
  airport: "",
  desk: "",
};

export function AddAgentBoard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [data, setData] = useState<AgentForm>(initialForm);

  const config = AGENT_CONFIG[data.agentType] ?? AGENT_CONFIG.Driver;

  const set = <K extends keyof AgentForm>(key: K, value: AgentForm[K]) =>
    setData((prev) => ({ ...prev, [key]: value }));

  const toggleUpload = (key: UploadKey) =>
    setData((prev) => ({ ...prev, uploads: { ...prev.uploads, [key]: !prev.uploads[key] } }));

  const canContinue = useMemo(() => {
    switch (step) {
      case 1:
        return (
          data.firstName.trim() !== "" &&
          data.lastName.trim() !== "" &&
          data.phone.trim() !== "" &&
          data.email.trim() !== "" &&
          data.dob.trim() !== "" &&
          data.nationality !== ""
        );
      case 2:
        return config.uploads.every((key) => data.uploads[key]);
      case 3:
        if (config.step3 === "vehicle") return data.shift !== "" && data.vehicle !== "";
        if (config.step3 === "desk") return data.airport !== "" && data.desk !== "";
        return data.airport !== "";
      default:
        return true;
    }
  }, [step, data, config]);

  const handlePrimary = () => {
    if (step < 3) {
      setStep((s) => s + 1);
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 900);
  };

  const uploadedCount = config.uploads.filter((key) => data.uploads[key]).length;

  if (submitted) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center" style={{ fontFamily: "var(--font-ui)" }}>
        <div className="w-full max-w-[440px] rounded-2xl border border-[#eaecf0] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#ecfdf3] text-[#12b76a]">
            <Check width={28} height={28} />
          </span>
          <h1 className="mt-5 text-[20px] font-semibold text-[#101828]">Agent added</h1>
          <p className="mt-2 text-[14px] font-medium text-[#667085]">
            {data.firstName} {data.lastName} has been added as a {data.agentType} and an invitation was sent.
          </p>
          <div className="mt-6 flex justify-center gap-2.5">
            <SecondaryButton onClick={() => router.push("/agent-management")}>Back to agents</SecondaryButton>
            <PrimaryButton
              onClick={() => {
                setSubmitted(false);
                setStep(1);
                setData(initialForm);
              }}
            >
              Add another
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
          <h1 className="text-[18px] font-semibold text-[#101828]">Add Agent</h1>
          <p className="mt-1 text-[13px] font-medium text-[#667085]">
            Step {step} of {STEP_NAMES.length} · {STEP_NAMES[step - 1]}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {step === 1 ? (
            <SecondaryButton onClick={() => router.push("/agent-management")}>Dismiss</SecondaryButton>
          ) : (
            <SecondaryButton onClick={() => setStep((s) => s - 1)}>Back</SecondaryButton>
          )}
          <PrimaryButton onClick={handlePrimary} disabled={!canContinue || submitting}>
            {submitting ? "Adding…" : step === 3 ? "Add Agent" : "Continue"}
          </PrimaryButton>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <main className="min-w-0">
          <Stepper step={step} />
          <div className="mt-4 grid gap-4">
            {step === 1 && <PersonalInformationStep data={data} set={set} />}
            {step === 2 && <UploadFilesStep uploads={config.uploads} data={data} toggle={toggleUpload} />}
            {step === 3 && <AddInformationStep kind={config.step3} data={data} set={set} />}
          </div>
        </main>

        {/* Live summary */}
        <aside className="h-fit rounded-lg border border-[#eaecf0] bg-white p-4">
          <h2 className="text-[15px] font-semibold text-[#22292f]">Agent summary</h2>
          <div className="mt-4 grid gap-2.5">
            <SummaryRow label="Agent type" value={data.agentType} />
            <SummaryRow label="Name" value={[data.firstName, data.lastName].filter(Boolean).join(" ")} />
            <SummaryRow label="Phone" value={data.phone ? `${data.phoneCode} ${data.phone}` : ""} />
            <SummaryRow label="Nationality" value={data.nationality} />
            <SummaryRow label="Documents" value={`${uploadedCount} of ${config.uploads.length} uploaded`} />
            {config.step3 === "vehicle" && <SummaryRow label="Shift" value={data.shift} />}
            {config.step3 !== "vehicle" && (
              <SummaryRow label="Airport" value={data.airport ? data.airport : ""} />
            )}
            {config.step3 === "desk" && (
              <SummaryRow
                label="Desk"
                value={data.desk === "checkin" ? "Check-in Desk" : data.desk === "checkout" ? "Check-Out Desk" : ""}
              />
            )}
          </div>
          <div className="mt-4 rounded-lg border border-[#eaecf0] bg-[#f9fafb] p-3">
            <p className="text-[12px] font-semibold text-[#344054]">What's next</p>
            <p className="mt-1 text-[12px] font-medium leading-5 text-[#667085]">
              {step < 3
                ? "Complete each step — required fields must be filled before you can continue."
                : "Finish assigning the agent, then add them to send their invitation."}
            </p>
          </div>
        </aside>
      </div>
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
