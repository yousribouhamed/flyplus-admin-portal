import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AccessRestricted } from "@/components/access-restricted";
import { EditAgencyBookingBoard } from "@/components/edit-agency-booking-board";
import { AGENCY_BOOKINGS } from "@/data";
import { accessRestrictedCopy, canManageAgencyBooking } from "@/lib/permissions";

export default async function EditAgencyBookingPage({ params }: { params: Promise<{ booking: string }> }) {
  const { booking: bookingParam } = await params;
  const index = Number(bookingParam);
  const booking = Number.isInteger(index) ? AGENCY_BOOKINGS[index] : undefined;

  if (!booking) notFound();

  return (
    <AppShell
      activeSubItem="Agency Booking"
      breadcrumbs={[
        { label: "Booking", href: "/agency-booking" },
        { label: "Booking Details", href: `/agency-booking/${index}` },
        { label: "Edit Booking" },
      ]}
    >
      {canManageAgencyBooking(booking.agency) ? (
        <EditAgencyBookingBoard booking={booking} bookingIndex={index} />
      ) : (
        <AccessRestricted
          description={accessRestrictedCopy.action}
          backHref="/agency-booking"
          backLabel="Back to bookings"
        />
      )}
    </AppShell>
  );
}
