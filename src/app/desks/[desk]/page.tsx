import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { DeskDetailBoard } from "@/components/desk-detail-board";
import { DESKS } from "@/data";

export default async function DeskDetailPage({ params }: { params: Promise<{ desk: string }> }) {
  const { desk: deskParam } = await params;
  const index = Number(deskParam);
  const desk = Number.isInteger(index) ? DESKS[index] : undefined;
  if (!desk) notFound();

  return <AppShell activeSubItem="Desks" breadcrumbs={[{ label: "Dashboard", href: "/dashboard" }, { label: "Configurations" }, { label: "Desks", href: "/desks" }, { label: "Desk Details" }]}><DeskDetailBoard desk={desk} deskIndex={index} /></AppShell>;
}
