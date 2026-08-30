import { AppShell } from "@/components/app-shell";
import { KnowledgeBaseBoard } from "@/components/knowledge-base-board";

export default async function KnowledgeBasePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const initialTab = tab === "categories" || tab === "activity" ? tab : "documents";

  return (
    <AppShell activeSubItem="Knowledge Base">
      <KnowledgeBaseBoard initialTab={initialTab} />
    </AppShell>
  );
}
