import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EditIncidentBoard } from "@/components/edit-incident-board";
import { INCIDENTS } from "@/data";

export default async function EditIncidentPage({ params }: { params: Promise<{ incident: string }> }) { const { incident: incidentParam } = await params; const index = Number(incidentParam); const incident = Number.isInteger(index) ? INCIDENTS[index] : undefined; if (!incident) notFound(); return <AppShell activeSubItem="Incidents" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Incidents", href: "/incidents" }, { label: "Incident Details", href: `/incidents/${index}` }, { label: "Edit Incident" }]}><EditIncidentBoard incident={incident} incidentIndex={index} /></AppShell>; }
