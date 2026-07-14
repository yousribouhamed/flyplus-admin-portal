import { AppShell } from "@/components/app-shell";
import { UploadDocumentBoard } from "@/components/upload-document-board";

export default function UploadDocumentPage() {
  return (
    <AppShell
      activeSubItem="Knowledge Base"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Knowledge Base", href: "/knowledge-base" },
        { label: "Upload Document" },
      ]}
    >
      <UploadDocumentBoard />
    </AppShell>
  );
}
