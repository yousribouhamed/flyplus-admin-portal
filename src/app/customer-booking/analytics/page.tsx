import { AppShell } from "@/components/app-shell";
import { CustomerBookingAnalyticsBoard } from "@/components/customer-booking-analytics-board";

export default function BookingAnalyticsPage() {
  return (
    <AppShell
      activeSubItem="Customer Booking"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/live-view" },
        { label: "Customer Booking", href: "/" },
        { label: "Booking Analytics" },
      ]}
    >
      <CustomerBookingAnalyticsBoard />
    </AppShell>
  );
}
