import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AIRPORTS } from "@/data/airports";
import { AirportDetailBoard } from "@/components/airport-detail-board";

export default async function AirportDetailPage({ params }: { params: Promise<{ airport: string }> }) {
  const { airport: airportParam } = await params;
  const airportName = decodeURIComponent(airportParam);
  const airport = AIRPORTS.find((item) => item.name === airportName);

  if (!airport) notFound();

  return (
    <AppShell
      activeSubItem="Airport"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Configurations" },
        { label: "Airport", href: "/airport" },
        { label: "Airport Details" },
      ]}
    >
      <AirportDetailBoard airport={airport} />
    </AppShell>
  );
}
