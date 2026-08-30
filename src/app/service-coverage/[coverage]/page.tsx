import { AppShell } from "@/components/app-shell";
import { ServiceCoverageDetailBoard } from "@/components/service-coverage-detail-board";

export default async function ServiceCoverageDetailPage({ params }: { params: Promise<{ coverage: string }> }) {
  const { coverage } = await params;

  return (
    <AppShell
      activeSubItem="Service Coverage"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Service Coverage", href: "/service-coverage" },
        { label: "Service Coverage Details" },
      ]}
    >
      <ServiceCoverageDetailBoard coverageId={coverage} />
    </AppShell>
  );
}
