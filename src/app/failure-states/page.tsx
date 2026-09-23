import { AppShell } from "@/components/app-shell";
import { FailureStatesBoard } from "@/components/failure-states-board";

export default function FailureStatesPage() {
  return (
    <AppShell
      activeSubItem="Customer Booking"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Failure states" },
      ]}
    >
      <FailureStatesBoard />
    </AppShell>
  );
}
