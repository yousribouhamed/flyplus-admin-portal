import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { UploadDocumentBoard } from "@/components/upload-document-board";
import { KNOWLEDGE_DOCUMENTS } from "@/data";

export default async function EditKnowledgeDocumentPage({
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
        { label: entry.title, href: `/knowledge-base/documents/${documentIndex}` },
        { label: "Edit" },
      ]}
    >
      <UploadDocumentBoard document={entry} documentIndex={documentIndex} />
    </AppShell>
  );
}
