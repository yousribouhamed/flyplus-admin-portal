import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EditDeskBoard } from "@/components/edit-desk-board";
import { DESKS } from "@/data";

export default async function EditDeskPage({ params }: { params: Promise<{ desk: string }> }) {
  const { desk: deskParam } = await params;
  const index = Number(deskParam);
  const desk = Number.isInteger(index) ? DESKS[index] : undefined;
  if (!desk) notFound();

  return (
    <AppShell
      activeSubItem="Desks"
      breadcrumbs={[
        { label: "Dashboard", href: "/dashboard" },
        { label: "Configurations" },
        { label: "Desks", href: "/desks" },
        { label: "Desk Details", href: `/desks/${index}` },
        { label: "Edit Desk" },
      ]}
    >
      <EditDeskBoard desk={desk} deskIndex={index} />
    </AppShell>
  );
}
