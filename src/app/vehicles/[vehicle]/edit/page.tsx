import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EditVehicleBoard } from "@/components/edit-vehicle-board";
import { VEHICLES } from "@/data";

export default async function EditVehiclePage({ params }: { params: Promise<{ vehicle: string }> }) { const { vehicle: vehicleParam } = await params; const vehicle = VEHICLES.find((entry) => entry.plate === decodeURIComponent(vehicleParam)); if (!vehicle) notFound(); return <AppShell activeSubItem="Vehicles" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Vehicles", href: "/vehicles" }, { label: vehicle.name, href: `/vehicles/${encodeURIComponent(vehicle.plate)}` }, { label: "Edit Vehicle" }]}><EditVehicleBoard vehicle={vehicle} /></AppShell>; }
