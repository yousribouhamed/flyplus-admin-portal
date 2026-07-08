import { AgencyBookingsTable } from "@/components/agency-bookings-table";
import { AppShell } from "@/components/app-shell";

export default function AgencyBookingPage() {
  return (
    <AppShell activeSubItem="Agency Booking">
      <AgencyBookingsTable />
    </AppShell>
  );
}
