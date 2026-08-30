import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AddArticleBoard } from "@/components/add-article-board";
import { HELP_ARTICLES } from "@/data";

export default async function EditArticlePage({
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
        { label: "Help Center", href: "/help-center?tab=articles" },
        { label: entry.title, href: `/help-center/articles/${articleIndex}` },
        { label: "Edit" },
      ]}
    >
      <AddArticleBoard article={entry} articleIndex={articleIndex} />
    </AppShell>
  );
}
