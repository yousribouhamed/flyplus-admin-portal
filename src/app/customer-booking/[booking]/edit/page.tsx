import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EditCustomerBookingBoard } from "@/components/edit-customer-booking-board";
import { BOOKINGS } from "@/data";

export default async function EditCustomerBookingPage({ params }: { params: Promise<{ booking: string }> }) { const { booking: bookingParam } = await params; const key = decodeURIComponent(bookingParam); const entry = BOOKINGS.map((item, index) => ({ item, key: `${item.id}-${item.customer}-${index}` })).find((item) => item.key === key); if (!entry) notFound(); return <AppShell activeSubItem="Customer Booking" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Customer Booking", href: "/" }, { label: "Booking Details", href: `/customer-booking/${encodeURIComponent(key)}` }, { label: "Edit Booking" }]}><EditCustomerBookingBoard booking={entry.item} bookingKey={key} /></AppShell>; }
