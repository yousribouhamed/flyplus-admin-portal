import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ControlTowerDetailBoard } from "@/components/control-tower-detail-board";
import { getControlFlightDetail } from "@/data";

export default async function ControlTowerDetailPage({
  params,
}: {
  params: Promise<{ flight: string }>;
}) {
  const { flight } = await params;
  const detail = getControlFlightDetail(decodeURIComponent(flight));

  if (!detail) notFound();

  return (
    <AppShell
      activeSubItem="Control Tower"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/live-view" },
        { label: "Control Tower", href: "/control-tower" },
        { label: detail.flight },
      ]}
    >
      <ControlTowerDetailBoard detail={detail} />
    </AppShell>
  );
}
