import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { KnowledgeCategoryFormBoard } from "@/components/knowledge-category-form-board";
import { getKnowledgeCategory } from "@/components/knowledge-category-data";

export default async function EditKnowledgeCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = getKnowledgeCategory(slug);

  if (!category) notFound();

  return (
    <AppShell
      activeSubItem="Knowledge Base"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Knowledge Base", href: "/knowledge-base?tab=categories" },
        { label: category.name, href: `/knowledge-base/categories/${category.slug}` },
        { label: "Edit" },
      ]}
    >
      <KnowledgeCategoryFormBoard category={category} />
    </AppShell>
  );
}
