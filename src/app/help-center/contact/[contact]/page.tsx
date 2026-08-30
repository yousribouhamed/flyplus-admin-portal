import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { SupportEntryDetailBoard } from "@/components/support-entry-detail-board";
import { HELP_CONTACTS } from "@/data";

export default async function SupportEntryDetailPage({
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
      ]}
    >
      <SupportEntryDetailBoard entry={entry} contactIndex={contactIndex} />
    </AppShell>
  );
}
