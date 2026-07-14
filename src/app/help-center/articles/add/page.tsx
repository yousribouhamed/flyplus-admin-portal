import { AddArticleBoard } from "@/components/add-article-board";
import { AppShell } from "@/components/app-shell";

export default function AddArticlePage() {
  return (
    <AppShell
      activeSubItem="Help Center"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Help Center", href: "/help-center" },
        { label: "Add Article" },
      ]}
    >
      <AddArticleBoard />
    </AppShell>
  );
}
