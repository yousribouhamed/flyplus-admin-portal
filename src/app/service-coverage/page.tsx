import { AppShell } from "@/components/app-shell";
import { ServiceCoverageBoard } from "@/components/service-coverage-board";

export default function ServiceCoveragePage() {
  return (
    <AppShell activeSubItem="Service Coverage">
      <ServiceCoverageBoard />
    </AppShell>
  );
}
