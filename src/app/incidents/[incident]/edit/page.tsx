import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EditIncidentRouteBoard } from "@/components/incident-route-boards";

export default async function EditIncidentPage({ params }: { params: Promise<{ incident: string }> }) { const { incident: incidentParam } = await params; const index = Number(incidentParam); if (!Number.isInteger(index) || index < 0) notFound(); return <AppShell activeSubItem="Incidents" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Incidents", href: "/incidents" }, { label: "Incident Details", href: `/incidents/${index}` }, { label: "Edit Incident" }]}><EditIncidentRouteBoard incidentIndex={index} /></AppShell>; }
