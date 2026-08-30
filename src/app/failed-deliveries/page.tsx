import { AppShell } from "@/components/app-shell";
import { FailedDeliveriesBoard } from "@/components/failed-deliveries-board";

export default function FailedDeliveriesPage() {
  return (
    <AppShell activeSubItem="Failed Deliveries">
      <FailedDeliveriesBoard />
    </AppShell>
  );
}
