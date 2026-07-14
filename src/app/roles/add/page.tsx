import { AppShell } from "@/components/app-shell"; import { AddRoleBoard } from "@/components/add-role-board";
export default function AddRolePage() { return <AppShell activeSubItem="Roles" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Roles", href: "/roles" }, { label: "Add Role" }]}><AddRoleBoard /></AppShell>; }
