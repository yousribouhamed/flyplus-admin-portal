import { AppShell } from "@/components/app-shell"; import { AddUserBoard } from "@/components/add-user-board";
export default function AddUserPage() { return <AppShell activeSubItem="Users" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Users", href: "/users" }, { label: "Add User" }]}><AddUserBoard /></AppShell>; }
