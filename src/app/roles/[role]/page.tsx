import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { RoleDetailBoard } from "@/components/role-detail-board";
import { ROLES } from "@/data";

export default async function RoleDetailPage({ params }: { params: Promise<{ role: string }> }) { const { role: roleParam } = await params; const role = ROLES.find((entry) => entry.name === decodeURIComponent(roleParam)); if (!role) notFound(); return <AppShell activeSubItem="Roles" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Roles", href: "/roles" }, { label: role.name }]}><RoleDetailBoard role={role} /></AppShell>; }
