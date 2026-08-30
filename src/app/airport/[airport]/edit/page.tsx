import { notFound } from "next/navigation";
import { AddAirportBoard } from "@/components/add-airport-board";
import { AppShell } from "@/components/app-shell";
import { AIRPORTS } from "@/data/airports";

export default async function EditAirportPage({ params }: { params: Promise<{ airport: string }> }) {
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
        { label: "Airport Details", href: `/airport/${encodeURIComponent(airport.name)}` },
        { label: "Edit Airport" },
      ]}
    >
      <AddAirportBoard airport={airport} />
    </AppShell>
  );
}
