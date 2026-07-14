import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { IncidentDetailBoard } from "@/components/incident-detail-board";
import { INCIDENTS } from "@/data";

export default async function IncidentDetailPage({ params }: { params: Promise<{ incident: string }> }) {
  const { incident: incidentIndex } = await params;
  const index = Number(incidentIndex);
  if (!Number.isInteger(index) || index < 0 || index >= INCIDENTS.length) notFound();
  const incident = INCIDENTS[index];

  return <AppShell activeSubItem="Incidents" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Incidents", href: "/incidents" }, { label: "Incident Details" }]}><IncidentDetailBoard incident={incident} incidentIndex={index} /></AppShell>;
}
