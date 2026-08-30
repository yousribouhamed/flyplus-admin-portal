import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AccessRestricted } from "@/components/access-restricted";
import { AgencyBookingDetailBoard } from "@/components/agency-booking-detail-board";
import { AGENCY_BOOKINGS } from "@/data";
import { canAccessAgencyBooking } from "@/lib/permissions";

export default async function AgencyBookingDetailPage({ params }: { params: Promise<{ booking: string }> }) {
  const { booking: bookingParam } = await params;
  const index = Number(bookingParam);
  const booking = Number.isInteger(index) ? AGENCY_BOOKINGS[index] : undefined;

  if (!booking) notFound();

  return (
    <AppShell
      activeSubItem="Agency Booking"
      breadcrumbs={[{ label: "Booking", href: "/agency-booking" }, { label: "Booking Details" }]}
    >
      {canAccessAgencyBooking(booking.agency) ? (
        <AgencyBookingDetailBoard booking={booking} bookingIndex={index} />
      ) : (
        <AccessRestricted backHref="/agency-booking" backLabel="Back to bookings" />
      )}
    </AppShell>
  );
}
