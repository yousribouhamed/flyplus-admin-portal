import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EditAgencyBoard } from "@/components/edit-agency-board";
import { TRAVEL_AGENCIES } from "@/data";

export default async function EditAgencyPage({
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
      activeSubItem="Agencies"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Agencies", href: "/travel-agency" },
        { label: entry.agency, href: `/travel-agency/${encodeURIComponent(entry.agency)}` },
        { label: "Edit Agency" },
      ]}
    >
      <EditAgencyBoard agency={entry} />
    </AppShell>
  );
}
