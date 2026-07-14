import { AppShell } from "@/components/app-shell"; import { AddDeskBoard } from "@/components/add-desk-board";
export default function AddDeskPage() { return <AppShell activeSubItem="Desks" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Desks", href: "/desks" }, { label: "Add Desk" }]}><AddDeskBoard /></AppShell>; }
