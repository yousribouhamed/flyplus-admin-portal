import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AddRoleBoard } from "@/components/add-role-board";
import { ROLES } from "@/data";

export default async function EditRolePage({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  const name = decodeURIComponent(role);
  const entry = ROLES.find((item) => item.name === name);

  if (!entry) notFound();

  return (
    <AppShell
      activeSubItem="Roles"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Roles", href: "/roles" },
        { label: entry.name, href: "/roles" },
        { label: "Edit" },
      ]}
    >
      <AddRoleBoard role={entry} />
    </AppShell>
  );
}
