import { AppShell } from "@/components/app-shell";
import { VehiclesBoard } from "@/components/vehicles-board";

export default function VehiclesPage() {
  return (
    <AppShell activeSubItem="Vehicles">
      <VehiclesBoard />
    </AppShell>
  );
}
