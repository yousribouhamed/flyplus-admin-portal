import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ArticleDetailBoard } from "@/components/article-detail-board";
import { HELP_ARTICLES } from "@/data";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ article: string }>;
}) {
  const { article } = await params;
  const articleIndex = Number(article);
  const entry = Number.isInteger(articleIndex) ? HELP_ARTICLES[articleIndex] : undefined;

  if (!entry) notFound();

  return (
    <AppShell
      activeSubItem="Help Center"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Help Center", href: "/help-center" },
        { label: entry.title },
      ]}
    >
      <ArticleDetailBoard article={entry} articleIndex={articleIndex} />
    </AppShell>
  );
}
