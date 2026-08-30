import { AppShell } from "@/components/app-shell";
import { SlotsConfigurationBoard } from "@/components/slots-configuration-board";

export default async function SlotsConfigurationPage({ params }: { params: Promise<{ airport: string }> }) {
  const { airport } = await params;

  return (
    <AppShell
      activeSubItem="Slots+"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Slots+", href: "/agent-management?view=slots" },
        { label: "View Configuration" },
      ]}
    >
      <SlotsConfigurationBoard airportSlug={airport} />
    </AppShell>
  );
}
