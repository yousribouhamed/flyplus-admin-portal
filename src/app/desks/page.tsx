import { AppShell } from "@/components/app-shell";
import { DesksBoard } from "@/components/desks-board";

export default function DesksPage() {
  return (
    <AppShell activeSubItem="Desks">
      <DesksBoard />
    </AppShell>
  );
}
