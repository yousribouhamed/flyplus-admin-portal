"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { FlowPageHeader } from "@/components/flow-page-header";
import { DatePicker } from "@/components/ui/date-picker";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AgencyBooking } from "@/data";
import { setFlash } from "@/lib/flash";

const timeSlots = ["06:00 AM", "10:12 AM", "11:15 AM", "11:45 AM", "02:45 PM", "03:45 PM", "08:30 PM"];
const defaultLocation = "Rosewood Jeddah, Corniche Street, Ash Shati, Jeddah";

export function EditAgencyBookingBoard({ booking, bookingIndex }: { booking: AgencyBooking; bookingIndex: number }) {
  const router = useRouter();
  const [groupName, setGroupName] = useState(booking.bookingMode === "Group" ? "Travel Wings Group" : "Travel Wings");
  const [representative, setRepresentative] = useState(booking.name);
  const [email, setEmail] = useState(`${booking.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`);
  const [phone, setPhone] = useState("0586 272193");
  const [arrivalDate, setArrivalDate] = useState("2024-04-02");
  const [dropoff, setDropoff] = useState(defaultLocation);
  const [pickup, setPickup] = useState(defaultLocation);
  const [timeSlot, setTimeSlot] = useState("11:45 AM");
  const [departureDate, setDepartureDate] = useState("2024-04-02");
  const detailHref = `/agency-booking/${bookingIndex}`;
  const emailIsValid = /^\S+@\S+\.\S+$/.test(email);
  const phoneIsValid = /^[0-9\s-]{7,}$/.test(phone);
  const canSave = Boolean(
    groupName.trim() && representative.trim() && emailIsValid && phoneIsValid && arrivalDate &&
    dropoff.trim() && pickup.trim() && timeSlot && departureDate,
  );

  return (
    <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
      <FlowPageHeader title="Edit Agency Booking" actions={<>
        <Button color="secondary" onClick={() => router.push(detailHref)}>Cancel</Button>
        <Button disabled={!canSave} onClick={() => { setFlash(`${groupName} updated successfully`); router.push(detailHref); }}>Update</Button>
      </>} />

      <FormSection title="Booking Details" primary>
        <div className="grid max-w-[1040px] gap-5 md:grid-cols-2">
          <TextField label="Group Name" value={groupName} onChange={setGroupName} required />
          <TextField label="Group Representative Name" value={representative} onChange={setRepresentative} required />
          <TextField label="Representative Email Address" type="email" value={email} onChange={setEmail} required isInvalid={email.length > 0 && !emailIsValid} />
          <PhoneField value={phone} onChange={setPhone} isInvalid={phone.length > 0 && !phoneIsValid} />
        </div>
      </FormSection>

      <FormSection title="Arrival Service">
        <div className="grid max-w-[1040px] gap-5 md:grid-cols-2">
          <DateField label="Arrival Date" value={arrivalDate} onChange={setArrivalDate} />
          <TextField label="Drop-off location (Hotel/Address)" value={dropoff} onChange={setDropoff} required />
        </div>
      </FormSection>

      <FormSection title="Departure Service">
        <div className="grid max-w-[1040px] gap-5 md:grid-cols-2">
          <TextField label="Pickup location (Hotel/Address)" value={pickup} onChange={setPickup} required />
          <Field>
            <FieldLabel>Time Slots<span className="text-destructive">*</span></FieldLabel>
            <Select value={timeSlot} onValueChange={(value) => setTimeSlot(String(value ?? ""))}>
              <SelectTrigger size="lg"><SelectValue /></SelectTrigger>
              <SelectPopup>{timeSlots.map((slot) => <SelectItem key={slot} value={slot}>{slot}</SelectItem>)}</SelectPopup>
            </Select>
          </Field>
          <DateField label="Departure Date" value={departureDate} onChange={setDepartureDate} />
        </div>
      </FormSection>

    </div>
  );
}

function FormSection({ title, children }: { title: string; primary?: boolean; children: ReactNode }) {
  return <section className="mt-4 rounded-xl border border-[#d5dde2] bg-white p-5 first:mt-0"><h2 className="text-[18px] font-semibold text-brand">{title}</h2><div className="mt-6">{children}</div></section>;
}

function TextField({ label, value, onChange, required, type = "text", isInvalid = false }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; type?: string; isInvalid?: boolean }) {
  return <Field><FieldLabel>{label}{required && <span className="text-destructive">*</span>}</FieldLabel><Input size="lg" type={type} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={isInvalid || undefined} /></Field>;
}

function DateField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <Field><FieldLabel>{label}<span className="text-destructive">*</span></FieldLabel><DatePicker value={value} onValueChange={onChange} ariaLabel={label} /></Field>;
}

function PhoneField({ value, onChange, isInvalid }: { value: string; onChange: (value: string) => void; isInvalid: boolean }) {
  return <Field><FieldLabel>Representative Phone Number<span className="text-destructive">*</span></FieldLabel><InputGroup><InputGroupAddon><InputGroupText>+971</InputGroupText></InputGroupAddon><InputGroupInput size="lg" type="tel" inputMode="tel" value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={isInvalid || undefined} /></InputGroup></Field>;
}
