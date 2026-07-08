import { AppShell } from "@/components/app-shell";
import { AgentManagementBoard } from "@/components/agent-management-board";

export default function AgentManagementPage() {
  return (
    <AppShell activeSubItem="Agent Management">
      <AgentManagementBoard />
    </AppShell>
  );
}
