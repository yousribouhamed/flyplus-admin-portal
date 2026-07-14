import { AppShell } from "@/components/app-shell";
import { AddVehicleBoard } from "@/components/add-vehicle-board";

export default function AddVehiclePage() {
  return (
    <AppShell
      activeSubItem="Vehicles"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Vehicles", href: "/vehicles" },
        { label: "Add Vehicle" },
      ]}
    >
      <AddVehicleBoard />
    </AppShell>
  );
}
