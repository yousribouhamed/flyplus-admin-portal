import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ViewAgencyBoard } from "@/components/view-agency-board";
import { TRAVEL_AGENCIES } from "@/data";

export default async function ViewAgencyPage({
  params,
}: {
  params: Promise<{ agency: string }>;
}) {
  const { agency } = await params;
  const name = decodeURIComponent(agency);
  const entry = TRAVEL_AGENCIES.find((item) => item.agency === name);

  if (!entry) notFound();

  return (
    <AppShell
      activeSubItem="Travel Agency"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Travel Agency", href: "/travel-agency" },
        { label: entry.agency },
      ]}
    >
      <ViewAgencyBoard agency={entry} />
    </AppShell>
  );
}
