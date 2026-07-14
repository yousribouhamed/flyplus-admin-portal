import { AppShell } from "@/components/app-shell"; import { AddAirlineBoard } from "@/components/add-airline-board";
export default function AddAirlinePage() { return <AppShell activeSubItem="Airlines" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Airlines", href: "/airlines" }, { label: "Add Airline" }]}><AddAirlineBoard /></AppShell>; }
