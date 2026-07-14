import { AddAgentBoard } from "@/components/add-agent-board";
import { AppShell } from "@/components/app-shell";

export default function AddAgentPage() {
  return (
    <AppShell
      activeSubItem="Agent Management"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/live-view" },
        { label: "Agent Management", href: "/agent-management" },
        { label: "Add Agent" },
      ]}
    >
      <AddAgentBoard />
    </AppShell>
  );
}
