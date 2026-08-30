import { AppShell } from "@/components/app-shell";
import { AgentManagementBoard } from "@/components/agent-management-board";
import { SlotsBoard } from "@/components/slots-board";

export default async function AgentManagementPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams;
  const isSlotsView = view === "slots";

  return (
    <AppShell activeSubItem={isSlotsView ? "Slots+" : "Agent Management"}>
      {isSlotsView ? <SlotsBoard /> : <AgentManagementBoard />}
    </AppShell>
  );
}
