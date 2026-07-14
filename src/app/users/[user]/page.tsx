import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { UserDetailBoard } from "@/components/user-detail-board";
import { USERS } from "@/data";

export default async function UserDetailPage({ params }: { params: Promise<{ user: string }> }) { const { user: userParam } = await params; const user = USERS.find((entry) => entry.name === decodeURIComponent(userParam)); if (!user) notFound(); return <AppShell activeSubItem="Users" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Users", href: "/users" }, { label: user.name }]}><UserDetailBoard user={user} /></AppShell>; }
