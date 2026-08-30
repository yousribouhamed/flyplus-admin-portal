import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { DocumentViewBoard } from "@/components/document-view-board";
import { KNOWLEDGE_DOCUMENTS } from "@/data";

export default async function KnowledgeDocumentViewPage({
  params,
}: {
  params: Promise<{ document: string }>;
}) {
  const { document } = await params;
  const documentIndex = Number(document);
  const entry = Number.isInteger(documentIndex) ? KNOWLEDGE_DOCUMENTS[documentIndex] : undefined;

  if (!entry) notFound();

  return (
    <AppShell
      activeSubItem="Knowledge Base"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Knowledge Base", href: "/knowledge-base" },
        { label: entry.title },
      ]}
    >
      <DocumentViewBoard document={entry} documentIndex={documentIndex} />
    </AppShell>
  );
}
