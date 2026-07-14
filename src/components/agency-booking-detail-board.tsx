"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/button";
import { ActivityLog, type ActivityLogEntry } from "@/components/activity-log";
import { Input } from "@/components/ui/input";
import type { AgencyBooking } from "@/data";
import { ChevronLeft, ChevronRight, Search } from "@/icons";

const logs: ActivityLogEntry[] = [
  { actor: "Yousri Bouhamed", action: "updated the booking details", timestamp: "Feb 23, 2026 · 2:30 PM", category: "update" },
  { actor: "Yousri Bouhamed", action: "confirmed the baggage assignment", timestamp: "Feb 23, 2026 · 2:30 PM", category: "assignment" },
  { actor: "Ayax", action: "updated the pickup address", timestamp: "Feb 23, 2026 · 2:30 PM", category: "location" },
  { actor: "Christina", action: "updated the flight details", timestamp: "Feb 23, 2026 · 2:30 PM", category: "flight" },
  { actor: "Ayax", action: "updated the payment notification", timestamp: "Feb 23, 2026 · 2:30 PM", category: "contact" },
];

export function AgencyBookingDetailBoard({ booking, bookingIndex, initiallyEditing = false }: { booking: AgencyBooking; bookingIndex: number; initiallyEditing?: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState(initiallyEditing);
  const [firstName, setFirstName] = useState(booking.name.split(" ")[0]);
  const [lastName, setLastName] = useState(booking.name.split(" ").slice(1).join(" "));
  const [bags, setBags] = useState(booking.bags);
  const [query, setQuery] = useState("");

  const finishEdit = () => { setEditing(false); router.push(`/agency-booking/${bookingIndex}`); };
  return <div className="flex flex-col gap-3 pb-8" style={{ fontFamily: "var(--font-ui)" }}>
    <div className="grid grid-cols-6 gap-1.5"><span className="h-1 rounded-full bg-brand" />{Array.from({ length: 5 }).map((_, index) => <span key={index} className="h-1 rounded-full bg-[#dbeafe]" />)}</div>
    <div className="flex items-center justify-between border-b border-[#eaecf0] pb-3"><span className="rounded-full bg-[#ffefd3] px-2 py-1 text-[11px] font-semibold text-[#b54708]">Payment Pending</span><button type="button" className="rounded-md bg-[#f04438] px-3 py-2 text-[13px] font-semibold text-white" onClick={() => router.push("/agency-booking")}>Cancel Booking</button></div>
    <Section title="Booking Details" action={<Button onClick={() => editing ? finishEdit() : setEditing(true)}>{editing ? "Save" : "Edit"}</Button>}>
      <DetailGrid><EditableDetail label="First name" value={firstName} editing={editing} onChange={setFirstName} /><EditableDetail label="Last name" value={lastName} editing={editing} onChange={setLastName} /><Detail label="Email address" value={`${booking.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`} /><Detail label="Phone number" value="0586272193" /><Detail label="Agency name" value="Travel Wings" /><Detail label="Created by" value="Ayax Bader" /><Detail label="PNR" value="YG1986" /></DetailGrid>
    </Section>
    <Section title="Flight Details"><DetailGrid><Detail label="Departure airport" value="King Khalid International Airport" /><Detail label="Arrival airport" value="King Abdulaziz International Airport" /><Detail label="Flight number" value={booking.flights} /><EditableDetail label="Number of bags" value={String(bags)} editing={editing} onChange={(value) => setBags(Number(value) || 0)} inputMode="numeric" /><Detail label="Departure date/time" value="June 12, 2025 - 03:45" /><Detail label="Address" value="7215 King Fahad Rd, Al Olaya, Riyadh 12211" /></DetailGrid></Section>
    <Section title="Payment Details" action={<span className="rounded-full bg-[#d0b900] px-2 py-1 text-[11px] font-semibold text-white">Payment Pending</span>}><div className="flex max-w-[620px] gap-2"><div className="flex min-w-0 flex-1 items-center rounded-lg border border-[#d0d5dd] bg-white px-3 text-[13px] text-[#344054]">https://payment.example.com/booking-1753866608618</div><Button>Pay Now</Button></div><div className="mt-3 rounded-lg border border-[#eaecf0] bg-[#fcfcfd] p-3 text-[12px] text-[#475467]"><Price label="Base price" value="125 SAR" /><Price label="VAT" value="125 SAR" /><Price label="Discount" value="125 SAR" /><Price label="Total charges" value="125 SAR" strong /></div></Section>
    <Section title="Booking Tracking"><div className="rounded-lg border border-[#dbeafe] bg-[#f5f9ff] p-3"><p className="text-[12px] text-[#667085]">Service: Door to Door</p>{["Pickup from Airport Checkout Desk", "Confirmed", "In Customer Drop Off Task", "Bag is out for delivery"].map((item, index) => <div key={item} className={`flex gap-3 py-2 ${index ? "border-t border-[#dbeafe]" : ""}`}><span className={`mt-1 grid size-4 place-items-center rounded-full text-[10px] text-white ${index === 3 ? "bg-brand" : "bg-[#12b76a]"}`}>{index === 3 ? "•" : "✓"}</span><div><p className="text-[11px] text-[#98a2b3]">22/02/2025 - 9:01 AM</p><p className="text-[12px] font-semibold text-[#22292f]">{item}</p></div></div>)}</div></Section>
    <Logs />
    <BagDetails count={bags} query={query} onQuery={setQuery} />
    {editing && <div className="flex justify-end gap-2 border-t border-[#eaecf0] pt-4"><Button color="secondary" onClick={() => { setEditing(false); router.push(`/agency-booking/${bookingIndex}`); }}>Cancel</Button><Button onClick={finishEdit}>Update</Button></div>}
  </div>;
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) { return <section className="rounded-xl border border-[#d5dde2] bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-[16px] font-semibold text-brand">{title}</h2>{action}</div><div className="mt-4">{children}</div></section>; }
function DetailGrid({ children }: { children: React.ReactNode }) { return <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">{children}</dl>; }
function Detail({ label, value }: { label: string; value: string }) { return <div className="min-w-0"><dt className="text-[12px] font-medium text-[#7890a5]">{label}</dt><dd className="mt-1 text-[13px] font-semibold text-[#22292f]">{value}</dd></div>; }
function EditableDetail({ label, value, editing, onChange, inputMode }: { label: string; value: string; editing: boolean; onChange: (value: string) => void; inputMode?: "numeric" }) { return <div className="min-w-0"><dt className="text-[12px] font-medium text-[#7890a5]">{label}</dt><dd className="mt-1">{editing ? <Input size="sm" inputMode={inputMode} value={value} onChange={(event) => onChange(event.target.value)} /> : <span className="text-[13px] font-semibold text-[#22292f]">{value}</span>}</dd></div>; }
function Price({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) { return <div className={`flex justify-between py-0.5 ${strong ? "mt-1 border-t border-[#eaecf0] pt-2 font-semibold text-[#22292f]" : ""}`}><span>{label}</span><span>{value}</span></div>; }
function Logs() { return <ActivityLog entries={logs} />; }
function BagDetails({ count, query, onQuery }: { count: number; query: string; onQuery: (value: string) => void }) { const bags = Array.from({ length: Math.max(1, count) }, (_, index) => `BAG-${String(index + 1).padStart(3, "0")}`).filter((tag) => tag.toLowerCase().includes(query.toLowerCase())); return <Section title="Bag Details" action={<div className="flex h-8 items-center gap-2 rounded-lg border border-[#d0d5dd] px-2"><Search width={14} height={14} className="text-[#98a2b3]" /><input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Bag tag, barcode" className="w-40 bg-transparent text-[12px] outline-none placeholder:text-[#98a2b3]" /></div>}><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{bags.map((tag) => <article key={tag} className="rounded-xl border border-[#eaecf0] p-3"><h3 className="text-[13px] font-semibold text-[#22292f]">{tag}</h3><div className="mt-3 flex gap-3"><img src="/fly-plus-logo.svg" alt="Fly+ bag identifier" className="size-24 rounded-md bg-[#ffe600] p-3" /><div className="min-w-0 flex-1"><BagField label="Bag tag/barcode" value="193HFA" /><BagField label="Gender" value="Male" /></div></div><BagField label="Passenger name" value="193HFA" /><div className="mt-2 grid grid-cols-3 gap-2"><BagField label="Hotel name" value="Garaxo Palace" /><BagField label="Room" value="911" /><BagField label="Area" value="Downtown" /></div><BagField label="Notes" value="Special instructions..." /></article>)}</div><div className="mt-4 flex items-center justify-between"><button type="button" className="grid size-8 place-items-center rounded-md border border-[#e4e7ec]"><ChevronLeft width={16} height={16} /></button><p className="text-[13px] text-[#667085]">Page <span className="font-semibold text-[#22292f]">1</span> of 1</p><button type="button" className="grid size-8 place-items-center rounded-md border border-[#e4e7ec]"><ChevronRight width={16} height={16} /></button></div></Section>; }
function BagField({ label, value }: { label: string; value: string }) { return <div className="mt-2"><p className="text-[10px] font-medium text-[#475467]">{label}</p><p className="mt-1 rounded bg-[#f2f4f7] px-2 py-1.5 text-[11px] text-[#344054]">{value}</p></div>; }
