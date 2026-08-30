import { AppShell } from "@/components/app-shell";
import { KnowledgeCategoryFormBoard } from "@/components/knowledge-category-form-board";

export default function AddKnowledgeCategoryPage() {
  return (
    <AppShell
      activeSubItem="Knowledge Base"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Knowledge Base", href: "/knowledge-base?tab=categories" },
        { label: "Add Category" },
      ]}
    >
      <KnowledgeCategoryFormBoard />
    </AppShell>
  );
}
