import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { KnowledgeCategoryDetailBoard } from "@/components/knowledge-category-detail-board";
import { getCategoryDocuments, getKnowledgeCategory } from "@/components/knowledge-category-data";

export default async function KnowledgeCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = getKnowledgeCategory(slug);

  if (!category) notFound();

  return (
    <AppShell
      activeSubItem="Knowledge Base"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Knowledge Base", href: "/knowledge-base?tab=categories" },
        { label: category.name },
      ]}
    >
      <KnowledgeCategoryDetailBoard category={category} documents={getCategoryDocuments(slug)} />
    </AppShell>
  );
}
