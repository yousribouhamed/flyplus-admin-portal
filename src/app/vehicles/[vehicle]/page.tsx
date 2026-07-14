import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ViewVehicleBoard } from "@/components/view-vehicle-board";
import { VEHICLES } from "@/data";

export default async function ViewVehiclePage({
  params,
}: {
  params: Promise<{ vehicle: string }>;
}) {
  const { vehicle } = await params;
  const plate = decodeURIComponent(vehicle);
  const entry = VEHICLES.find((item) => item.plate === plate);

  if (!entry) notFound();

  return (
    <AppShell
      activeSubItem="Vehicles"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Vehicles", href: "/vehicles" },
        { label: entry.name },
      ]}
    >
      <ViewVehicleBoard vehicle={entry} />
    </AppShell>
  );
}
