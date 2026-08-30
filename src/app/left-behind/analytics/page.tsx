import { AppShell } from "@/components/app-shell";
import { CustomerBookingAnalyticsBoard } from "@/components/customer-booking-analytics-board";

export default function LeftBehindAnalyticsPage() {
  return (
    <AppShell
      activeSubItem="Left Behind"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/live-view" },
        { label: "Left Behind", href: "/left-behind" },
        { label: "Left Behind Analytics" },
      ]}
    >
      <CustomerBookingAnalyticsBoard variant="left-behind" />
    </AppShell>
  );
}
