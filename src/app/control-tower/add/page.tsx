import { AppShell } from "@/components/app-shell";
import { AddOperationalFlightBoard } from "@/components/add-operational-flight-board";

export default function AddOperationalFlightPage() {
  return (
    <AppShell
      activeSubItem="Control Tower"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Control Tower", href: "/control-tower" },
        { label: "Create Operational Flight" },
      ]}
    >
      <AddOperationalFlightBoard />
    </AppShell>
  );
}
