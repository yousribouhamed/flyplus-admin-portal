import { AppShell } from "@/components/app-shell";
import { AddAgencyBoard } from "@/components/add-agency-board";

export default function AddAgencyPage() {
  return (
    <AppShell
      activeSubItem="Agencies"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Agencies", href: "/travel-agency" },
        { label: "Add Agency" },
      ]}
    >
      <AddAgencyBoard />
    </AppShell>
  );
}
