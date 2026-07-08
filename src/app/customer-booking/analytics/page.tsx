import { AppShell } from "@/components/app-shell";
import { BookingAnalyticsBoard } from "@/components/booking-analytics-board";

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
      <BookingAnalyticsBoard />
    </AppShell>
  );
}
