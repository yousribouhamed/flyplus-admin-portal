import { AppShell } from "@/components/app-shell";
import { LeftBehindTable } from "@/components/left-behind-table";

export default function LeftBehindPage() {
  return (
    <AppShell activeSubItem="Left Behind">
      <LeftBehindTable />
    </AppShell>
  );
}
