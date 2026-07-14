import { AppShell } from "@/components/app-shell";
import { CancellationHistoryBoard } from "@/components/cancellation-history-board";

export default function CancellationsPage() {
  return (
    <AppShell
      activeSubItem="Cancellations"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Cancellations" },
      ]}
    >
      <CancellationHistoryBoard />
    </AppShell>
  );
}
