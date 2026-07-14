import { AddFaqBoard } from "@/components/add-faq-board";
import { AppShell } from "@/components/app-shell";

export default function AddFaqPage() {
  return (
    <AppShell
      activeSubItem="Help Center"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Help Center", href: "/help-center" },
        { label: "Add FAQ" },
      ]}
    >
      <AddFaqBoard />
    </AppShell>
  );
}
