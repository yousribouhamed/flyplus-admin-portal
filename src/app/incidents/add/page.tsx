import { AddIncidentBoard } from "@/components/add-incident-board";
import { AppShell } from "@/components/app-shell";

export default function AddIncidentPage() {
  return (
    <AppShell
      activeSubItem="Incidents"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Incidents", href: "/incidents" },
        { label: "Add Incident" },
      ]}
    >
      <AddIncidentBoard />
    </AppShell>
  );
}
