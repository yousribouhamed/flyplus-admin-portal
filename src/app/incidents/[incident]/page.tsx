import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { IncidentDetailRouteBoard } from "@/components/incident-route-boards";

export default async function IncidentDetailPage({ params }: { params: Promise<{ incident: string }> }) {
  const { incident: incidentIndex } = await params;
  const index = Number(incidentIndex);
  if (!Number.isInteger(index) || index < 0) notFound();

  return <AppShell activeSubItem="Incidents" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Incidents", href: "/incidents" }, { label: "Incident Details" }]}><IncidentDetailRouteBoard incidentIndex={index} /></AppShell>;
}
