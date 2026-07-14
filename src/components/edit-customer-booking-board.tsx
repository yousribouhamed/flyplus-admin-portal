"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Booking } from "@/data";
import { Calendar } from "@/icons";

const times = ["06:00 AM", "10:12 AM", "11:15 AM", "02:45 PM", "03:45 PM", "08:30 PM"];

export function EditCustomerBookingBoard({ booking, bookingKey }: { booking: Booking; bookingKey: string }) {
  const router = useRouter();
  const [groupName, setGroupName] = useState(booking.organization);
  const [representative, setRepresentative] = useState(booking.customer);
  const [email, setEmail] = useState(`${booking.customer.toLowerCase().replace(/\s+/g, ".")}@gmail.com`);
  const [phone, setPhone] = useState(booking.phone.replace(/^\+/, ""));
  const [arrivalDate, setArrivalDate] = useState(booking.date);
  const [dropoff, setDropoff] = useState(booking.dropoff);
  const [pickup, setPickup] = useState(booking.pickup);
  const [time, setTime] = useState(booking.time);
  const [departureDate, setDepartureDate] = useState(booking.date);
  const emailIsValid = /^\S+@\S+\.\S+$/.test(email);
  const phoneIsValid = /^[0-9\s-]{7,}$/.test(phone);
  const canSave = groupName.trim() && representative.trim() && emailIsValid && phoneIsValid && arrivalDate && dropoff.trim() && pickup.trim() && time && departureDate;
  const dismiss = () => router.push(`/customer-booking/${encodeURIComponent(bookingKey)}`);

  return <div className="pb-8" style={{ fontFamily: "var(--font-ui)" }}>
    <FormSection title="Booking Details" primary><div className="grid max-w-[920px] gap-5 md:grid-cols-2"><TextField label="Group Name" value={groupName} onChange={setGroupName} required /><TextField label="Group Representative Name" value={representative} onChange={setRepresentative} required /><TextField label="Representative Email Address" type="email" value={email} onChange={setEmail} required isInvalid={email.length > 0 && !emailIsValid} /><PhoneField value={phone} onChange={setPhone} isInvalid={phone.length > 0 && !phoneIsValid} /></div></FormSection>
    <FormSection title="Arrival Service"><div className="grid max-w-[920px] gap-5 md:grid-cols-2"><DateField label="Arrival Date" value={arrivalDate} onChange={setArrivalDate} /><TextField label="Drop-off location (Hotel/Address)" value={dropoff} onChange={setDropoff} required /></div></FormSection>
    <FormSection title="Departure Service"><div className="grid max-w-[920px] gap-5 md:grid-cols-2"><TextField label="Pickup location (Hotel/Address)" value={pickup} onChange={setPickup} required /><Field><FieldLabel>Time Slots<span className="text-destructive">*</span></FieldLabel><Select value={time} onValueChange={(next) => setTime(String(next ?? ""))}><SelectTrigger size="lg"><SelectValue /></SelectTrigger><SelectPopup>{times.map((slot) => <SelectItem key={slot} value={slot}>{slot}</SelectItem>)}</SelectPopup></Select></Field><DateField label="Departure Date" value={departureDate} onChange={setDepartureDate} /></div></FormSection>
    <div className="mt-5 flex justify-end gap-2 border-t border-[#eaecf0] pt-4"><Button color="secondary" onClick={dismiss}>Dismiss</Button><Button disabled={!canSave} onClick={dismiss}>Save Changes</Button></div>
  </div>;
}

function FormSection({ title, primary = false, children }: { title: string; primary?: boolean; children: React.ReactNode }) { const Heading = primary ? "h1" : "h2"; return <section className="mt-4 rounded-xl border border-[#d5dde2] bg-white p-5 first:mt-0"><Heading className="text-[18px] font-semibold text-brand">{title}</Heading><div className="mt-6">{children}</div></section>; }
function TextField({ label, value, onChange, required, type = "text", isInvalid = false }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; type?: string; isInvalid?: boolean }) { return <Field><FieldLabel>{label}{required && <span className="text-destructive">*</span>}</FieldLabel><Input size="lg" type={type} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={isInvalid || undefined} /></Field>; }
function DateField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) { return <Field><FieldLabel>{label}<span className="text-destructive">*</span></FieldLabel><div className="relative w-full"><Input size="lg" value={value} onChange={(event) => onChange(event.target.value)} /><Calendar width={18} height={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98a2b3]" /></div></Field>; }
function PhoneField({ value, onChange, isInvalid }: { value: string; onChange: (value: string) => void; isInvalid: boolean }) { return <Field><FieldLabel>Representative Phone Number<span className="text-destructive">*</span></FieldLabel><InputGroup><InputGroupAddon><InputGroupText>+971</InputGroupText></InputGroupAddon><InputGroupInput size="lg" type="tel" inputMode="tel" value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={isInvalid || undefined} /></InputGroup></Field>; }
