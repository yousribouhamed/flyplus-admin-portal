import { AppShell } from "@/components/app-shell";
import { AddAgencyBoard } from "@/components/add-agency-board";

export default function AddAgencyPage() {
  return (
    <AppShell
      activeSubItem="Travel Agency"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Travel Agency", href: "/travel-agency" },
        { label: "Add Travel Agency" },
      ]}
    >
      <AddAgencyBoard />
    </AppShell>
  );
}
