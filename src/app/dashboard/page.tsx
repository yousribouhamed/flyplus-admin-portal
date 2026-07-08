import { AppShell } from "@/components/app-shell";
import { DashboardBoard } from "@/components/dashboard-board";

export default function DashboardPage() {
  return (
    <AppShell activeSubItem="Dashboard">
      <DashboardBoard />
    </AppShell>
  );
}
