import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AgencyBookingDetailBoard } from "@/components/agency-booking-detail-board";
import { AGENCY_BOOKINGS } from "@/data";

export default async function AgencyBookingDetailPage({ params }: { params: Promise<{ booking: string }> }) { const { booking: bookingParam } = await params; const index = Number(bookingParam); const booking = Number.isInteger(index) ? AGENCY_BOOKINGS[index] : undefined; if (!booking) notFound(); return <AppShell activeSubItem="Agency Booking" breadcrumbs={[{ label: "Booking", href: "/agency-booking" }, { label: "Booking Details" }]}><AgencyBookingDetailBoard booking={booking} bookingIndex={index} /></AppShell>; }
