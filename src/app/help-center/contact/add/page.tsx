import { AddContactEntryBoard } from "@/components/add-contact-entry-board";
import { AppShell } from "@/components/app-shell";

export default function AddContactEntryPage() {
  return (
    <AppShell
      activeSubItem="Help Center"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Help Center", href: "/help-center" },
        { label: "Add Contact Entry" },
      ]}
    >
      <AddContactEntryBoard />
    </AppShell>
  );
}
