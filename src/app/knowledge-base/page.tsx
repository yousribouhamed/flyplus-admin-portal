import { AppShell } from "@/components/app-shell";
import { KnowledgeBaseBoard } from "@/components/knowledge-base-board";

export default function KnowledgeBasePage() {
  return (
    <AppShell activeSubItem="Knowledge Base">
      <KnowledgeBaseBoard />
    </AppShell>
  );
}
