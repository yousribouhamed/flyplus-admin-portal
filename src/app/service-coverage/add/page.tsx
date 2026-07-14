import { AppShell } from "@/components/app-shell";
import { ServiceCoverageFormBoard } from "@/components/service-coverage-form-board";

export default function AddServiceCoveragePage() {
  return <AppShell activeSubItem="Service Coverage" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Service Coverage", href: "/service-coverage" }, { label: "Add Service Coverage" }]}><ServiceCoverageFormBoard /></AppShell>;
}
