import { AppShell } from "@/components/app-shell";
import { ServiceCoverageFormBoard } from "@/components/service-coverage-form-board";

export default async function EditServiceCoveragePage({ params }: { params: Promise<{ coverage: string }> }) {
  const { coverage } = await params;
  return <AppShell activeSubItem="Service Coverage" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Service Coverage", href: "/service-coverage" }, { label: "Edit Service Coverage" }]}><ServiceCoverageFormBoard coverageId={coverage} /></AppShell>;
}
