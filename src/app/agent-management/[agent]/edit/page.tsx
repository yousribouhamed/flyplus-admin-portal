import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EditAgentBoard } from "@/components/edit-agent-board";
import { AGENTS } from "@/data";

export default async function EditAgentPage({
  params,
}: {
  params: Promise<{ agent: string }>;
}) {
  const { agent } = await params;
  const agentId = decodeURIComponent(agent);
  const entry = AGENTS.find((item) => item.id === agentId);

  if (!entry) notFound();

  return (
    <AppShell
      activeSubItem="Agent Management"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/live-view" },
        { label: "Agent Management", href: "/agent-management" },
        { label: entry.name, href: `/agent-management/${encodeURIComponent(entry.id)}` },
        { label: "Edit Agent" },
      ]}
    >
      <EditAgentBoard agent={entry} />
    </AppShell>
  );
}
