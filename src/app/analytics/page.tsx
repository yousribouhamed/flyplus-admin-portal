import { AppShell } from "@/components/app-shell";
import { BookingAnalyticsBoard } from "@/components/booking-analytics-board";

export default function AnalyticsPage() {
  return (
    <AppShell activeSubItem="Analytics">
      <BookingAnalyticsBoard />
    </AppShell>
  );
}
