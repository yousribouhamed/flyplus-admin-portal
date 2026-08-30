import { AppShell } from "@/components/app-shell";
import { AddBookingBoard } from "@/components/add-booking-board";

export default function AddBookingPage() {
  return (
    <AppShell
      activeSubItem="Agency Booking"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/live-view" },
        { label: "Agency Booking", href: "/agency-booking" },
        { label: "Create Booking" },
      ]}
    >
      <AddBookingBoard />
    </AppShell>
  );
}
