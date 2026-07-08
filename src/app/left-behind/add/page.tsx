import { AddLeftBehindRequestBoard } from "@/components/add-left-behind-request-board";
import { AppShell } from "@/components/app-shell";

export default function AddLeftBehindRequestPage() {
  return (
    <AppShell
      activeSubItem="Left Behind"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/live-view" },
        { label: "Left Behind", href: "/left-behind" },
        { label: "Add Left Behind Request" },
      ]}
    >
      <AddLeftBehindRequestBoard />
    </AppShell>
  );
}
