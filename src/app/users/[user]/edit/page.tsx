import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AddUserBoard } from "@/components/add-user-board";
import { USERS } from "@/data";

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ user: string }>;
}) {
  const { user } = await params;
  const name = decodeURIComponent(user);
  const entry = USERS.find((item) => item.name === name);

  if (!entry) notFound();

  return (
    <AppShell
      activeSubItem="Users"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Users", href: "/users" },
        { label: entry.name, href: "/users" },
        { label: "Edit" },
      ]}
    >
      <AddUserBoard user={entry} />
    </AppShell>
  );
}
