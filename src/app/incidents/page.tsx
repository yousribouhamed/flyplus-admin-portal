import { AppShell } from "@/components/app-shell";
import { IncidentsTable } from "@/components/incidents-table";

export default function IncidentsPage() {
  return (
    <AppShell activeSubItem="Incidents">
      <IncidentsTable />
    </AppShell>
  );
}
