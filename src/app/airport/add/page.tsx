import { AppShell } from "@/components/app-shell"; import { AddAirportBoard } from "@/components/add-airport-board";
export default function AddAirportPage() { return <AppShell activeSubItem="Airport" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Airport", href: "/airport" }, { label: "Add Airport" }]}><AddAirportBoard /></AppShell>; }
