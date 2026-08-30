import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AddContactEntryBoard } from "@/components/add-contact-entry-board";
import { HELP_CONTACTS } from "@/data";

export default async function EditContactEntryPage({
  params,
}: {
  params: Promise<{ contact: string }>;
}) {
  const { contact } = await params;
  const contactIndex = Number(contact);
  const entry = Number.isInteger(contactIndex) ? HELP_CONTACTS[contactIndex] : undefined;

  if (!entry) notFound();

  return (
    <AppShell
      activeSubItem="Help Center"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Help Center", href: "/help-center?tab=contact" },
        { label: entry.title },
        { label: "Edit" },
      ]}
    >
      <AddContactEntryBoard contact={entry} />
    </AppShell>
  );
}
